$(document).ready(function () {
  // Silenciar alerts de DataTables (manejar en consola)
  if ($.fn && $.fn.dataTable && $.fn.dataTable.ext) {
    $.fn.dataTable.ext.errMode = 'none';
  }
  // Utilidades de lector actual (persistencia local)
  function getCurrentReader() {
    return { name: localStorage.getItem('readerName') || '' };
  }
  function setCurrentReader(name) {
    localStorage.setItem('readerName', name || '');
    updateReaderLabel();
  }
  function updateReaderLabel() {
    const r = getCurrentReader();
    const el = document.getElementById('currentReaderLabel');
    if (el) { el.textContent = (r.name && r.name.trim()) ? r.name : 'Todos'; }
  }
  updateReaderLabel();

  // Cache de últimos items para armar la lista de nombres
  let lastItems = [];

  let table = $('#booksTable').DataTable({
    ajax: {
      url: 'book?action=getAll',
      dataSrc: function (json) {
        let arr = [];
        if (Array.isArray(json)) arr = json;
        else if (json && Array.isArray(json.data)) arr = json.data;
        else {
          console.error('DataTables: respuesta no es un arreglo. JSON recibido:', json);
          return [];
        }
        // Guardar copia completa para el selector de nombres
        lastItems = arr.slice();
        // Filtrar por lector actual si está configurado
        const r = getCurrentReader();
        if (r.name && r.name.trim()) {
          const name = (r.name || '').toLowerCase();
          arr = arr.filter(b => (b.nombreLector || '').toLowerCase() === name);
        }
        return arr;
      }
    },
    columns: [
      { data: 'portadaUrl', render: function (d) {
          let src = d ? d : 'https://via.placeholder.com/140x200?text=No+Cover';
          return `<img src="${src}" style="height:120px;object-fit:cover;border-radius:6px;">`;
      }},
      { data: 'codigoRegistro', render: function (d) { return `<span class="code-pill">${escapeHtml(d || '')}</span>`; } },
      { data: 'titulo' },
      { data: 'autores', render: function (d) {
          const txt = Array.isArray(d) ? d.join(', ') : (d || '');
          return `<div class="clamp-2">${escapeHtml(txt)}</div>`;
      } },
      { data: 'nombreLector', render: function (d, t, row) { return escapeHtml(d || ''); } },
      { data: 'estadoLectura', render: function (d) {
          const v = (d || '').toLowerCase();
          let cls = 'badge-pill state-porleer';
          if (v.includes('leyendo')) cls = 'badge-pill state-leyendo';
          if (v.includes('leído') || v.includes('leido')) cls = 'badge-pill state-leido';
          return `<span class="${cls}">${escapeHtml(d || '')}</span>`;
      }},
      { data: 'calificacion', defaultContent: '', render: function (d) {
          if (d == null || d === '') return '';
          return `<span class="rate-badge"><span class="rate-star">★</span>${escapeHtml(String(d))}</span>`;
      }},
      { data: null, orderable:false, render: function (row) {
          return `<div class="btn-group actions-compact">
            <button class="btn btn-sm btn-info btn-view" data-id="${row.id}">Ver</button>
            <button class="btn btn-sm btn-warning btn-edit" data-id="${row.id}">Editar</button>
            <button class="btn btn-sm btn-danger btn-delete" data-id="${row.id}">Eliminar</button>
          </div>`;
      }}
    ]
  });

  // Botón Cambiar lector
  $('#btnChangeReader').on('click', function (e) {
    e.preventDefault();
    // Construir opciones únicas de nombres desde lastItems
    const seen = new Set();
    const names = [];
    lastItems.forEach(b => {
      const n = (b.nombreLector || '').trim();
      if (n && !seen.has(n.toLowerCase())) { seen.add(n.toLowerCase()); names.push(n); }
    });
    names.sort((a,b)=>a.localeCompare(b));
    const r = getCurrentReader();
    const options = ['<option value="">Todos</option>'].concat(
      names.map(n => `<option value="${escapeHtml(n)}"${(r.name===n)?' selected':''}>${escapeHtml(n)}</option>`) 
    ).join('');
    const html = `<div class="text-start">
                    <label class="form-label">Selecciona un lector</label>
                    <select id="swReader" class="form-select" style="width:100%">${options}</select>
                  </div>`;
    Swal.fire({
      title: 'Cambiar lector',
      html,
      focusConfirm: false,
      preConfirm: () => {
        const name = document.getElementById('swReader').value;
        return { name };
      },
      confirmButtonText: 'Aplicar',
      showCancelButton: true,
    }).then(res => {
      if (res.isConfirmed) {
        const {name} = res.value || {};
        setCurrentReader(name || '');
        table.ajax.reload();
      }
    });
  });

  // Prefill lector actual al abrir formularios de alta/edición
  function prefillReaderToForm() {
    const r = getCurrentReader();
    if (r.name) $('#nombreLector').val(r.name);
  }

  // Hook: al abrir modal de alta manual
  $('#btnOpenModal').on('click', function() {
    if (typeof clearForm === 'function') clearForm();
    prefillReaderToForm();
  });

  // Abrir modal vacío para crear
  $('#btnOpenModal').on('click', function () {
    clearForm();
    $('#bookModal .modal-title').text('Registrar libro');
    new bootstrap.Modal(document.getElementById('bookModal')).show();
  });

  // Buscar en OpenLibrary
  $('#btnSearchExternal').on('click', function (e) {
    e.preventDefault();
    let q = $('#searchExternalInput').val().trim();
    if (!q) {
      Swal.fire('Escribe algo para buscar');
      return;
    }
    $('#externalResults').html('<div class="d-flex justify-content-center py-4"><div class="spinner-border text-light" role="status"></div></div>');
    $.getJSON('book?action=getExternal&param=' + encodeURIComponent(q), function (res) {
      $('#externalResults').empty();
      if (!res.success) { Swal.fire('Error', res.message || 'Sin resultados', 'error'); return; }
      let docs = res.docs || [];
      if (docs.length === 0) $('#externalResults').html('<div class="text-light">No se encontraron resultados</div>');
      docs.forEach(d => {
        let title = d.title || '';
        let author = (d.author_name && d.author_name.join(', ')) || '';
        let cover = '';
        if (d.isbn && d.isbn.length > 0) cover = 'https://covers.openlibrary.org/b/isbn/' + d.isbn[0] + '-L.jpg';
        else if (d.cover_i) cover = 'https://covers.openlibrary.org/b/id/' + d.cover_i + '-L.jpg';
        else cover = 'https://via.placeholder.com/280x380?text=No+Cover';
        let isbn = (Array.isArray(d.isbn) && d.isbn.length > 0) ? d.isbn[0] : '';
        // Editorial: publisher[0] | publisher_facet[0]
        let editorial = '';
        if (Array.isArray(d.publisher) && d.publisher.length > 0) editorial = d.publisher[0];
        else if (Array.isArray(d.publisher_facet) && d.publisher_facet.length > 0) editorial = d.publisher_facet[0];
        // Páginas: number_of_pages_median | number_of_pages[0]
        let paginas = d.number_of_pages_median || (Array.isArray(d.number_of_pages) && d.number_of_pages.length > 0 ? d.number_of_pages[0] : '');
        // Idioma: mapear códigos a nombres (español)
        let idioma = '';
        if (Array.isArray(d.language) && d.language.length > 0) {
          const names = d.language.slice(0, 2).map(langNameFromCode).filter(Boolean);
          idioma = names.join(', ');
        }
        let generos = (Array.isArray(d.subject) && d.subject.length > 0) ? d.subject.slice(0,8).join(', ') : '';
        // Año publicación: first_publish_year | publish_year[0] | extraer año de publish_date[0]
        let firstYear = d.first_publish_year || '';
        if (!firstYear && Array.isArray(d.publish_year) && d.publish_year.length > 0) firstYear = d.publish_year[0];
        if (!firstYear && Array.isArray(d.publish_date) && d.publish_date.length > 0) {
          let m = String(d.publish_date[0]).match(/(\d{4})/);
          if (m) firstYear = m[1];
        }
        let authorsStr = author;
        let html = `<div class="col-md-4">
          <div class="card h-100">
            <img src="${cover}" class="card-img-top" style="height:320px;object-fit:cover;">
            <div class="card-body d-flex flex-column">
              <h5 class="card-title">${escapeHtml(title)}</h5>
              <p class="card-text small text-muted mb-2">${escapeHtml(authorsStr)}</p>
              <div class="mt-auto">
                <button class="btn btn-sm btn-primary btn-add-from-external"
                  data-title="${escapeAttr(title)}"
                  data-authors="${escapeAttr(authorsStr)}"
                  data-cover="${cover}"
                  data-isbn="${escapeAttr(isbn)}"
                  data-editorial="${escapeAttr(editorial)}"
                  data-paginas="${escapeAttr(String(paginas))}"
                  data-idioma="${escapeAttr(idioma)}"
                  data-generos="${escapeAttr(generos)}"
                  data-firstyear="${escapeAttr(String(firstYear))}"
                  data-work="${escapeAttr(d.key || '')}"
                  data-edition="${escapeAttr((Array.isArray(d.edition_key) && d.edition_key.length > 0) ? d.edition_key[0] : '')}"
                >Agregar</button>
              </div>
            </div>
          </div>
        </div>`;
        $('#externalResults').append(html);
      });
    }).fail(function () {
      $('#externalResults').empty();
      Swal.fire('Error', 'No se pudo conectar con OpenLibrary', 'error');
    });
  });

  // Agregar libro desde OpenLibrary (auto-fill modal)
  $(document).on('click', '.btn-add-from-external', function () {
    clearForm();
    $('#titulo').val($(this).data('title'));
    $('#autores').val($(this).data('authors'));
    $('#portadaUrl').val($(this).data('cover'));
    const isbn = $(this).data('isbn') || '';
    const editorial = $(this).data('editorial') || '';
    const paginas = $(this).data('paginas') || '';
    const idioma = $(this).data('idioma') || '';
    const generos = $(this).data('generos') || '';
    const firstYear = $(this).data('firstyear') || '';
    const workKey = $(this).data('work') || '';
    const editionKey = $(this).data('edition') || '';
    $('#isbn').val(isbn);
    // Fallback inmediato: si no hay ISBN desde la API, usar el Código
    if (!$('#isbn').val().trim()) {
      // genera código primero por si no está
      if (!$('#codigoRegistro').val().trim()) {
        $('#codigoRegistro').val('BR-' + Date.now());
      }
      $('#isbn').val($('#codigoRegistro').val());
    }
    $('#editorial').val(editorial);
    // Fallback inmediato: si no hay editorial, usar autores
    if (!$('#editorial').val().trim()) {
      const aut = $('#autores').val().trim();
      if (aut) $('#editorial').val(aut);
    }
    $('#numeroPaginas').val(paginas);
    $('#idioma').val(idioma);
    $('#generos').val(generos);
    if (firstYear) {
      $('#fechaPublicacion').val(String(firstYear) + '-01-01');
    }
    // Fallback: si no hay subtítulo desde la API, usar el título
    if (!$('#subtitulo').val().trim()) {
      const t = $('#titulo').val().trim();
      if (t) $('#subtitulo').val(t);
    }
    $('#codigoRegistro').val('BR-' + Date.now());
    $('#bookModal .modal-title').text('Agregar desde OpenLibrary');
    const modalEl = document.getElementById('bookModal');
    const saveBtn = document.getElementById('saveBookBtn');
    // Indicator UX: deshabilitar Guardar y mostrar estado
    if (saveBtn) saveBtn.disabled = true;
    let statusEl = document.getElementById('enrichStatus');
    if (!statusEl) {
      const div = document.createElement('div');
      div.id = 'enrichStatus';
      div.className = 'text-info small mb-2';
      div.textContent = 'Cargando datos adicionales de OpenLibrary...';
      modalEl.querySelector('.modal-body').prepend(div);
    } else {
      statusEl.textContent = 'Cargando datos adicionales de OpenLibrary...';
      statusEl.className = 'text-info small mb-2';
    }
    new bootstrap.Modal(modalEl).show();

    // Enriquecer con detalles de edición/obra si faltan datos
    const done = () => {
      const s = document.getElementById('enrichStatus');
      if (s) { s.textContent = 'Datos de OpenLibrary cargados.'; s.className = 'text-success small mb-2'; }
      // Fallback final: si después del enriquecimiento no hay ISBN, usar el Código
      if ($('#isbn').val().trim() === '') {
        if (!$('#codigoRegistro').val().trim()) {
          $('#codigoRegistro').val('BR-' + Date.now());
        }
        $('#isbn').val($('#codigoRegistro').val());
      }
      // Fallback final: si no hay editorial, usar autores
      if ($('#editorial').val().trim() === '') {
        const aut = $('#autores').val().trim();
        if (aut) $('#editorial').val(aut);
      }
      // Fallback final: si no hay páginas, inicializar a 0
      if ($('#numeroPaginas').val().trim() === '') {
        $('#numeroPaginas').val('0');
      }
      if (saveBtn) saveBtn.disabled = false;
    };
    const failSafe = setTimeout(done, 3000);
    enrichFromOpenLibrary(workKey, editionKey, isbn).always(function(){ clearTimeout(failSafe); done(); });
  });

  // Guardar (create/update)
  $('#bookForm').on('submit', function (e) {
    e.preventDefault();
    const err = validateForm();
    if (err) { Swal.fire('Validación', err, 'warning'); return; }
    let id = $('#bookId').val();
    let action = id ? 'update' : 'create';
    let url = 'book?action=' + action + (id ? '&id=' + id : '');
    let data = {
      codigoRegistro: $('#codigoRegistro').val(),
      isbn: $('#isbn').val(),
      titulo: $('#titulo').val(),
      subtitulo: $('#subtitulo').val(),
      autores: JSON.stringify($('#autores').val().split(',').map(s => s.trim()).filter(Boolean)),
      portadaUrl: $('#portadaUrl').val(),
      editorial: $('#editorial').val(),
      fechaPublicacion: $('#fechaPublicacion').val(),
      numeroPaginas: $('#numeroPaginas').val(),
      idioma: $('#idioma').val(),
      generos: $('#generos').val(),
      sinopsis: $('#sinopsis').val(),
      estadoLectura: $('#estadoLectura').val(),
      calificacion: $('#calificacion').val(),
      nombreLector: $('#nombreLector').val(),
      emailLector: $('#emailLector').val(),
      reseña: $('#reseña').val(),
      fechaInicio: $('#fechaInicio').val(),
      fechaFin: $('#fechaFin').val(),
      observaciones: $('#observaciones').val()
    };
    $.post(url, data, function (res) {
      if (res.success) {
        const modalEl = document.getElementById('bookModal');
        const instance = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
        instance.hide();
        Swal.fire('Guardado', '', 'success');
        table.ajax.reload();
      } else {
        Swal.fire('Error', res.message || 'No se pudo guardar', 'error');
      }
    }).fail(function () { Swal.fire('Error', 'Error del servidor', 'error'); });
  });

  // Editar
  $('#booksTable').on('click', '.btn-edit', function () {
    let id = $(this).data('id');
    $.getJSON('book?action=getById&id=' + id, function (b) {
      if (!b) { Swal.fire('No encontrado'); return; }
      $('#bookId').val(b.id);
      $('#codigoRegistro').val(b.codigoRegistro);
      $('#isbn').val(b.isbn);
      $('#titulo').val(b.titulo);
      $('#subtitulo').val(b.subtitulo);
      $('#autores').val(Array.isArray(b.autores) ? b.autores.join(', ') : (b.autores || ''));
      $('#portadaUrl').val(b.portadaUrl);
      $('#editorial').val(b.editorial);
      $('#fechaPublicacion').val(b.fechaPublicacion || '');
      $('#numeroPaginas').val(b.numeroPaginas || '');
      $('#idioma').val(b.idioma || '');
      $('#generos').val(b.generos || '');
      $('#sinopsis').val(b.sinopsis || '');
      $('#estadoLectura').val(b.estadoLectura);
      $('#calificacion').val(b.calificacion);
      $('#nombreLector').val(b.nombreLector);
      $('#emailLector').val(b.emailLector);
      $('#reseña').val(b.reseña);
      $('#fechaInicio').val(b.fechaInicio || '');
      $('#fechaFin').val(b.fechaFin || '');
      $('#observaciones').val(b.observaciones || '');
      $('#bookModal .modal-title').text('Editar libro');
      new bootstrap.Modal(document.getElementById('bookModal')).show();
    });
  });

  // Ver (simple)
  $('#booksTable').on('click', '.btn-view', function () {
    let id = $(this).data('id');
    $.getJSON('book?action=getById&id=' + id, function (b) {
      if (!b) { Swal.fire('No encontrado'); return; }
      Swal.fire({
        title: b.titulo,
        html: `<div class="text-start">
                 <p><strong>Código:</strong> ${escapeHtml(b.codigoRegistro || '')}</p>
                 <p><strong>Autores:</strong> ${escapeHtml(Array.isArray(b.autores) ? b.autores.join(', ') : (b.autores || ''))}</p>
                 <p><strong>Editorial:</strong> ${escapeHtml(b.editorial || '')}</p>
                 <p><strong>Idioma:</strong> ${escapeHtml(b.idioma || '')}</p>
                 <p><strong>Géneros:</strong> ${escapeHtml(b.generos || '')}</p>
                 <p><strong>Estado:</strong> ${escapeHtml(b.estadoLectura || '')}</p>
                 <p><strong>Calif:</strong> ${escapeHtml(b.calificacion || '')}</p>
                 <p><strong>Reseña:</strong> ${escapeHtml(b.reseña || '')}</p>
                 <p><strong>Fechas:</strong> ${escapeHtml(b.fechaInicio || '')} - ${escapeHtml(b.fechaFin || '')}</p>
                 <p><strong>Registrado:</strong> ${escapeHtml(b.fechaRegistro || '')}</p>
                 <p><strong>Observaciones:</strong> ${escapeHtml(b.observaciones || '')}</p>
                 <img class="d-block mt-2" src="${b.portadaUrl || 'https://via.placeholder.com/160x220'}" style="width:160px">
               </div>`,
        width: 700,
        showCloseButton: true
      });
    });
  });

  // Eliminar
  $('#booksTable').on('click', '.btn-delete', function () {
    let id = $(this).data('id');
    Swal.fire({
      title: 'Confirmar eliminación',
      text: '¿Deseas eliminar este libro?',
      icon: 'warning',
      showCancelButton: true
    }).then(result => {
      if (result.isConfirmed) {
        $.ajax({
          url: 'book?id=' + id,
          method: 'DELETE',
          success: function (res) {
            if (res.success) {
              Swal.fire('Eliminado', '', 'success');
              table.ajax.reload();
            } else {
              Swal.fire('Error', res.message || 'No se pudo eliminar', 'error');
            }
          },
          error: function () { Swal.fire('Error del servidor', '', 'error'); }
        });
      }
    });
  });

  function clearForm() {
    $('#bookForm')[0].reset();
    $('#bookId').val('');
  }

  function validateForm() {
    const titulo = $('#titulo').val().trim();
    const codigo = $('#codigoRegistro').val().trim();
    const cal = $('#calificacion').val();
    const email = $('#emailLector').val().trim();
    const fi = $('#fechaInicio').val();
    const ff = $('#fechaFin').val();

    if (!titulo) return 'El título es requerido';
    if (!$('#bookId').val() && !codigo) return 'El código de registro es requerido';
    if (cal) {
      const n = Number(cal);
      if (Number.isNaN(n) || n < 1 || n > 10) return 'La calificación debe estar entre 1 y 10';
    }
    if (email) {
      const re = /^[^@\n\r]+@[^@\n\r]+\.[^@\n\r]+$/;
      if (!re.test(email)) return 'El email no es válido';
    }
    if (fi && ff) {
      if (new Date(ff) < new Date(fi)) return 'Fecha fin no puede ser anterior a fecha inicio';
    }
    return null;
  }

  function escapeHtml(text) {
    if (!text) return '';
    return $('<div>').text(text).html();
  }
  function escapeAttr(text) { return escapeHtml(text).replace(/"/g, '&quot;'); }

  // Mapeo simple ISO-639-2 (3 letras) -> nombre en español
  const LANG_MAP = {
    eng: 'Inglés', en: 'Inglés',
    spa: 'Español', es: 'Español',
    por: 'Portugués', pt: 'Portugués',
    fra: 'Francés', fre: 'Francés', fr: 'Francés',
    ita: 'Italiano', it: 'Italiano',
    deu: 'Alemán', ger: 'Alemán', de: 'Alemán',
    rus: 'Ruso', ru: 'Ruso',
    jpn: 'Japonés', ja: 'Japonés',
    zho: 'Chino', chi: 'Chino', zh: 'Chino',
    ara: 'Árabe', ar: 'Árabe',
    hin: 'Hindi', hi: 'Hindi',
    cat: 'Catalán', ca: 'Catalán',
    glg: 'Gallego', gl: 'Gallego',
    eus: 'Euskera', eu: 'Euskera',
    nld: 'Neerlandés', dut: 'Neerlandés', nl: 'Neerlandés',
    swe: 'Sueco', sv: 'Sueco',
    nor: 'Noruego', no: 'Noruego',
    fin: 'Finés', fi: 'Finés',
    dan: 'Danés', da: 'Danés',
    pol: 'Polaco', pl: 'Polaco',
    ces: 'Checo', cze: 'Checo', cs: 'Checo',
    slk: 'Eslovaco', slo: 'Eslovaco', sk: 'Eslovaco',
    slv: 'Esloveno', sl: 'Esloveno',
    ukr: 'Ucraniano', uk: 'Ucraniano',
    vie: 'Vietnamita', vi: 'Vietnamita',
    tur: 'Turco', tr: 'Turco',
    ell: 'Griego', gre: 'Griego', el: 'Griego',
    heb: 'Hebreo', he: 'Hebreo',
    kor: 'Coreano', ko: 'Coreano'
  };
  function langNameFromCode(code) {
    if (!code) return '';
    const key = String(code).toLowerCase();
    return LANG_MAP[key] || key.toUpperCase();
  }

  // Intenta completar campos vacíos usando endpoints de OpenLibrary
  function enrichFromOpenLibrary(workKey, editionKey, isbn) {
    const def = $.Deferred();
    const wants = {
      isbn: () => $('#isbn').val().trim() === '',
      subtitulo: () => $('#subtitulo').val().trim() === '',
      sinopsis: () => $('#sinopsis').val().trim() === '',
      editorial: () => $('#editorial').val().trim() === '',
      paginas: () => $('#numeroPaginas').val().trim() === '',
      idioma: () => $('#idioma').val().trim() === '',
      fecha: () => $('#fechaPublicacion').val().trim() === '',
      generos: () => $('#generos').val().trim() === ''
    };

    const fillFromEdition = (ed) => {
      try {
        if (ed) {
          if (wants.isbn() && (Array.isArray(ed.isbn_13) && ed.isbn_13.length)) $('#isbn').val(ed.isbn_13[0]);
          else if (wants.isbn() && (Array.isArray(ed.isbn_10) && ed.isbn_10.length)) $('#isbn').val(ed.isbn_10[0]);

          if (wants.subtitulo() && ed.subtitle) $('#subtitulo').val(ed.subtitle);

          if (wants.sinopsis() && ed.description) {
            const desc = typeof ed.description === 'string' ? ed.description : (ed.description.value || '');
            if (desc) $('#sinopsis').val(desc);
          }
          // Fallback sinopsis: excerpts / notes
          if (wants.sinopsis() && Array.isArray(ed.excerpts) && ed.excerpts.length) {
            const ex = ed.excerpts.find(e => e && (e.excerpt || (e.comment && e.comment.length>0)));
            const txt = ex ? (typeof ex.excerpt === 'string' ? ex.excerpt : (ex.excerpt && ex.excerpt.value)) : '';
            if (txt) $('#sinopsis').val(txt);
          }
          if (wants.sinopsis() && ed.notes) {
            const notes = typeof ed.notes === 'string' ? ed.notes : (ed.notes.value || '');
            if (notes) $('#sinopsis').val(notes);
          }

          if (wants.editorial() && Array.isArray(ed.publishers) && ed.publishers.length) $('#editorial').val(ed.publishers[0]);

          if (wants.paginas() && ed.number_of_pages) {
            $('#numeroPaginas').val(String(ed.number_of_pages));
          } else if (wants.paginas() && ed.pagination) {
            const m = String(ed.pagination).match(/(\d{1,5})/);
            if (m) $('#numeroPaginas').val(m[1]);
          }

          if (wants.idioma() && Array.isArray(ed.languages) && ed.languages.length) {
            // languages es [{key:"/languages/eng"},...]
            const codes = ed.languages.map(l => (l.key || '').split('/').pop()).filter(Boolean);
            if (codes.length) {
              const names = codes.slice(0,2).map(langNameFromCode).filter(Boolean);
              $('#idioma').val(names.join(', '));
            }
          }

          if (wants.fecha() && ed.publish_date) {
            const m = String(ed.publish_date).match(/(\d{4})/);
            if (m) $('#fechaPublicacion').val(m[1] + '-01-01');
          }
          // Aún sin subtítulo: usa el título
          if (wants.subtitulo()) {
            const t = $('#titulo').val().trim();
            if (t) $('#subtitulo').val(t);
          }
        }
      } catch (e) { /* ignore */ }
    };

    const fillFromWork = (wk) => {
      try {
        if (wk) {
          if (wants.subtitulo() && wk.subtitle) $('#subtitulo').val(wk.subtitle);
          if (wants.sinopsis() && wk.description) {
            const desc = typeof wk.description === 'string' ? wk.description : (wk.description.value || '');
            if (desc) $('#sinopsis').val(desc);
          }
          if (wants.generos() && Array.isArray(wk.subjects) && wk.subjects.length) {
            $('#generos').val(wk.subjects.slice(0,8).join(', '));
          }
          // Aún sin subtítulo: usa el título
          if (wants.subtitulo()) {
            const t = $('#titulo').val().trim();
            if (t) $('#subtitulo').val(t);
          }
        }
      } catch (e) { /* ignore */ }
    };

    // Edition fetch: editionKey | isbn fallback
    let fetchEdition;
    if (editionKey) {
      fetchEdition = $.getJSON('https://openlibrary.org/books/' + encodeURIComponent(editionKey) + '.json');
    } else if (isbn) {
      fetchEdition = $.getJSON('https://openlibrary.org/isbn/' + encodeURIComponent(isbn) + '.json');
    } else {
      fetchEdition = $.Deferred().resolve(null).promise();
    }

    // Work fetch: explicit workKey | derive from edition.works[0].key
    let fetchWork;
    if (workKey) {
      fetchWork = $.getJSON('https://openlibrary.org' + workKey + '.json');
      $.when(fetchEdition, fetchWork).done((ed, wk) => {
        const edData = ed && ed[0] ? ed[0] : null;
        const wkData = wk && wk[0] ? wk[0] : null;
        fillFromEdition(edData);
        fillFromWork(wkData);
        def.resolve();
      }).fail(function(){ def.resolve(); });
    } else {
      $.when(fetchEdition).done((ed) => {
        const edData = ed && ed[0] ? ed[0] : ed; // when() wraps only with [data,...] if jQuery deferred
        fillFromEdition(edData);
        let derivedWorkKey = null;
        try {
          if (edData && Array.isArray(edData.works) && edData.works.length) {
            derivedWorkKey = edData.works[0].key; // e.g. "/works/OL12345W"
          } else if (workKey) {
            derivedWorkKey = workKey;
          }
        } catch (e) {}
        if (derivedWorkKey) {
          $.getJSON('https://openlibrary.org' + derivedWorkKey + '.json').done((wkData) => {
            fillFromWork(wkData);
            // Si aún faltan datos clave, intenta derivar una edición de la obra
            const needsEdition = wants.editorial() || wants.paginas() || wants.idioma() || wants.fecha() || wants.isbn();
            if (needsEdition && (!edData || (!edData.number_of_pages && !edData.publish_date && !edData.languages && !edData.publishers))) {
              const workId = (derivedWorkKey || '').split('/').pop();
              if (workId) {
                $.getJSON('https://openlibrary.org/works/' + workId + '/editions.json?limit=1').done((eds) => {
                  try {
                    const entries = eds && eds.entries ? eds.entries : [];
                    if (entries.length && entries[0].key) {
                      $.getJSON('https://openlibrary.org' + entries[0].key + '.json').done((edFromList) => {
                        fillFromEdition(edFromList);
                        def.resolve();
                      }).fail(function(){ def.resolve(); });
                    }
                  } catch (e) { /* ignore */ }
                }).fail(function(){ def.resolve(); });
              }
            } else {
              // no necesita nueva edición
              def.resolve();
            }
          }).fail(function(){ def.resolve(); });
        } else {
          // No hay work
          def.resolve();
        }
      }).fail(function(){ def.resolve(); });
    }
    return def.promise();
  }
});
