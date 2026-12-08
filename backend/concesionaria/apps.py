"""Configuración de la aplicación 'concesionaria'."""

from django.apps import AppConfig


class ConcesionariaConfig(AppConfig):
    """Define metadatos y nombre legible de la app en el panel de Django."""

    default_auto_field = 'django.db.models.BigAutoField'
    name = 'concesionaria'
    verbose_name = 'Gestión de Concesionaria de Autos'
