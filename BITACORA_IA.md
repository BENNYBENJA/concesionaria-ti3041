# Bitácora Técnica e Ingeniería Asistida por IA (`BITACORA_IA.md`)

**Asignatura:** Programación Back End (TI3041) — INACAP  
**Docente:** Helton Smith Bustos Sáez  
**Proyecto:** AutoGestión Pro — Sistema de Gestión de Concesionaria de Autos  
**Arquitectura:** Desacoplada (Backend RESTful Django + DRF + SimpleJWT + PostgreSQL / Frontend SPA React + Vite)

---

## 1. Registro Técnico de Prompts Utilizados

### 1.1 Backend (Modelos ORM, API RESTful y JWT)
- **Objetivo:** Diseñar un backend modular en Django 5.1 + Django REST Framework con persistencia en PostgreSQL y autenticación basada en JSON Web Tokens.
- **Prompt aplicado:**
  > *"Genera una aplicación Django `concesionaria` bajo un proyecto `core` con modelos relacionados (`Marca`, `Vehiculo`, `Cliente` y `Venta`) usando `ForeignKey(..., on_delete=models.PROTECT)` y `ManyToManyField` para vehículos de interés. Implementa serializers con campos anidados de solo lectura, `ModelViewSet` bajo `/api/`, un `TokenObtainPairSerializer` personalizado que inyecte `username`, `email` e `is_staff` en el payload del token, un comando `seed_data` idempotente con superusuario `admin`, y un manejador de excepciones global que devuelva JSON estandarizado."*
- **Resultado validado:**
  - Modelos en `backend/concesionaria/models.py` con validadores de rango (`anio`, `precio > 0`) e integridad referencial `PROTECT`.
  - Sincronización automática de inventario al crear, editar o eliminar ventas en `VentaSerializer` y `VentaViewSet`.
  - Migración inicial `0001_initial.py` verificada sin cambios pendientes (`makemigrations --check`).

### 1.2 Docker, Seguridad y Despliegue en Producción (Render.com)
- **Objetivo:** Contenerizar el backend con prácticas de producción y aislar secretos mediante variables de entorno.
- **Prompt aplicado:**
  > *"Configura `core/settings.py` leyendo `SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`, `DATABASE_URL` y variables `DB_*` vía `os.environ.get()` y `python-dotenv` usando el motor PostgreSQL. Agrega `WhiteNoise` para archivos estáticos, `django-cors-headers` configurable por entorno, un `Dockerfile` basado en `python:3.11-slim` con `entrypoint.sh` que ejecute migraciones, `collectstatic` y sirva con Gunicorn en `$PORT` o `8000`, y un `docker-compose.yml` con `postgres:15-alpine`, volumen persistente y healthcheck."*
- **Resultado validado:**
  - `.gitignore` y `backend/.dockerignore` excluyendo `.env`, `venv/`, `__pycache__/`, `*.pyc`, `db.sqlite3` y `node_modules/`.
  - `Dockerfile` + `entrypoint.sh` + `render.yaml` preparados para Render.com (`--bind 0.0.0.0:${PORT:-8000}`) con soporte automático de migraciones y `SEED_IF_EMPTY`.

### 1.3 Frontend SPA (React + Vite + Tailwind + Axios)
- **Objetivo:** Construir una interfaz moderna y modular capaz de operar el CRUD completo contra los endpoints protegidos con JWT.
- **Prompt aplicado:**
  > *"Crea una SPA en React + Vite con Tailwind CSS y Axios leyendo `VITE_API_URL`. Implementa vista de `Login` contra `/api/token/`, almacenamiento de tokens en `localStorage`, decodificación del payload JWT para mostrar usuario y rol en `Navbar`, interceptores Axios que inyecten `Authorization: Bearer <access>` y renueven tokens ante respuestas `401` vía `/api/token/refresh/`, y módulos CRUD completos (`Marcas`, `Vehículos`, `Clientes`, `Ventas`) con modales de formulario, confirmación de borrado, spinners y alertas de error."*
- **Resultado validado:**
  - Separación clara entre capa HTTP (`src/services/api.js`), utilidades (`src/utils/`) y componentes UI (`src/components/`).
  - Archivos de reescritura SPA incluidos para Vercel (`vercel.json`) y Netlify (`public/_redirects`).

