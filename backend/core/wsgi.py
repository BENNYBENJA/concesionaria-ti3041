"""
Configuración WSGI para el despliegue en servidores de producción como Gunicorn.
"""

import os
from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')

# Objeto WSGI invocado por gunicorn core.wsgi:application
application = get_wsgi_application()
