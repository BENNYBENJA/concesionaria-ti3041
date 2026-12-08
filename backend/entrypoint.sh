#!/bin/sh
# Script de arranque productivo del contenedor Django (Docker Compose y Render)
set -e

echo "Aplicando migraciones de base de datos..."
python manage.py migrate --noinput

# Si SEED_IF_EMPTY=true (útil en el plan gratuito de Render sin Shell),
# siembra datos iniciales únicamente cuando la tabla Marca está vacía.
if [ "${SEED_IF_EMPTY:-false}" = "true" ]; then
  python manage.py shell -c "from concesionaria.models import Marca; import sys; sys.exit(0 if Marca.objects.exists() else 1)" \
    || python manage.py seed_data
fi

echo "Iniciando servidor WSGI Gunicorn en el puerto ${PORT:-8000}..."
exec gunicorn core.wsgi:application --bind "0.0.0.0:${PORT:-8000}" --workers 3 --timeout 120