---

## 2. Bitácora de Errores, Alucinaciones de IA y Refactorización Aplicada

Durante el desarrollo asistido por IA se detectaron fallas, supuestos incompletos o configuraciones incompatibles con entorno productivo. A continuación se documenta **el diagnóstico** y la comparación explícita **Antes (sugerencia inicial) vs. Después (refactorización aplicada por el equipo)**.

### Caso 1: Manejo de `ProtectedError` al eliminar registros con integridad referencial
- **Falla detectada:** Al usar `on_delete=models.PROTECT` en `Vehiculo.marca`, `Venta.vehiculo` y `Venta.cliente`, cuando un usuario intentaba borrar desde React una marca que ya tenía autos, la IA generó un `ModelViewSet` estándar sin capturar `ProtectedError`. Django lanzaba una excepción no controlada devolviendo **HTTP 500** con HTML de error en lugar de JSON.
- **Antes (sugerencia inicial sin manejo de integridad):**
  ```python
  # settings.py estándar de DRF sin EXCEPTION_HANDLER personalizado
  REST_FRAMEWORK = {
      'DEFAULT_AUTHENTICATION_CLASSES': ('rest_framework_simplejwt.authentication.JWTAuthentication',),
  }
  ```
- **Después (refactorización aplicada en `backend/concesionaria/exceptions.py`):**
  ```python
  def custom_exception_handler(exc, context):
      if isinstance(exc, ProtectedError):
          return Response(
              {
                  'detail': 'No se puede eliminar este registro porque tiene elementos relacionados activos.',
                  'code': 'protected_foreign_key',
              },
              status=status.HTTP_400_BAD_REQUEST,
          )
      return exception_handler(exc, context)
  ```
- **Aprendizaje:** El frontend ahora recibe un **400 Bad Request** en JSON con un mensaje claro que muestra directamente en `AlertBanner`.

### Caso 2: Conexión a PostgreSQL en Render (`DATABASE_URL` vs. variables `DB_*`) y falta de Shell en plan Free
- **Falla detectada:** Inicialmente la IA configuró `DATABASES` solo con `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST` y `DB_PORT`, y asumió que Render permitiría abrir la pestaña Shell para ejecutar `migrate` y `seed_data` manualmente. Sin embargo, Render entrega principalmente una cadena única `DATABASE_URL` y en su plan gratuito restringe el acceso a Shell interactivo.
- **Antes (configuración rígida inicial):**
  ```python
  DATABASES = {
      'default': {
          'ENGINE': 'django.db.backends.postgresql',
          'NAME': os.environ.get('DB_NAME', 'concesionaria_db'),
          'HOST': os.environ.get('DB_HOST', 'db'),
      }
  }
  ```
- **Después (refactorización aplicada en `settings.py` y `entrypoint.sh`):**
  - Se agregó parsing nativo de `DATABASE_URL` con `urllib.parse.urlparse` (incluyendo `sslmode` y `unquote` de contraseñas), manteniendo compatibilidad con `DB_*` para Docker Compose.
  - Se creó `backend/entrypoint.sh` con `python manage.py migrate --noinput` y siembra condicional `SEED_IF_EMPTY=true` (solo si la tabla `Marca` está vacía) antes de iniciar Gunicorn.

### Caso 3: Saltos de línea CRLF de Windows en scripts Docker y fuga potencial de `.env`
- **Falla detectada:** Al construir imágenes Docker desde Windows, un script `.sh` con finales de línea CRLF (`\r\n`) falla al ejecutarse en Linux (`python:3.11-slim`) con `exec: no such file or directory`. Además, sin `.dockerignore`, un `COPY . .` habría copiado el `.env` local dentro de la imagen.
- **Refactorización aplicada:** Se creó `backend/.dockerignore` excluyendo `.env`, `__pycache__/` y `venv/`, y en `backend/Dockerfile` se incorporó `RUN sed -i 's/\r$//' /app/entrypoint.sh`.

