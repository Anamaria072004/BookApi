package sena.adso.model;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class Book implements Serializable {
    private Integer id;
    private String codigoRegistro;
    private String isbn;
    private String titulo;
    private String subtitulo;
    private List<String> autores;
    private String editorial;
    private LocalDate fechaPublicacion;
    private Integer numeroPaginas;
    private String idioma;
    private String generos;
    private String sinopsis;
    private String portadaUrl;
    private String nombreLector;
    private String emailLector;
    private String estadoLectura;
    private Integer calificacion;
    private String reseña;
    private LocalDate fechaInicio;
    private LocalDate fechaFin;
    private String observaciones;
    private LocalDateTime fechaRegistro;

    public Book() {}
    public Book(Integer id, String codigoRegistro, String isbn, String titulo, String subtitulo, List<String> autores, String editorial, LocalDate fechaPublicacion, Integer numeroPaginas, String idioma, String generos, String sinopsis, String portadaUrl, String nombreLector, String emailLector, String estadoLectura, Integer calificacion, String reseña, LocalDate fechaInicio, LocalDate fechaFin, String observaciones, LocalDateTime fechaRegistro) {
        this.id = id;
        this.codigoRegistro = codigoRegistro;
        this.isbn = isbn;
        this.titulo = titulo;
        this.subtitulo = subtitulo;
        this.autores = autores;
        this.editorial = editorial;
        this.fechaPublicacion = fechaPublicacion;
        this.numeroPaginas = numeroPaginas;
        this.idioma = idioma;
        this.generos = generos;
        this.sinopsis = sinopsis;
        this.portadaUrl = portadaUrl;
        this.nombreLector = nombreLector;
        this.emailLector = emailLector;
        this.estadoLectura = estadoLectura;
        this.calificacion = calificacion;
        this.reseña = reseña;
        this.fechaInicio = fechaInicio;
        this.fechaFin = fechaFin;
        this.observaciones = observaciones;
        this.fechaRegistro = fechaRegistro;
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getCodigoRegistro() { return codigoRegistro; }
    public void setCodigoRegistro(String codigoRegistro) { this.codigoRegistro = codigoRegistro; }

    public String getIsbn() { return isbn; }
    public void setIsbn(String isbn) { this.isbn = isbn; }

    public String getTitulo() { return titulo; }
    public void setTitulo(String titulo) { this.titulo = titulo; }

    public String getSubtitulo() { return subtitulo; }
    public void setSubtitulo(String subtitulo) { this.subtitulo = subtitulo; }

    public List<String> getAutores() { return autores; }
    public void setAutores(List<String> autores) { this.autores = autores; }

    public String getEditorial() { return editorial; }
    public void setEditorial(String editorial) { this.editorial = editorial; }

    public LocalDate getFechaPublicacion() { return fechaPublicacion; }
    public void setFechaPublicacion(LocalDate fechaPublicacion) { this.fechaPublicacion = fechaPublicacion; }

    public Integer getNumeroPaginas() { return numeroPaginas; }
    public void setNumeroPaginas(Integer numeroPaginas) { this.numeroPaginas = numeroPaginas; }

    public String getIdioma() { return idioma; }
    public void setIdioma(String idioma) { this.idioma = idioma; }

    public String getGeneros() { return generos; }
    public void setGeneros(String generos) { this.generos = generos; }

    public String getSinopsis() { return sinopsis; }
    public void setSinopsis(String sinopsis) { this.sinopsis = sinopsis; }

    public String getPortadaUrl() { return portadaUrl; }
    public void setPortadaUrl(String portadaUrl) { this.portadaUrl = portadaUrl; }

    public String getNombreLector() { return nombreLector; }
    public void setNombreLector(String nombreLector) { this.nombreLector = nombreLector; }

    public String getEmailLector() { return emailLector; }
    public void setEmailLector(String emailLector) { this.emailLector = emailLector; }

    public String getEstadoLectura() { return estadoLectura; }
    public void setEstadoLectura(String estadoLectura) { this.estadoLectura = estadoLectura; }

    public Integer getCalificacion() { return calificacion; }
    public void setCalificacion(Integer calificacion) { this.calificacion = calificacion; }

    public String getReseña() { return reseña; }
    public void setReseña(String reseña) { this.reseña = reseña; }

    public LocalDate getFechaInicio() { return fechaInicio; }
    public void setFechaInicio(LocalDate fechaInicio) { this.fechaInicio = fechaInicio; }

    public LocalDate getFechaFin() { return fechaFin; }
    public void setFechaFin(LocalDate fechaFin) { this.fechaFin = fechaFin; }

    public String getObservaciones() { return observaciones; }
    public void setObservaciones(String observaciones) { this.observaciones = observaciones; }
    public LocalDateTime getFechaRegistro() { return fechaRegistro; }
    public void setFechaRegistro(LocalDateTime fechaRegistro) { this.fechaRegistro = fechaRegistro; }
    @Override
    public String toString() {
        return "Book{" +
                "id=" + id +
                ", codigoRegistro='" + codigoRegistro + '\'' +
                ", isbn='" + isbn + '\'' +
                ", titulo='" + titulo + '\'' +
                ", subtitulo='" + subtitulo + '\'' +
                ", autores=" + autores +
                ", editorial='" + editorial + '\'' +
                ", fechaPublicacion=" + fechaPublicacion +
                ", numeroPaginas=" + numeroPaginas +
                ", idioma='" + idioma + '\'' +
                ", generos='" + generos + '\'' +
                ", sinopsis='" + sinopsis + '\'' +
                ", portadaUrl='" + portadaUrl + '\'' +
                ", nombreLector='" + nombreLector + '\'' +
                ", emailLector='" + emailLector + '\'' +
                ", estadoLectura='" + estadoLectura + '\'' +
                ", calificacion=" + calificacion +
                ", reseña='" + reseña + '\'' +
                ", fechaInicio=" + fechaInicio +
                ", fechaFin=" + fechaFin +
                ", observaciones='" + observaciones + '\'' +
                ", fechaRegistro=" + fechaRegistro +
                '}';
    }
}
