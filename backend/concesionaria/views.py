"""
Vistas y ViewSets RESTful para la aplicación 'concesionaria'.

Expone endpoints CRUD completos protegidos con JWT (IsAuthenticated), además
de la vista personalizada de Login JWT y un endpoint público de Health Check.
"""

from django.db.models import Q
from rest_framework import status, viewsets
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import Cliente, Marca, Vehiculo, Venta
from .serializers import (
    ClienteSerializer,
    CustomTokenObtainPairSerializer,
    MarcaSerializer,
    VehiculoSerializer,
    VentaSerializer,
)


class HealthCheckView(APIView):
    """Endpoint público de diagnóstico para verificar disponibilidad del servicio."""

    permission_classes = [AllowAny]

    def get(self, request):
        return Response(
            {
                'status': 'ok',
                'service': 'API Concesionaria de Autos',
            },
            status=status.HTTP_200_OK,
        )


class CustomTokenObtainPairView(TokenObtainPairView):
    """Vista de login JWT que utiliza el serializer con claims personalizados."""

    serializer_class = CustomTokenObtainPairSerializer


class MarcaViewSet(viewsets.ModelViewSet):
    """
    ViewSet CRUD completo para Marcas (/api/marcas/).

    Soporta GET (listado y detalle), POST, PUT, PATCH y DELETE.
    """

    queryset = Marca.objects.prefetch_related('vehiculos').all()
    serializer_class = MarcaSerializer
    permission_classes = [IsAuthenticated]


class VehiculoViewSet(viewsets.ModelViewSet):
    """
    ViewSet CRUD completo para Vehículos (/api/vehiculos/).

    Optimiza consultas con select_related('marca') y permite filtrar
    opcionalmente por ?estado=DISPONIBLE o ?search=texto.
    """

    serializer_class = VehiculoSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Vehiculo.objects.select_related('marca').all()
        estado = self.request.query_params.get('estado')
        search = self.request.query_params.get('search')

        if estado:
            queryset = queryset.filter(estado=estado.upper())
        if search:
            queryset = queryset.filter(
                Q(modelo__icontains=search)
                | Q(vin__icontains=search)
                | Q(marca__nombre__icontains=search)
                | Q(color__icontains=search)
            )
        return queryset


class ClienteViewSet(viewsets.ModelViewSet):
    """
    ViewSet CRUD completo para Clientes (/api/clientes/).

    Incluye prefetch_related('vehiculos_interes') para evitar consultas N+1.
    """

    queryset = Cliente.objects.prefetch_related(
        'vehiculos_interes',
        'vehiculos_interes__marca',
    ).all()
    serializer_class = ClienteSerializer
    permission_classes = [IsAuthenticated]


class VentaViewSet(viewsets.ModelViewSet):
    """
    ViewSet CRUD completo para Ventas (/api/ventas/).

    Al eliminar una venta completada, libera nuevamente el vehículo asociado
    si no posee otras ventas activas.
    """

    queryset = Venta.objects.select_related(
        'vehiculo',
        'vehiculo__marca',
        'cliente',
    ).all()
    serializer_class = VentaSerializer
    permission_classes = [IsAuthenticated]

    def perform_destroy(self, instance):
        vehiculo = instance.vehiculo
        super().perform_destroy(instance)
        # Si el vehículo ya no tiene ventas completadas ni pendientes, vuelve a DISPONIBLE
        has_completed = vehiculo.ventas.filter(estado_venta='COMPLETADA').exists()
        has_pending = vehiculo.ventas.filter(estado_venta='PENDIENTE').exists()
        if not has_completed and not has_pending and vehiculo.estado != 'DISPONIBLE':
            vehiculo.estado = 'DISPONIBLE'
            vehiculo.save(update_fields=['estado'])
