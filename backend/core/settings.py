"""
Configuración principal del proyecto Django ('core').

Lee las variables sensibles y de infraestructura desde variables de entorno
(cargadas desde un archivo .env en desarrollo mediante python-dotenv),
configura PostgreSQL, Django REST Framework con autenticación JWT, CORS,
y archivos estáticos optimizados con WhiteNoise para producción.
"""

from datetime import timedelta
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse
import os
from dotenv import load_dotenv

# Directorio raíz del backend (/backend)
BASE_DIR = Path(__file__).resolve().parent.parent

# Carga las variables de entorno definidas en backend/.env (si el archivo existe)
load_dotenv(BASE_DIR / '.env')


def str_to_bool(value: str | None, default: bool = False) -> bool:
    """Convierte cadenas de entorno ('True', '1', 'yes') en valores booleanos."""
    if value is None:
        return default
    return str(value).strip().lower() in ('true', '1', 'yes', 'on')


# ==============================================================================
# SEGURIDAD Y ENTORNO
# ==============================================================================

# Clave secreta criptográfica de Django (obligatoria en producción vía variable de entorno)
SECRET_KEY = os.environ.get(
    'SECRET_KEY',
    'django-insecure-clave-temporal-solo-para-build-y-desarrollo-local-2026',
)

# Modo de depuración: debe ser False en producción
DEBUG = str_to_bool(os.environ.get('DEBUG'), default=True)

# Hosts permitidos para atender peticiones HTTP; admite lista separada por comas o '*'
_allowed_hosts_raw = os.environ.get('ALLOWED_HOSTS', '*')
ALLOWED_HOSTS = [
    host.strip() for host in _allowed_hosts_raw.split(',') if host.strip()
] or ['*']

# Orígenes confiables para CSRF en producción HTTPS (ej. panel /admin/ en Render)
_csrf_origins_raw = os.environ.get('CSRF_TRUSTED_ORIGINS', 'https://*.onrender.com')
CSRF_TRUSTED_ORIGINS = [
    origin.strip() for origin in _csrf_origins_raw.split(',') if origin.strip()
]


# ==============================================================================
# APLICACIONES INSTALADAS
# ==============================================================================

INSTALLED_APPS = [
    # Aplicaciones nativas de Django
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',

    # Librerías de terceros para API REST, JWT y CORS
    'rest_framework',
    'rest_framework_simplejwt',
    'corsheaders',

    # Aplicación del dominio de negocio: Gestión de Concesionaria de Autos
    'concesionaria',
]


# ==============================================================================
# MIDDLEWARE (El orden es crítico para Seguridad, WhiteNoise y CORS)
# ==============================================================================

MIDDLEWARE = [
    # Protección básica de seguridad HTTP
    'django.middleware.security.SecurityMiddleware',
    # WhiteNoise sirve archivos estáticos directamente desde Gunicorn en producción
    'whitenoise.middleware.WhiteNoiseMiddleware',
    # CorsMiddleware debe ir antes de CommonMiddleware para inyectar cabeceras CORS
    'corsheaders.middleware.CorsMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'core.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'core.wsgi.application'


# ==============================================================================
# BASE DE DATOS POSTGRESQL
# ==============================================================================

# Configuración exclusivamente con PostgreSQL leyendo DATABASE_URL (Render) o variables DB_*
_database_url = os.environ.get('DATABASE_URL', '').strip()

if _database_url:
    _parsed = urlparse(_database_url)
    _query_params = parse_qs(_parsed.query)
    _db_options = {}
    if 'sslmode' in _query_params:
        _db_options['sslmode'] = _query_params['sslmode'][0]

    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.postgresql',
            'NAME': _parsed.path.lstrip('/'),
            'USER': unquote(_parsed.username or ''),
            'PASSWORD': unquote(_parsed.password or ''),
            'HOST': _parsed.hostname or 'localhost',
            'PORT': str(_parsed.port or 5432),
            **({'OPTIONS': _db_options} if _db_options else {}),
        }
    }
else:
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.postgresql',
            'NAME': os.environ.get('DB_NAME', 'concesionaria_db'),
            'USER': os.environ.get('DB_USER', 'postgres'),
            'PASSWORD': os.environ.get('DB_PASSWORD', 'postgres'),
            'HOST': os.environ.get('DB_HOST', 'db'),
            'PORT': os.environ.get('DB_PORT', '5432'),
        }
    }


# ==============================================================================
# VALIDACIÓN DE CONTRASEÑAS
# ==============================================================================

AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator'},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]


# ==============================================================================
# INTERNACIONALIZACIÓN Y ZONA HORARIA
# ==============================================================================

LANGUAGE_CODE = 'es-cl'
TIME_ZONE = 'America/Santiago'
USE_I18N = True
USE_TZ = True


# ==============================================================================
# ARCHIVOS ESTÁTICOS (WhiteNoise para Render / Docker)
# ==============================================================================

STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'

# Almacenamiento comprimido de WhiteNoise compatible con collectstatic en producción
STORAGES = {
    'default': {
        'BACKEND': 'django.core.files.storage.FileSystemStorage',
    },
    'staticfiles': {
        'BACKEND': 'whitenoise.storage.CompressedStaticFilesStorage',
    },
}

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'


# ==============================================================================
# DJANGO REST FRAMEWORK Y AUTENTICACIÓN JWT
# ==============================================================================

REST_FRAMEWORK = {
    # JWTAuthentication como método de autenticación por defecto en toda la API
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
    # Por defecto, todos los endpoints requieren usuario autenticado
    'DEFAULT_PERMISSION_CLASSES': (
        'rest_framework.permissions.IsAuthenticated',
    ),
    # Manejador personalizado para estandarizar respuestas JSON de error (400, 404, 500)
    'EXCEPTION_HANDLER': 'concesionaria.exceptions.custom_exception_handler',
}

# Configuración de tiempos de vida y firma para JSON Web Tokens (SimpleJWT)
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=60),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': False,
    'BLACKLIST_AFTER_ROTATION': False,
    'AUTH_HEADER_TYPES': ('Bearer',),
    'USER_ID_FIELD': 'id',
    'USER_ID_CLAIM': 'user_id',
}


# ==============================================================================
# CONFIGURACIÓN DE CORS (Cross-Origin Resource Sharing)
# ==============================================================================

# Permite habilitar orígenes específicos vía variable de entorno o permitir todos
# para facilitar pruebas entre Render (Backend) y Vercel/Netlify (Frontend).
CORS_ALLOW_ALL_ORIGINS = str_to_bool(
    os.environ.get('CORS_ALLOW_ALL_ORIGINS'),
    default=True,
)

_cors_origins_raw = os.environ.get('CORS_ALLOWED_ORIGINS', '')
if _cors_origins_raw:
    CORS_ALLOWED_ORIGINS = [
        origin.strip() for origin in _cors_origins_raw.split(',') if origin.strip()
    ]

CORS_ALLOW_CREDENTIALS = True
