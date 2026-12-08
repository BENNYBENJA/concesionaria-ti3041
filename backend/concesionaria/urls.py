"""
Enrutador RESTful de la aplicación 'concesionaria'.

Genera automáticamente las rutas semánticas para listado, detalle, creación,
actualización y eliminación bajo /api/:
- /api/marcas/
- /api/vehiculos/
- /api/clientes/
- /api/ventas/
"""

from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import ClienteViewSet, MarcaViewSet, VehiculoViewSet, VentaViewSet

router = DefaultRouter()
router.register(r'marcas', MarcaViewSet, basename='marca')
router.register(r'vehiculos', VehiculoViewSet, basename='vehiculo')
router.register(r'clientes', ClienteViewSet, basename='cliente')
router.register(r'ventas', VentaViewSet, basename='venta')

urlpatterns = [
    path('', include(router.urls)),
]
