package sena.adso.dao;

import com.google.gson.Gson;
import com.google.gson.reflect.TypeToken;
import sena.adso.model.Book;
import sena.adso.util.LocalDateAdapter;
import sena.adso.util.LocalDateTimeAdapter;
import sena.adso.util.DatabaseConnection;
import java.sql.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.lang.reflect.Type;

public class BookDAOImpl implements BookDAO {

    private static final Gson GSON = new com.google.gson.GsonBuilder()
            .registerTypeAdapter(LocalDate.class, new LocalDateAdapter())
            .registerTypeAdapter(LocalDateTime.class, new LocalDateTimeAdapter())
            .create();

    @Override
    public List<Book> getAll() throws Exception {
        List<Book> list = new ArrayList<>();
        String sql = "SELECT * FROM books ORDER BY fechaRegistro DESC";
        try (Connection con = DatabaseConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                list.add(mapRow(rs));
            }
        }
        return list;
    }

    @Override
    public Book getById(int id) throws Exception {
        String sql = "SELECT * FROM books WHERE id = ?";
        try (Connection con = DatabaseConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) return mapRow(rs);
            }
        }
        return null;
    }

    @Override
    public boolean create(Book b) throws Exception {
        String sql = "INSERT INTO books (codigoRegistro,isbn,titulo,subtitulo,autores,editorial,fechaPublicacion,numeroPaginas,idioma,generos,sinopsis,portadaUrl,nombreLector,emailLector,estadoLectura,calificacion,reseña,fechaInicio,fechaFin,observaciones) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)";
        try (Connection con = DatabaseConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            populateStatement(ps, b);
            return ps.executeUpdate() > 0;
        }
    }

    @Override
    public boolean update(Book b) throws Exception {
        String sql = "UPDATE books SET codigoRegistro=?,isbn=?,titulo=?,subtitulo=?,autores=?,editorial=?,fechaPublicacion=?,numeroPaginas=?,idioma=?,generos=?,sinopsis=?,portadaUrl=?,nombreLector=?,emailLector=?,estadoLectura=?,calificacion=?,reseña=?,fechaInicio=?,fechaFin=?,observaciones=? WHERE id=?";
        try (Connection con = DatabaseConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            populateStatement(ps, b);
            ps.setInt(21, b.getId());
            return ps.executeUpdate() > 0;
        }
    }

    @Override
    public boolean delete(int id) throws Exception {
        String sql = "DELETE FROM books WHERE id=?";
        try (Connection con = DatabaseConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, id);
            return ps.executeUpdate() > 0;
        }
    }

    @Override
    public List<Book> search(String query) throws Exception {
        List<Book> list = new ArrayList<>();
        String sql = "SELECT * FROM books WHERE titulo LIKE ? OR autores LIKE ? OR isbn LIKE ? ORDER BY fechaRegistro DESC";
        try (Connection con = DatabaseConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            String q = "%" + query + "%";
            ps.setString(1, q);
            ps.setString(2, q);
            ps.setString(3, q);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) list.add(mapRow(rs));
            }
        }
        return list;
    }

    private void populateStatement(PreparedStatement ps, Book b) throws SQLException {
        ps.setString(1, b.getCodigoRegistro());
        ps.setString(2, b.getIsbn());
        ps.setString(3, b.getTitulo());
        ps.setString(4, b.getSubtitulo());
        String autoresJson = (b.getAutores() != null) ? GSON.toJson(b.getAutores()) : null;
        if (autoresJson != null) ps.setString(5, autoresJson); else ps.setNull(5, Types.LONGVARCHAR);
        ps.setString(6, b.getEditorial());
        if (b.getFechaPublicacion() != null) ps.setDate(7, Date.valueOf(b.getFechaPublicacion())); else ps.setNull(7, Types.DATE);
        if (b.getNumeroPaginas() != null) ps.setInt(8, b.getNumeroPaginas()); else ps.setNull(8, Types.INTEGER);
        ps.setString(9, b.getIdioma());
        ps.setString(10, b.getGeneros());
        ps.setString(11, b.getSinopsis());
        ps.setString(12, b.getPortadaUrl());
        ps.setString(13, b.getNombreLector());
        ps.setString(14, b.getEmailLector());
        ps.setString(15, b.getEstadoLectura());
        if (b.getCalificacion() != null) ps.setInt(16, b.getCalificacion()); else ps.setNull(16, Types.INTEGER);
        ps.setString(17, b.getReseña());
        if (b.getFechaInicio() != null) ps.setDate(18, Date.valueOf(b.getFechaInicio())); else ps.setNull(18, Types.DATE);
        if (b.getFechaFin() != null) ps.setDate(19, Date.valueOf(b.getFechaFin())); else ps.setNull(19, Types.DATE);
        ps.setString(20, b.getObservaciones());
    }

    private Book mapRow(ResultSet rs) throws SQLException {
        Book b = new Book();
        b.setId(rs.getInt("id"));
        b.setCodigoRegistro(rs.getString("codigoRegistro"));
        b.setIsbn(rs.getString("isbn"));
        b.setTitulo(rs.getString("titulo"));
        b.setSubtitulo(rs.getString("subtitulo"));
        String autJson = rs.getString("autores");
        if (autJson != null && !autJson.isEmpty()) {
            try {
                Type t = new TypeToken<List<String>>(){}.getType();
                b.setAutores(GSON.fromJson(autJson, t));
            } catch (Exception ex) {
                // Fallback: stored as plain text, not JSON
                List<String> one = new ArrayList<>();
                String v = autJson.trim();
                if (!v.isEmpty()) one.add(v);
                b.setAutores(one);
            }
        }
        b.setEditorial(rs.getString("editorial"));
        Date d = rs.getDate("fechaPublicacion");
        if (d != null) b.setFechaPublicacion(d.toLocalDate());
        int paginas = rs.getInt("numeroPaginas");
        if (!rs.wasNull()) b.setNumeroPaginas(paginas);
        b.setIdioma(rs.getString("idioma"));
        b.setGeneros(rs.getString("generos"));
        b.setSinopsis(rs.getString("sinopsis"));
        b.setPortadaUrl(rs.getString("portadaUrl"));
        b.setNombreLector(rs.getString("nombreLector"));
        b.setEmailLector(rs.getString("emailLector"));
        b.setEstadoLectura(rs.getString("estadoLectura"));
        int cal = rs.getInt("calificacion");
        if (!rs.wasNull()) b.setCalificacion(cal);
        b.setReseña(rs.getString("reseña"));
        Date fi = rs.getDate("fechaInicio");
        if (fi != null) b.setFechaInicio(fi.toLocalDate());
        Date ff = rs.getDate("fechaFin");
        if (ff != null) b.setFechaFin(ff.toLocalDate());
        b.setObservaciones(rs.getString("observaciones"));
        Timestamp fr = rs.getTimestamp("fechaRegistro");
        if (fr != null) b.setFechaRegistro(fr.toLocalDateTime());
        return b;
    }
}
