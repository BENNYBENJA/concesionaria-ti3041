# ==============================================================================
# Dockerfile de Producción para el Backend Django + DRF (Render / Docker)
# ==============================================================================

# Imagen base ligera y oficial de Python 3.11
FROM python:3.11-slim

# Evita archivos .pyc en disco y fuerza logs en tiempo real sin buffer
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Directorio de trabajo dentro del contenedor
WORKDIR /app

# Instala dependencias mínimas del sistema para PostgreSQL y utilidades
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 \
    && rm -rf /var/lib/apt/lists/*

# Copia e instala primero requirements.txt para aprovechar la caché de capas Docker
COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -r requirements.txt

# Copia el código fuente completo del backend (respetando .dockerignore)
COPY . .

# Normaliza saltos de línea del script de arranque por compatibilidad Windows -> Linux
RUN sed -i 's/\r$//' /app/entrypoint.sh

# Recolecta archivos estáticos para que WhiteNoise los sirva en producción
RUN python manage.py collectstatic --noinput

# Expone el puerto por defecto (Render inyectará su propia variable $PORT)
EXPOSE 8000

# Ejecuta migraciones automáticas y arranca Gunicorn
CMD ["sh", "/app/entrypoint.sh"]
