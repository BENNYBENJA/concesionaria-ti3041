"""
Enrutamiento raíz del proyecto Django ('core').

Centraliza el panel de administración (/admin/), los endpoints de autenticación
JWT (/api/token/, /api/token/refresh/, /api/token/verify/) y las rutas de la
API de negocio bajo el prefijo /api/.
"""

from django.contrib import admin
from django.urls import include, path
from rest_framework_simplejwt.views import TokenRefreshView, TokenVerifyView

from concesionaria.views import CustomTokenObtainPairView, HealthCheckView

urlpatterns = [
    # Panel administrativo nativo de Django
    path('admin/', admin.site.urls),

    # Endpoint público de verificación de salud para monitoreo en Docker y Render
    path('api/health/', HealthCheckView.as_view(), name='health_check'),

    # Endpoints de autenticación JWT (Login, Refresh y Verify)
    path('api/token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/token/verify/', TokenVerifyView.as_view(), name='token_verify'),

    # Rutas CRUD RESTful del dominio de Concesionaria de Autos
    path('api/', include('concesionaria.urls')),
]
