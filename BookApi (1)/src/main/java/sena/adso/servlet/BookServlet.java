package sena.adso.servlet;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import sena.adso.dao.BookDAO;
import sena.adso.dao.BookDAOImpl;
import sena.adso.model.Book;
import sena.adso.util.LocalDateAdapter;
import sena.adso.util.LocalDateTimeAdapter;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.regex.Pattern;
import java.sql.SQLIntegrityConstraintViolationException;

@WebServlet("/book")
public class BookServlet extends HttpServlet {

    private BookDAO dao;
    private Gson gson = new GsonBuilder()
            .registerTypeAdapter(LocalDate.class, new LocalDateAdapter())
            .registerTypeAdapter(LocalDateTime.class, new LocalDateTimeAdapter())
            .create();

    @Override
    public void init() throws ServletException {
        super.init();
        dao = new BookDAOImpl();
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String action = req.getParameter("action");
        resp.setContentType("application/json;charset=UTF-8");
        try (PrintWriter out = resp.getWriter()) {
            if ("getAll".equalsIgnoreCase(action)) {
                List<Book> list = dao.getAll();
                out.print(gson.toJson(list));
            } else if ("getById".equalsIgnoreCase(action)) {
                int id = Integer.parseInt(req.getParameter("id"));
                Book b = dao.getById(id);
                out.print(gson.toJson(b));
            } else if ("search".equalsIgnoreCase(action)) {
                String q = req.getParameter("query");
                List<Book> list = dao.search(q == null ? "" : q);
                out.print(gson.toJson(list));
            } else if ("getExternal".equalsIgnoreCase(action)) {
                String param = req.getParameter("param");
                JsonObject result = searchOpenLibrary(param);
                out.print(gson.toJson(result));
            } else {
                JsonObject r = new JsonObject();
                r.addProperty("success", false);
                r.addProperty("message", "Accion no soportada: " + action);
                out.print(gson.toJson(r));
            }
        } catch (Exception ex) {
            resp.setStatus(500);
            JsonObject r = new JsonObject();
            r.addProperty("success", false);
            r.addProperty("message", ex.getMessage());
            resp.getWriter().print(gson.toJson(r));
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String action = req.getParameter("action");
        resp.setContentType("application/json;charset=UTF-8");
        try (PrintWriter out = resp.getWriter()) {
            if ("create".equalsIgnoreCase(action)) {
                Book b = parseBookFromRequest(req);
                String err = validateBook(b, false);
                if (err != null) { writeError(resp, err, 400); return; }
                boolean ok;
                try {
                    ok = dao.create(b);
                } catch (Exception ex) {
                    if (isDuplicateKey(ex)) { writeError(resp, "codigoRegistro ya existe", 409); return; }
                    throw ex;
                }
                JsonObject r = new JsonObject();
                r.addProperty("success", ok);
                out.print(gson.toJson(r));
            } else if ("update".equalsIgnoreCase(action)) {
                Book b = parseBookFromRequest(req);
                String idS = req.getParameter("id");
                if (idS != null) b.setId(Integer.parseInt(idS));
                String err = validateBook(b, true);
                if (err != null) { writeError(resp, err, 400); return; }
                boolean ok;
                try {
                    ok = dao.update(b);
                } catch (Exception ex) {
                    if (isDuplicateKey(ex)) { writeError(resp, "codigoRegistro ya existe", 409); return; }
                    throw ex;
                }
                JsonObject r = new JsonObject();
                r.addProperty("success", ok);
                out.print(gson.toJson(r));
            } else {
                JsonObject r = new JsonObject();
                r.addProperty("success", false);
                r.addProperty("message", "Accion no soportada: " + action);
                out.print(gson.toJson(r));
            }
        } catch (Exception ex) {
            resp.setStatus(500);
            JsonObject r = new JsonObject();
            r.addProperty("success", false);
            r.addProperty("message", ex.getMessage());
            resp.getWriter().print(gson.toJson(r));
        }
    }

    @Override
    protected void doDelete(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String idStr = req.getParameter("id");
        resp.setContentType("application/json;charset=UTF-8");
        try (PrintWriter out = resp.getWriter()) {
            if (idStr == null) {
                resp.setStatus(400);
                JsonObject r = new JsonObject();
                r.addProperty("success", false);
                r.addProperty("message", "id requerido");
                out.print(gson.toJson(r));
                return;
            }
            boolean ok = dao.delete(Integer.parseInt(idStr));
            JsonObject r = new JsonObject();
            r.addProperty("success", ok);
            out.print(gson.toJson(r));
        } catch (Exception ex) {
            resp.setStatus(500);
            JsonObject r = new JsonObject();
            r.addProperty("success", false);
            r.addProperty("message", ex.getMessage());
            resp.getWriter().print(gson.toJson(r));
        }
    }

    private Book parseBookFromRequest(HttpServletRequest req) {
        Book b = new Book();
        b.setCodigoRegistro(req.getParameter("codigoRegistro"));
        b.setIsbn(req.getParameter("isbn"));
        b.setTitulo(req.getParameter("titulo"));
        b.setSubtitulo(req.getParameter("subtitulo"));
        String autoresParam = req.getParameter("autores");
        if (autoresParam != null && !autoresParam.trim().isEmpty()) {
            List<String> autoresList = null;
            try {
                java.lang.reflect.Type t = new com.google.gson.reflect.TypeToken<List<String>>(){}.getType();
                autoresList = gson.fromJson(autoresParam, t);
            } catch (Exception ignore) { /* fallback to CSV */ }
            if (autoresList == null) {
                autoresList = new ArrayList<>();
                for (String s : autoresParam.split(",")) {
                    String v = s.trim();
                    if (!v.isEmpty()) autoresList.add(v);
                }
            }
            b.setAutores(autoresList);
        }
        b.setEditorial(req.getParameter("editorial"));
        String fp = req.getParameter("fechaPublicacion");
        if (fp != null && !fp.isEmpty()) b.setFechaPublicacion(LocalDate.parse(fp));
        String paginas = req.getParameter("numeroPaginas");
        if (paginas != null && !paginas.isEmpty()) b.setNumeroPaginas(Integer.parseInt(paginas));
        b.setIdioma(req.getParameter("idioma"));
        b.setGeneros(req.getParameter("generos"));
        b.setSinopsis(req.getParameter("sinopsis"));
        b.setPortadaUrl(req.getParameter("portadaUrl"));
        b.setNombreLector(req.getParameter("nombreLector"));
        b.setEmailLector(req.getParameter("emailLector"));
        b.setEstadoLectura(req.getParameter("estadoLectura"));
        String cal = req.getParameter("calificacion");
        if (cal != null && !cal.isEmpty()) b.setCalificacion(Integer.parseInt(cal));
        b.setReseña(req.getParameter("reseña"));
        String fi = req.getParameter("fechaInicio");
        if (fi != null && !fi.isEmpty()) b.setFechaInicio(LocalDate.parse(fi));
        String ff = req.getParameter("fechaFin");
        if (ff != null && !ff.isEmpty()) b.setFechaFin(LocalDate.parse(ff));
        b.setObservaciones(req.getParameter("observaciones"));
        return b;
    }

    private String validateBook(Book b, boolean isUpdate) {
        if (!isUpdate && (b.getCodigoRegistro() == null || b.getCodigoRegistro().trim().isEmpty())) return "codigoRegistro es requerido";
        if (b.getTitulo() == null || b.getTitulo().trim().isEmpty()) return "titulo es requerido";
        if (b.getCalificacion() != null && (b.getCalificacion() < 1 || b.getCalificacion() > 10)) return "calificacion debe estar entre 1 y 10";
        if (b.getEstadoLectura() != null) {
            String e = b.getEstadoLectura();
            if (!("Por leer".equalsIgnoreCase(e) || "Leyendo".equalsIgnoreCase(e) || "Leído".equalsIgnoreCase(e) || "Leido".equalsIgnoreCase(e))) {
                return "estadoLectura invalido";
            }
        }
        if (b.getEmailLector() != null && !b.getEmailLector().trim().isEmpty()) {
            if (!EMAIL.matcher(b.getEmailLector()).matches()) return "emailLector invalido";
        }
        if (b.getFechaInicio() != null && b.getFechaFin() != null && b.getFechaFin().isBefore(b.getFechaInicio())) return "fechaFin no puede ser anterior a fechaInicio";
        return null;
    }

    private static final Pattern EMAIL = Pattern.compile("^[^@\n\r]+@[^@\n\r]+\\.[^@\n\r]+$");

    private boolean isDuplicateKey(Exception ex) {
        Throwable t = ex;
        while (t != null) {
            if (t instanceof SQLIntegrityConstraintViolationException) return true;
            String msg = t.getMessage();
            if (msg != null && msg.toLowerCase().contains("duplicate")) return true;
            t = t.getCause();
        }
        return false;
    }

    private void writeError(HttpServletResponse resp, String message, int status) throws IOException {
        resp.setStatus(status);
        JsonObject r = new JsonObject();
        r.addProperty("success", false);
        r.addProperty("message", message);
        resp.getWriter().print(gson.toJson(r));
    }

    private JsonObject searchOpenLibrary(String param) throws IOException {
        JsonObject result = new JsonObject();
        if (param == null || param.trim().isEmpty()) {
            result.addProperty("success", false);
            result.addProperty("message", "Parametro vacio");
            return result;
        }
        String q = param.replace(" ", "+");
        String endpoint = "https://openlibrary.org/search.json?q=" + q + "&limit=12";
        HttpURLConnection conn = null;
        try {
            URL url = new URL(endpoint);
            conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("GET");
            conn.setRequestProperty("Accept", "application/json");
            int code = conn.getResponseCode();
            if (code != 200) {
                result.addProperty("success", false);
                result.addProperty("message", "Error al consultar OpenLibrary: HTTP " + code);
                return result;
            }
            try (BufferedReader br = new BufferedReader(new InputStreamReader(conn.getInputStream()))) {
                StringBuilder sb = new StringBuilder();
                String line;
                while ((line = br.readLine()) != null) sb.append(line);
                com.google.gson.JsonObject root = gson.fromJson(sb.toString(), com.google.gson.JsonObject.class);
                JsonArray docs = root.getAsJsonArray("docs");
                result.addProperty("success", true);
                result.add("docs", docs);
                return result;
            }
        } finally {
            if (conn != null) conn.disconnect();
        }
    }
}
