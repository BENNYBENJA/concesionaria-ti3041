"""
Manejador global de excepciones para Django REST Framework.

Garantiza respuestas JSON estandarizadas y códigos HTTP semánticos (400, 404, 500)
incluyendo el manejo elegante de errores de integridad referencial (ProtectedError)
cuando se intenta eliminar un registro con dependencias activas.
"""

import logging
from django.db.models.deletion import ProtectedError
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler

logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
    """Intercepta excepciones de DRF y de integridad ORM para devolver JSON uniforme."""
    # Error de integridad referencial al eliminar registros protegidos (FK on_delete=PROTECT)
    if isinstance(exc, ProtectedError):
        return Response(
            {
                'detail': (
                    'No se puede eliminar este registro porque tiene elementos '
                    'relacionados activos (vehículos o ventas asociadas).'
                ),
                'code': 'protected_foreign_key',
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    # Delega al manejador estándar de DRF para ValidationError (400), NotFound (404), etc.
    response = exception_handler(exc, context)
    if response is not None:
        return response

    # Cualquier excepción no controlada devuelve HTTP 500 en formato JSON limpio
    logger.exception('Error interno no controlado en la API: %s', exc)
    return Response(
        {
            'detail': 'Error interno del servidor. Intente nuevamente más tarde.',
            'code': 'internal_server_error',
        },
        status=status.HTTP_500_INTERNAL_SERVER_ERROR,
    )
