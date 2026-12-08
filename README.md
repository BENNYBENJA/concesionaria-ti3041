# AutoGestión Pro — Sistema de Gestión de Concesionaria de Autos

Aplicación web full-stack con **arquitectura desacoplada** compuesta por un **Backend RESTful** (Django + Django REST Framework + SimpleJWT + PostgreSQL) y un **Frontend SPA** (React + Vite + Tailwind CSS + Axios).

---

## 📁 Estructura del Repositorio

```text
TRABAJO_FINAL/
├── backend/                 # API RESTful en Django + DRF + JWT + Docker
│   ├── core/                # Configuración global (settings, urls, wsgi, asgi)
│   ├── concesionaria/       # Modelos ORM, serializers, viewsets, admin y seed_data
│   ├── Dockerfile           # Imagen de producción (Python 3.11-slim + Gunicorn + WhiteNoise)
│   ├── entrypoint.sh        # Arranque con migrate automático, SEED_IF_EMPTY y Gunicorn
│   ├── docker-compose.yml   # Orquestación local PostgreSQL 15 + Django Web
│   ├── .dockerignore        # Excluye .env, __pycache__, venv y archivos temporales
│   ├── requirements.txt     # Dependencias exactas de Python
│   └── .env.example         # Plantilla de variables de entorno
├── frontend/                # SPA en React + Vite + Tailwind CSS + Axios
│   ├── src/
│   │   ├── components/      # Navbar, Login, Dashboard, Modales y Tablas CRUD
│   │   ├── services/        # Cliente Axios con interceptores JWT Bearer y refresh
│   │   └── utils/           # Decodificación JWT y formateo de errores/moneda
│   ├── vercel.json          # Rewrites SPA para Vercel
│   ├── public/_redirects    # Rewrites SPA para Netlify / Render Static Site
│   └── .env.example         # Plantilla con VITE_API_URL
├── render.yaml              # Blueprint de Render (PostgreSQL + Web Service Docker)
├── README.md                # Guía local, despliegue SaaS y guion de defensa
├── BITACORA_IA.md           # Registro de prompts, errores IA, refactorización y arquitectura
└── .gitignore               # Exclusión de .env, venv, __pycache__, node_modules, dist
```

---

## 🚀 1. Puesta en Marcha en Entorno Local

### Requisitos previos
- **Docker** y **Docker Compose** (PostgreSQL 15 + Backend Django/Gunicorn).
- **Node.js 18+** y **npm** (Frontend React + Vite).

### Paso 1: Levantar el Backend con Docker Compose

1. Ingresa a `backend` y crea `.env` desde `.env.example` (si no existe):
   ```bash
   cd backend
   cp .env.example .env
   ```
   *(En Windows PowerShell: `Copy-Item .env.example .env`)*

2. Construye y levanta los contenedores:
   ```bash
   docker compose up --build -d
   ```

3. Pobla la base de datos inicial (`admin` / `Inacap2026!`):
   ```bash
   docker compose exec web python manage.py seed_data
   ```
   - **API Health Check:** `http://localhost:8000/api/health/`
   - **Django Admin:** `http://localhost:8000/admin/`

### Paso 2: Levantar el Frontend (React + Vite)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Abre `http://localhost:5173` e inicia sesión con **`admin`** / **`Inacap2026!`**.

---

## 🔌 2. Endpoints de la API RESTful

