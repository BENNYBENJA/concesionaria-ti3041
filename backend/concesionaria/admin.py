"""
Registro de modelos en el Panel de Administración de Django.

Personaliza listados, filtros y barras de búsqueda para operar cómodamente
sobre Marcas, Vehículos, Clientes y Ventas desde /admin/.
"""

from django.contrib import admin
from .models import Cliente, Marca, Vehiculo, Venta


@admin.register(Marca)
class MarcaAdmin(admin.ModelAdmin):
    """Configuración del panel administrativo para el modelo Marca."""

    list_display = ('id', 'nombre', 'pais_origen', 'activa', 'creado_en')
    search_fields = ('nombre', 'pais_origen')
    list_filter = ('activa', 'pais_origen')
    ordering = ('nombre',)


@admin.register(Vehiculo)
class VehiculoAdmin(admin.ModelAdmin):
    """Configuración del panel administrativo para el modelo Vehiculo."""

    list_display = (
        'id',
        'marca',
        'modelo',
        'anio',
        'vin',
        'precio',
        'estado',
        'combustible',
    )
    search_fields = ('modelo', 'vin', 'marca__nombre', 'color')
    list_filter = ('estado', 'combustible', 'transmision', 'marca')
    list_select_related = ('marca',)
    ordering = ('-creado_en',)


@admin.register(Cliente)
class ClienteAdmin(admin.ModelAdmin):
    """Configuración del panel administrativo para el modelo Cliente."""

    list_display = ('id', 'nombre_completo', 'rut_dni', 'email', 'telefono', 'creado_en')
    search_fields = ('nombre_completo', 'rut_dni', 'email', 'telefono')
    filter_horizontal = ('vehiculos_interes',)
    ordering = ('nombre_completo',)


@admin.register(Venta)
class VentaAdmin(admin.ModelAdmin):
    """Configuración del panel administrativo para el modelo Venta."""

    list_display = (
        'id',
        'vehiculo',
        'cliente',
        'precio_final',
        'metodo_pago',
        'estado_venta',
        'fecha_venta',
    )
    search_fields = (
        'vehiculo__modelo',
        'vehiculo__vin',
        'cliente__nombre_completo',
        'cliente__rut_dni',
    )
    list_filter = ('estado_venta', 'metodo_pago', 'fecha_venta')
    list_select_related = ('vehiculo', 'vehiculo__marca', 'cliente')
    ordering = ('-fecha_venta',)
