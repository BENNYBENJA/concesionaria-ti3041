"""
Serializers de Django REST Framework y personalización de JWT.

Transforman los modelos ORM hacia/desde JSON, validan reglas de negocio
y personalizan el payload del token JWT con información del usuario.
"""

from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import Cliente, Marca, Vehiculo, Venta


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """
    Serializer personalizado de SimpleJWT para el endpoint /api/token/.

    Agrega los atributos 'username', 'email' y 'is_staff' directamente dentro
    del payload cifrado/firmado del token JWT para que el frontend pueda
    identificar al usuario autenticado sin consultas adicionales.
    """

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        # Claims personalizados incrustados en el payload del token JWT
        token['username'] = user.username
        token['email'] = user.email
        token['is_staff'] = user.is_staff
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        # Metadatos útiles en la respuesta del login junto con access y refresh
        data['user'] = {
            'id': self.user.id,
            'username': self.user.username,
            'email': self.user.email,
            'is_staff': self.user.is_staff,
        }
        return data


class MarcaSerializer(serializers.ModelSerializer):
    """Serializer CRUD para marcas automotrices con conteo de vehículos asociados."""

    total_vehiculos = serializers.IntegerField(source='vehiculos.count', read_only=True)

    class Meta:
        model = Marca
        fields = (
            'id',
            'nombre',
            'pais_origen',
            'sitio_web',
            'activa',
            'total_vehiculos',
            'creado_en',
        )
        read_only_fields = ('id', 'creado_en', 'total_vehiculos')


class VehiculoSerializer(serializers.ModelSerializer):
    """
    Serializer CRUD para vehículos.

    Incluye campos de solo lectura de la relación con Marca ('marca_nombre' y
    'marca_pais') para mostrar datos enriquecidos en las tablas del frontend.
    """

    marca_nombre = serializers.CharField(source='marca.nombre', read_only=True)
    marca_pais = serializers.CharField(source='marca.pais_origen', read_only=True)

    class Meta:
        model = Vehiculo
        fields = (
            'id',
            'marca',
            'marca_nombre',
            'marca_pais',
            'modelo',
            'anio',
            'vin',
            'color',
            'precio',
            'kilometraje',
            'combustible',
            'transmision',
            'estado',
            'descripcion',
            'creado_en',
        )
        read_only_fields = ('id', 'creado_en', 'marca_nombre', 'marca_pais')

    def validate_vin(self, value: str) -> str:
        """Normaliza el VIN a mayúsculas y verifica longitud mínima razonable."""
        cleaned = value.strip().upper()
        if len(cleaned) < 6:
            raise serializers.ValidationError(
                'El VIN o número de chasis debe tener al menos 6 caracteres.'
            )
        return cleaned


class VehiculoResumenSerializer(serializers.ModelSerializer):
    """Serializer compacto de vehículo usado dentro de vistas anidadas."""

    marca_nombre = serializers.CharField(source='marca.nombre', read_only=True)

    class Meta:
        model = Vehiculo
        fields = ('id', 'marca_nombre', 'modelo', 'anio', 'vin', 'precio', 'estado')


class ClienteSerializer(serializers.ModelSerializer):
    """
    Serializer CRUD para clientes.

    Permite asociar múltiples vehículos de interés por ID (ManyToMany) y
    expone el resumen legible en 'vehiculos_interes_detalle'.
    """

    vehiculos_interes_detalle = VehiculoResumenSerializer(
        source='vehiculos_interes',
        many=True,
        read_only=True,
    )

    class Meta:
        model = Cliente
        fields = (
            'id',
            'rut_dni',
            'nombre_completo',
            'email',
            'telefono',
            'direccion',
            'vehiculos_interes',
            'vehiculos_interes_detalle',
            'creado_en',
        )
        read_only_fields = ('id', 'creado_en', 'vehiculos_interes_detalle')


class ClienteResumenSerializer(serializers.ModelSerializer):
    """Serializer compacto de cliente para anidar en el listado de ventas."""

    class Meta:
        model = Cliente
        fields = ('id', 'rut_dni', 'nombre_completo', 'email', 'telefono')


class VentaSerializer(serializers.ModelSerializer):
    """
    Serializer CRUD para ventas.

    Valida disponibilidad del vehículo al registrar una venta completada y
    sincroniza automáticamente el estado del vehículo en inventario.
    """

    vehiculo_detalle = VehiculoResumenSerializer(source='vehiculo', read_only=True)
    cliente_detalle = ClienteResumenSerializer(source='cliente', read_only=True)

    class Meta:
        model = Venta
        fields = (
            'id',
            'vehiculo',
            'vehiculo_detalle',
            'cliente',
            'cliente_detalle',
            'precio_final',
            'metodo_pago',
            'estado_venta',
            'fecha_venta',
            'observaciones',
            'creado_en',
        )
        read_only_fields = ('id', 'creado_en', 'vehiculo_detalle', 'cliente_detalle')

    def validate(self, attrs):
        """Impide vender un vehículo que ya figura como vendido en otra operación."""
        vehiculo = attrs.get('vehiculo', getattr(self.instance, 'vehiculo', None))
        estado_venta = attrs.get(
            'estado_venta',
            getattr(self.instance, 'estado_venta', 'COMPLETADA'),
        )

        if vehiculo and estado_venta == 'COMPLETADA':
            otra_venta_completada = Venta.objects.filter(
                vehiculo=vehiculo,
                estado_venta='COMPLETADA',
            )
            if self.instance is not None:
                otra_venta_completada = otra_venta_completada.exclude(pk=self.instance.pk)

            if otra_venta_completada.exists():
                raise serializers.ValidationError({
                    'vehiculo': (
                        f'El vehículo {vehiculo.marca.nombre} {vehiculo.modelo} '
                        'ya posee una venta completada.'
                    )
                })
        return attrs

    def _sync_vehiculo_estado(self, venta: Venta):
        """Actualiza el estado del vehículo según el estado actual de sus ventas."""
        vehiculo = venta.vehiculo
        if venta.estado_venta == 'COMPLETADA':
            vehiculo.estado = 'VENDIDO'
            vehiculo.save(update_fields=['estado'])
        elif venta.estado_venta == 'PENDIENTE':
            if not vehiculo.ventas.filter(estado_venta='COMPLETADA').exists():
                vehiculo.estado = 'RESERVADO'
                vehiculo.save(update_fields=['estado'])
        elif venta.estado_venta == 'ANULADA':
            has_completed = vehiculo.ventas.filter(estado_venta='COMPLETADA').exists()
            has_pending = vehiculo.ventas.filter(estado_venta='PENDIENTE').exists()
            if not has_completed and not has_pending:
                vehiculo.estado = 'DISPONIBLE'
                vehiculo.save(update_fields=['estado'])

    def create(self, validated_data):
        venta = super().create(validated_data)
        self._sync_vehiculo_estado(venta)
        return venta

    def update(self, instance, validated_data):
        vehiculo_anterior = instance.vehiculo
        venta = super().update(instance, validated_data)
        self._sync_vehiculo_estado(venta)
        # Si se cambió de vehículo en la edición, recalcula el estado del anterior
        if vehiculo_anterior.pk != venta.vehiculo.pk:
            has_completed = vehiculo_anterior.ventas.filter(estado_venta='COMPLETADA').exists()
            if not has_completed:
                vehiculo_anterior.estado = 'DISPONIBLE'
                vehiculo_anterior.save(update_fields=['estado'])
        return venta