| Método | Ruta | Protección | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health/` | Pública | Verificación de estado del servicio |
| `POST` | `/api/token/` | Pública | Login JWT (`access`, `refresh` y claims `username`, `email`, `is_staff`) |
| `POST` | `/api/token/refresh/` | Pública | Renueva el `access` token usando `refresh` |
| `POST` | `/api/token/verify/` | Pública | Verifica validez de un token JWT |
| `GET/POST` | `/api/marcas/` | Bearer JWT | Listar o crear marcas automotrices |
| `GET/PUT/PATCH/DELETE` | `/api/marcas/{id}/` | Bearer JWT | Detalle, edición o eliminación de marca |
| `GET/POST` | `/api/vehiculos/` | Bearer JWT | Listar (soporta `?estado=` y `?search=`) o crear vehículos |
| `GET/PUT/PATCH/DELETE` | `/api/vehiculos/{id}/` | Bearer JWT | Detalle, edición o eliminación de vehículo |
| `GET/POST` | `/api/clientes/` | Bearer JWT | Listar o crear clientes (con relación N:M `vehiculos_interes`) |
| `GET/PUT/PATCH/DELETE` | `/api/clientes/{id}/` | Bearer JWT | Detalle, edición o eliminación de cliente |
| `GET/POST` | `/api/ventas/` | Bearer JWT | Listar o registrar ventas (sincroniza estado del vehículo) |
| `GET/PUT/PATCH/DELETE` | `/api/ventas/{id}/` | Bearer JWT | Detalle, edición o eliminación de venta |

---

## ☁️ 3. Despliegue en Producción (Render.com + Vercel / Netlify)

### A. Backend en Render.com (PostgreSQL + Docker)

Puedes usar **Blueprint** (con el archivo [render.yaml](file:///c:/Users/benja/Desktop/TRABAJO_FINAL/render.yaml)) o configurarlo manualmente:

1. **Crear PostgreSQL:** En Render → **New + → PostgreSQL** (plan Free). Copia su **Internal Database URL** (`DATABASE_URL`).
2. **Crear Web Service:** En Render → **New + → Web Service**, conecta tu repositorio GitHub/GitLab con:
   - **Root Directory:** `backend`
   - **Runtime:** `Docker`
3. **Variables de Entorno en Render:**
   ```env
   SECRET_KEY=<cadena-aleatoria-segura-de-50-caracteres>
   DEBUG=False
   ALLOWED_HOSTS=*
   DATABASE_URL=<Internal-Database-URL-de-Render>
   CORS_ALLOW_ALL_ORIGINS=True
   SEED_IF_EMPTY=true
   ```
   > Al arrancar el contenedor, [entrypoint.sh](file:///c:/Users/benja/Desktop/TRABAJO_FINAL/backend/entrypoint.sh) ejecutará automáticamente `python manage.py migrate --noinput` y, gracias a `SEED_IF_EMPTY=true`, poblará los datos iniciales una sola vez si la base de datos está vacía (ideal para el plan gratuito de Render sin Shell).
4. Verifica `https://<tu-backend>.onrender.com/api/health/` (`200 OK`).

### B. Frontend en Vercel o Netlify (+5 pts Bonificación SaaS)

#### Opción 1: Vercel
1. Importa el repositorio y define **Root Directory:** `frontend`.
2. **Framework Preset:** `Vite` | **Build Command:** `npm run build` | **Output Directory:** `dist`.
3. Variable de entorno:
   ```env
   VITE_API_URL=https://<tu-backend>.onrender.com/api
   ```
4. Haz clic en **Deploy** (`frontend/vercel.json` resuelve rutas SPA).

#### Opción 2: Netlify
1. **Base directory:** `frontend` | **Build command:** `npm run build` | **Publish directory:** `dist`.
2. Configura `VITE_API_URL=https://<tu-backend>.onrender.com/api` (`frontend/public/_redirects` resuelve rutas SPA).

---

## 📦 4. Checklist de Entrega (Ambiente de Aprendizaje) y Defensa (7–10 min)

### Antes de subir al Ambiente de Aprendizaje
- [ ] Subir el proyecto a GitHub/GitLab verificando que **NO** existan `node_modules/`, `__pycache__/`, `dist/` ni archivos `.env` con credenciales.
- [ ] Si subes un `.zip` a la plataforma, eliminar `frontend/node_modules/`, `frontend/dist/`, cualquier `__pycache__/` y los `.env` locales antes de comprimir (manteniendo `.env.example`).
- [ ] Incluir obligatoriamente [BITACORA_IA.md](file:///c:/Users/benja/Desktop/TRABAJO_FINAL/BITACORA_IA.md) y los enlaces públicos operativos (Repositorio Git, API en Render y Frontend en Vercel/Netlify).

### Guion Cronometrado de Defensa Técnica (7 a 10 minutos)
1. **Min 0:00 – 2:00 (Demo en Vivo):** Explicar el dominio de Concesionaria, los 4 modelos relacionados (`Marca`, `Vehiculo`, `Cliente` N:M, `Venta`), iniciar sesión con JWT y ejecutar un CRUD completo desde React viendo el reflejo inmediato en PostgreSQL.
2. **Min 2:00 – 4:30 (Docker y Render):** Mostrar Render.com (Web Service Docker + PostgreSQL), explicar `Dockerfile` + `entrypoint.sh`, Gunicorn, WhiteNoise y las variables de entorno (`SECRET_KEY`, `DATABASE_URL`, `DEBUG=False`).
3. **Min 4:30 – 7:00 (Bitácora IA):** Mostrar `BITACORA_IA.md`, prompts empleados, errores detectados (ej. `ProtectedError` 500→400, cola de refresh JWT, `DATABASE_URL`) y refactorizaciones aplicadas.
4. **Min 7:00 – 10:00 (Preguntas Individuales):** Responder preguntas del docente sobre el código (comentado en español en modelos, serializers, interceptores Axios y hooks `useState`/`useEffect`).
