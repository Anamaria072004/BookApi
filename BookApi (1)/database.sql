CREATE DATABASE IF NOT EXISTS bookdb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bookdb;

CREATE TABLE IF NOT EXISTS books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigoRegistro VARCHAR(50) UNIQUE NOT NULL,
  isbn VARCHAR(30),
  titulo VARCHAR(300) NOT NULL,
  subtitulo VARCHAR(300),
  autores TEXT,
  editorial VARCHAR(200),
  fechaPublicacion DATE,
  numeroPaginas INT,
  idioma VARCHAR(50),
  generos TEXT,
  sinopsis TEXT,
  portadaUrl VARCHAR(500),
  nombreLector VARCHAR(100),
  emailLector VARCHAR(150),
  estadoLectura VARCHAR(20),
  calificacion INT,
  reseña TEXT,
  fechaInicio DATE,
  fechaFin DATE,
  observaciones TEXT,
  fechaRegistro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_books_isbn ON books(isbn);
CREATE INDEX idx_books_titulo ON books(titulo);
CREATE INDEX idx_books_estado ON books(estadoLectura);

INSERT INTO books (codigoRegistro, isbn, titulo, autores, portadaUrl, nombreLector, estadoLectura)
VALUES ('BR-0001','9780140449136','Meditations','Marcus Aurelius','https://covers.openlibrary.org/b/isbn/9780140449136-L.jpg','Tu Nombre','Por leer');
