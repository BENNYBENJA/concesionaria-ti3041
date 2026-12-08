"""
Modelos ORM para la Gestión de una Concesionaria de Autos.

Define 4 entidades relacionadas con integridad referencial:
- Marca (1:N con Vehiculo)
- Vehiculo (perteneciente a una Marca, N:M con Cliente en interés)
- Cliente (1:N con Venta, N:M con Vehiculo de interés)
- Venta (vincula un Vehiculo y un Cliente)
"""

from decimal import Decimal
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class Marca(models.Model):
    """Representa una marca o fabricante automotriz disponible en la concesionaria."""

    nombre = models.CharField(
        max_length=80,
        unique=True,
        verbose_name='Nombre de la marca',
    )
    pais_origen = models.CharField(
        max_length=80,
        verbose_name='País de origen',
    )
    sitio_web = models.URLField(
        blank=True,
        verbose_name='Sitio web oficial',
    )
    activa = models.BooleanField(
        default=True,
        verbose_name='Marca activa',
    )
    creado_en = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Fecha de registro',
    )

    class Meta:
        verbose_name = 'Marca'
        verbose_name_plural = 'Marcas'
        ordering = ['nombre']

    def __str__(self) -> str:
        return f'{self.nombre} ({self.pais_origen})'


class Vehiculo(models.Model):
    """Representa un automóvil en el inventario de la concesionaria."""

    COMBUSTIBLE_CHOICES = [
        ('GASOLINA', 'Gasolina'),
        ('DIESEL', 'Diésel'),
        ('HIBRIDO', 'Híbrido'),
        ('ELECTRICO', 'Eléctrico'),
    ]

    TRANSMISION_CHOICES = [
        ('MANUAL', 'Manual'),
        ('AUTOMATICA', 'Automática'),
    ]

    ESTADO_CHOICES = [
        ('DISPONIBLE', 'Disponible'),
        ('RESERVADO', 'Reservado'),
        ('VENDIDO', 'Vendido'),
    ]

    # Relación 1:N con Marca; PROTECT impide borrar una marca con vehículos asociados
    marca = models.ForeignKey(
        Marca,
        on_delete=models.PROTECT,
        related_name='vehiculos',
        verbose_name='Marca',
    )
    modelo = models.CharField(
        max_length=100,
        verbose_name='Modelo',
    )
    anio = models.PositiveIntegerField(
        validators=[MinValueValidator(1950), MaxValueValidator(2030)],
        verbose_name='Año',
    )
    vin = models.CharField(
        max_length=17,
        unique=True,
        verbose_name='VIN / Número de chasis',
    )
    color = models.CharField(
        max_length=50,
        verbose_name='Color',
    )
    precio = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.01'))],
        verbose_name='Precio de lista (USD)',
    )
    kilometraje = models.PositiveIntegerField(
        default=0,
        verbose_name='Kilometraje (km)',
    )
    combustible = models.CharField(
        max_length=15,
        choices=COMBUSTIBLE_CHOICES,
        default='GASOLINA',
        verbose_name='Combustible',
    )
    transmision = models.CharField(
        max_length=15,
        choices=TRANSMISION_CHOICES,
        default='AUTOMATICA',
        verbose_name='Transmisión',
    )
    estado = models.CharField(
        max_length=15,
        choices=ESTADO_CHOICES,
        default='DISPONIBLE',
        verbose_name='Estado comercial',
    )
    descripcion = models.TextField(
        blank=True,
        verbose_name='Descripción / Equipamiento',
    )
    creado_en = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Fecha de ingreso',
    )

    class Meta:
        verbose_name = 'Vehículo'
        verbose_name_plural = 'Vehículos'
        ordering = ['-creado_en']

    def __str__(self) -> str:
        return f'{self.marca.nombre} {self.modelo} {self.anio} ({self.vin})'


class Cliente(models.Model):
    """Representa un cliente o comprador registrado en la concesionaria."""

    rut_dni = models.CharField(
        max_length=20,
        unique=True,
        verbose_name='RUT / DNI',
    )
    nombre_completo = models.CharField(
        max_length=150,
        verbose_name='Nombre completo',
    )
    email = models.EmailField(
        unique=True,
        verbose_name='Correo electrónico',
    )
    telefono = models.CharField(
        max_length=30,
        verbose_name='Teléfono',
    )
    direccion = models.CharField(
        max_length=255,
        blank=True,
        verbose_name='Dirección',
    )
    # Relación N:M (Muchos a Muchos) para registrar vehículos de interés por cliente
    vehiculos_interes = models.ManyToManyField(
        Vehiculo,
        blank=True,
        related_name='clientes_interesados',
        verbose_name='Vehículos de interés',
    )
    creado_en = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Fecha de registro',
    )

    class Meta:
        verbose_name = 'Cliente'
        verbose_name_plural = 'Clientes'
        ordering = ['nombre_completo']

    def __str__(self) -> str:
        return f'{self.nombre_completo} ({self.rut_dni})'


class Venta(models.Model):
    """Registra una operación de venta vinculando un Vehículo con un Cliente."""

    METODO_PAGO_CHOICES = [
        ('CONTADO', 'Contado'),
        ('FINANCIAMIENTO', 'Financiamiento'),
        ('LEASING', 'Leasing'),
        ('TRANSFERENCIA', 'Transferencia bancaria'),
    ]

    ESTADO_VENTA_CHOICES = [
        ('COMPLETADA', 'Completada'),
        ('PENDIENTE', 'Pendiente'),
        ('ANULADA', 'Anulada'),
    ]

    # Relaciones 1:N protegidas para preservar el historial financiero y de inventario
    vehiculo = models.ForeignKey(
        Vehiculo,
        on_delete=models.PROTECT,
        related_name='ventas',
        verbose_name='Vehículo vendido',
    )
    cliente = models.ForeignKey(
        Cliente,
        on_delete=models.PROTECT,
        related_name='ventas',
        verbose_name='Cliente comprador',
    )
    precio_final = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.01'))],
        verbose_name='Precio final (USD)',
    )
    metodo_pago = models.CharField(
        max_length=20,
        choices=METODO_PAGO_CHOICES,
        default='FINANCIAMIENTO',
        verbose_name='Método de pago',
    )
    estado_venta = models.CharField(
        max_length=15,
        choices=ESTADO_VENTA_CHOICES,
        default='COMPLETADA',
        verbose_name='Estado de la venta',
    )
    fecha_venta = models.DateField(
        verbose_name='Fecha de venta',
    )
    observaciones = models.TextField(
        blank=True,
        verbose_name='Observaciones',
    )
    creado_en = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Registrado en',
    )

    class Meta:
        verbose_name = 'Venta'
        verbose_name_plural = 'Ventas'
        ordering = ['-fecha_venta', '-creado_en']

    def __str__(self) -> str:
        return f'Venta #{self.id} - {self.vehiculo} a {self.cliente.nombre_completo}'
