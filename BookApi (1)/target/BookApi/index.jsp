<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>📚 Mi Biblioteca - OpenLibrary</title>

  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
  <link rel="stylesheet" href="https://cdn.datatables.net/1.13.6/css/jquery.dataTables.min.css">
  <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
  <link rel="stylesheet" href="css/styles.css">
</head>
<body class="bg-dark text-light">
  <nav class="navbar navbar-expand-lg" style="background: linear-gradient(90deg, #5A189A, #240046);">
    <div class="container d-flex justify-content-between align-items-center gap-2">
      <h4 class="text-white fw-bold mb-0">📖 Mi Biblioteca <span id="currentReaderLabel" class="badge bg-light text-dark ms-2"></span></h4>
      <div class="d-flex gap-2">
        <button id="btnChangeReader" class="btn btn-outline-light">Cambiar lector</button>
        <button id="btnOpenModal" class="btn btn-light">+ Agregar Libro</button>
      </div>
    </div>
  </nav>

  <div class="container mt-4">
    <div class="card shadow-lg bg-gradient border-0 mb-4" style="background: #10002B;">
      <div class="card-body">
        <form id="searchExternalForm" class="row g-3 align-items-center">
          <div class="col-md-9">
            <input id="searchExternalInput" class="form-control form-control-lg bg-dark text-light border-secondary" placeholder="Buscar en OpenLibrary por título, autor o ISBN...">
          </div>
          <div class="col-md-3 d-grid">
            <button id="btnSearchExternal" class="btn btn-lg text-light" style="background-color:#7B2CBF;">Buscar</button>
          </div>
        </form>
        <div id="externalResults" class="mt-4 row gy-4"></div>
      </div>
    </div>

    <div class="card bg-dark border-0 shadow-lg">
      <div class="card-body">
        <h5 class="fw-bold text-monospace mb-3 text-light" id="tableTitle">📚 Biblioteca personal del lector</h5>
        <table id="booksTable" class="table table-dark table-striped align-middle text-center" style="width:100%">
          <thead class="table-secondary text-dark">
            <tr>
              <th>Portada</th>
              <th>Código</th>
              <th>Título</th>
              <th>Autores</th>
              <th>Lector</th>
              <th>Estado</th>
              <th>Calif</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody></tbody>
        </table>
      </div>
    </div>
  </div>

  <!-- Modal -->
  <div class="modal fade" id="bookModal" tabindex="-1">
    <div class="modal-dialog modal-lg modal-dialog-centered">
      <form id="bookForm" class="modal-content bg-dark text-light">
        <div class="modal-header border-secondary">
          <h5 class="modal-title text-light">Registrar libro</h5>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body">
          <input type="hidden" id="bookId">
          <div class="row g-2">
            <div class="col-md-6">
              <label class="form-label">Código</label>
              <input id="codigoRegistro" name="codigoRegistro" class="form-control bg-dark text-light border-secondary" required>
            </div>
            <div class="col-md-6">
              <label class="form-label">ISBN</label>
              <input id="isbn" name="isbn" class="form-control bg-dark text-light border-secondary">
            </div>
            <div class="col-md-12">
              <label class="form-label">Título</label>
              <input id="titulo" name="titulo" class="form-control bg-dark text-light border-secondary" required>
            </div>
            <div class="col-md-12">
              <label class="form-label">Subtítulo</label>
              <input id="subtitulo" name="subtitulo" class="form-control bg-dark text-light border-secondary">
            </div>
            <div class="col-md-6">
              <label class="form-label">Autores</label>
              <input id="autores" name="autores" class="form-control bg-dark text-light border-secondary">
            </div>
            <div class="col-md-6">
              <label class="form-label">URL de Portada</label>
              <input id="portadaUrl" name="portadaUrl" class="form-control bg-dark text-light border-secondary">
            </div>
            <div class="col-md-6">
              <label class="form-label">Editorial</label>
              <input id="editorial" name="editorial" class="form-control bg-dark text-light border-secondary">
            </div>
            <div class="col-md-3">
              <label class="form-label">Fecha publicación</label>
              <input id="fechaPublicacion" name="fechaPublicacion" type="date" class="form-control bg-dark text-light border-secondary">
            </div>
            <div class="col-md-3">
              <label class="form-label">N° Páginas</label>
              <input id="numeroPaginas" name="numeroPaginas" type="number" min="1" class="form-control bg-dark text-light border-secondary">
            </div>
            <div class="col-md-4">
              <label class="form-label">Idioma</label>
              <input id="idioma" name="idioma" class="form-control bg-dark text-light border-secondary">
            </div>
            <div class="col-md-8">
              <label class="form-label">Géneros</label>
              <input id="generos" name="generos" class="form-control bg-dark text-light border-secondary" placeholder="Fantasía, Aventura ...">
            </div>
            <div class="col-md-4">
              <label class="form-label">Estado</label>
              <select id="estadoLectura" name="estadoLectura" class="form-select bg-dark text-light border-secondary">
                <option>Por leer</option>
                <option>Leyendo</option>
                <option>Leído</option>
              </select>
            </div>
            <div class="col-md-4">
              <label class="form-label">Calificación</label>
              <input id="calificacion" name="calificacion" type="number" min="1" max="10" class="form-control bg-dark text-light border-secondary">
            </div>
            <div class="col-md-4">
              <label class="form-label">Nombre lector</label>
              <input id="nombreLector" name="nombreLector" class="form-control bg-dark text-light border-secondary">
            </div>
            <div class="col-md-6">
              <label class="form-label">Email lector</label>
              <input id="emailLector" name="emailLector" type="email" class="form-control bg-dark text-light border-secondary">
            </div>
            <div class="col-md-3">
              <label class="form-label">Fecha inicio</label>
              <input id="fechaInicio" name="fechaInicio" type="date" class="form-control bg-dark text-light border-secondary">
            </div>
            <div class="col-md-3">
              <label class="form-label">Fecha fin</label>
              <input id="fechaFin" name="fechaFin" type="date" class="form-control bg-dark text-light border-secondary">
            </div>
            <div class="col-12">
              <label class="form-label">Reseña</label>
              <textarea id="reseña" name="reseña" class="form-control bg-dark text-light border-secondary" rows="3"></textarea>
            </div>
            <div class="col-12">
              <label class="form-label">Sinopsis</label>
              <textarea id="sinopsis" name="sinopsis" class="form-control bg-dark text-light border-secondary" rows="3"></textarea>
            </div>
            <div class="col-12">
              <label class="form-label">Observaciones</label>
              <textarea id="observaciones" name="observaciones" class="form-control bg-dark text-light border-secondary" rows="2"></textarea>
            </div>
          </div>
        </div>
        <div class="modal-footer border-secondary">
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
          <button id="saveBookBtn" type="submit" class="btn" style="background:#9D4EDD;color:white;">Guardar</button>
        </div>
      </form>
    </div>
  </div>

  <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
  <script src="https://cdn.datatables.net/1.13.6/js/jquery.dataTables.min.js"></script>
  <script src="js/app.js"></script>
</body>
</html>