### Caso 4: Doble venta sobre un mismo vehículo y desincronización de estado
- **Falla detectada:** El `ModelViewSet` básico generado inicialmente permitía registrar dos ventas completadas para un mismo `Vehiculo` y dejaba al vehículo como `DISPONIBLE` después de venderlo.
- **Refactorización aplicada (`backend/concesionaria/serializers.py` y `views.py`):** Se agregó validación en `VentaSerializer.validate()` que bloquea ventas duplicadas con HTTP `400`, sincronización automática a `VENDIDO`/`RESERVADO` al guardar, y reversión a `DISPONIBLE` en `VentaViewSet.perform_destroy()`.

### Caso 5: Condición de carrera al expirar el Access Token JWT en peticiones paralelas
- **Falla detectada:** En `Dashboard`, React ejecuta 4 peticiones `GET` en paralelo (`Promise.all`). Si el `access_token` estaba vencido, una implementación naive del interceptor Axios habría disparado 4 llamadas simultáneas a `/api/token/refresh/` o cerrado la sesión abruptamente.
- **Refactorización aplicada (`frontend/src/services/api.js`):** Se implementó una cola (`failedQueue` + bandera `isRefreshing`) que ejecuta un único `POST /api/token/refresh/` y reintenta automáticamente las 4 peticiones con el nuevo token `Bearer`.

---

## 3. Diagnóstico Rápido de Problemas Comunes

| Área | Síntoma / Error Común | Causa Raíz | Solución Aplicada |
| :--- | :--- | :--- | :--- |
| **CORS** | Bloqueo en navegador entre Vercel y Render (`No 'Access-Control-Allow-Origin'`). | `CorsMiddleware` mal ordenado o origen no permitido. | `CorsMiddleware` antes de `CommonMiddleware` y `CORS_ALLOW_ALL_ORIGINS` configurable por `.env`. |
| **PostgreSQL Docker** | `OperationalError: could not connect to server` al arrancar Django. | Web inicia antes de que Postgres acepte conexiones o usa `localhost`. | `healthcheck` (`pg_isready`) en `docker-compose.yml` con `condition: service_healthy` y `DB_HOST=db`. |
| **Static Files** | `/admin/` sin estilos CSS cuando `DEBUG=False`. | Gunicorn no sirve archivos estáticos por sí solo. | `WhiteNoiseMiddleware` + `collectstatic --noinput` en `Dockerfile`. |
| **Rutas SPA** | Error `404` al recargar la página en Vercel o Netlify. | El servidor estático busca un archivo físico en lugar de `index.html`. | Reglas de rewrite en `frontend/vercel.json` y `frontend/public/_redirects`. |

---

## 4. Justificación de la Arquitectura Desacoplada y Flujo de Datos

1. **Independencia de despliegue:** El Backend (`Django + Gunicorn`) se despliega junto a PostgreSQL en Render, mientras que el Frontend (`React + Vite`) se distribuye como activos estáticos en CDN (Vercel/Netlify).
2. **Seguridad sin estado (Stateless Auth):** El uso de **JWT (`Authorization: Bearer <token>`)** elimina la dependencia de cookies cross-domain (`SameSite`) entre distintos proveedores cloud (Render vs. Vercel).
3. **Separación de capas:**
   - **PostgreSQL:** Integridad ACID, llaves foráneas `PROTECT` y restricciones `UNIQUE` (VIN, RUT/DNI, email).
   - **Django + DRF:** Reglas de negocio, serialización JSON, paginación/filtros y permisos `IsAuthenticated`.
   - **React SPA:** Estado reactivo (`useState`/`useEffect`), validación previa en modales y feedback visual inmediato.

```text
[Usuario en Navegador]
        │  1. Opera CRUD / Login en React SPA (Vercel/Netlify HTTPS)
        ▼
[Axios Interceptor]
        │  2. Adjunta "Authorization: Bearer <access_token>"
        │     hacia VITE_API_URL (https://<backend>.onrender.com/api)
        ▼
[Django + DRF + SimpleJWT (Gunicorn + WhiteNoise en Render)]
        │  3. CorsMiddleware → JWTAuthentication → ViewSet + Serializer
        ▼
[PostgreSQL Managed Database]
        │  4. Persistencia relacional ACID (Marca, Vehiculo, Cliente, Venta)
        ▼
[Respuesta JSON HTTP (200/201/400/401/404)] ──► React actualiza tablas, KPIs y alertas
```
