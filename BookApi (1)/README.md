# BookApi (OpenLibrary) - Proyecto

## Requisitos
- Java 11+ (o el JDK que uses)
- Maven
- NetBeans/IntelliJ/Eclipse
- MySQL 8+
- Apache Tomcat 8.5.x o superior

## Configuración rápida
1. Crear la base de datos: ejecutar `database.sql` en MySQL.
2. Revisar credenciales en `src/main/java/sena/adso/util/DatabaseConnection.java` (por defecto `root`/`root`).
3. Compilar/Empaquetar: `mvn clean package` (genera `BookApi.war`).
4. Desplegar en Tomcat y abrir: `http://localhost:8080/BookApi/`.

## Endpoints
- GET `book?action=getAll`
- GET `book?action=getById&id={id}`
- GET `book?action=search&query={q}`
- GET `book?action=getExternal&param={q}` (consulta OpenLibrary)
- POST `book?action=create` (x-www-form-urlencoded)
- POST `book?action=update&id={id}` (x-www-form-urlencoded)
- DELETE `book?id={id}`

## Validaciones servidor
- Requeridos: `codigoRegistro` (create), `titulo`.
- `calificacion` entre 1 y 10.
- `estadoLectura`: Por leer, Leyendo, Leído/Leido.
- Email válido si se envía.
- `fechaFin` no puede ser anterior a `fechaInicio`.

## Postman
- Importar `Postman_Collection_BookAPI.json` y `Postman_Env_BookAPI.postman_environment.json`.
- Usar variable `{{baseUrl}}` (por defecto `http://localhost:8080/BookApi`).
- Flujo recomendado: Create → (Resolve bookId by codigoRegistro) → Get By Id → Update → Delete.

## Notas
- Búsqueda externa con OpenLibrary (no requiere API key).
- Portadas desde `covers.openlibrary.org`.
- Índices SQL incluidos para `isbn`, `titulo`, `estadoLectura`.
