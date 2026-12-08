"""
Comando personalizado de Django: python manage.py seed_data

Limpia registros previos en orden seguro de integridad referencial, crea o
actualiza el superusuario por defecto ('admin' / 'Inacap2026!') y puebla la
base de datos PostgreSQL con marcas, vehículos, clientes y ventas realistas.
"""

from datetime import date
from decimal import Decimal
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db import transaction

from concesionaria.models import Cliente, Marca, Vehiculo, Venta


class Command(BaseCommand):
    """Inicializa datos de prueba realistas para la Concesionaria de Autos."""

    help = 'Limpia datos previos, crea el superusuario admin y puebla los modelos.'

    @transaction.atomic
    def handle(self, *args, **options):
        self.stdout.write(self.style.WARNING('Limpiando registros previos...'))

        # Se eliminan primero las ventas por las relaciones ForeignKey con PROTECT
        Venta.objects.all().delete()
        Cliente.objects.all().delete()
        Vehiculo.objects.all().delete()
        Marca.objects.all().delete()

        # 1. Crear o actualizar superusuario por defecto
        User = get_user_model()
        admin_user, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@concesionaria.cl',
                'is_staff': True,
                'is_superuser': True,
            },
        )
        admin_user.email = 'admin@concesionaria.cl'
        admin_user.is_staff = True
        admin_user.is_superuser = True
        admin_user.set_password('Inacap2026!')
        admin_user.save()

        estado_admin = 'creado' if created else 'actualizado'
        self.stdout.write(
            self.style.SUCCESS(f'Superusuario "admin" {estado_admin} (clave: Inacap2026!).')
        )

        # 2. Poblar Marcas
        marcas_data = [
            {
                'nombre': 'Toyota',
                'pais_origen': 'Japón',
                'sitio_web': 'https://www.toyota.com',
                'activa': True,
            },
            {
                'nombre': 'Mazda',
                'pais_origen': 'Japón',
                'sitio_web': 'https://www.mazda.com',
                'activa': True,
            },
            {
                'nombre': 'Hyundai',
                'pais_origen': 'Corea del Sur',
                'sitio_web': 'https://www.hyundai.com',
                'activa': True,
            },
            {
                'nombre': 'Ford',
                'pais_origen': 'Estados Unidos',
                'sitio_web': 'https://www.ford.com',
                'activa': True,
            },
            {
                'nombre': 'Volkswagen',
                'pais_origen': 'Alemania',
                'sitio_web': 'https://www.vw.com',
                'activa': True,
            },
        ]
        marcas = {
            data['nombre']: Marca.objects.create(**data)
            for data in marcas_data
        }

        # 3. Poblar Vehículos relacionados con cada Marca
        vehiculos_data = [
            {
                'marca': marcas['Toyota'],
                'modelo': 'RAV4 Hybrid Limited',
                'anio': 2025,
                'vin': 'JTMB1RFV5SD001234',
                'color': 'Blanco Perlado',
                'precio': Decimal('38900.00'),
                'kilometraje': 0,
                'combustible': 'HIBRIDO',
                'transmision': 'AUTOMATICA',
                'estado': 'DISPONIBLE',
                'descripcion': 'SUV híbrido AWD con techo panorámico y Toyota Safety Sense.',
            },
            {
                'marca': marcas['Toyota'],
                'modelo': 'Corolla Cross XEi',
                'anio': 2024,
                'vin': '9BRK2AAG8R0045678',
                'color': 'Gris Metálico',
                'precio': Decimal('27500.00'),
                'kilometraje': 12500,
                'combustible': 'GASOLINA',
                'transmision': 'AUTOMATICA',
                'estado': 'VENDIDO',
                'descripcion': 'SUV compacto familiar, único dueño, mantenciones al día.',
            },
            {
                'marca': marcas['Mazda'],
                'modelo': 'CX-5 Signature AWD',
                'anio': 2025,
                'vin': 'JM3KFBDY9S0112233',
                'color': 'Rojo Cristal',
                'precio': Decimal('36400.00'),
                'kilometraje': 0,
                'combustible': 'GASOLINA',
                'transmision': 'AUTOMATICA',
                'estado': 'DISPONIBLE',
                'descripcion': 'Motor 2.5 Turbo, tapiz cuero Nappa y sistema de audio Bose.',
            },
            {
                'marca': marcas['Mazda'],
                'modelo': 'Mazda3 Sport GT',
                'anio': 2024,
                'vin': '3MZBPABL5RM223344',
                'color': 'Azul Profundo',
                'precio': Decimal('26200.00'),
                'kilometraje': 8400,
                'combustible': 'GASOLINA',
                'transmision': 'AUTOMATICA',
                'estado': 'RESERVADO',
                'descripcion': 'Hatchback deportivo con Head-Up Display y cámara 360.',
            },
            {
                'marca': marcas['Hyundai'],
                'modelo': 'IONIQ 5 Prestige',
                'anio': 2025,
                'vin': 'KM8KR4AE5SU334455',
                'color': 'Plata Mate',
                'precio': Decimal('49500.00'),
                'kilometraje': 0,
                'combustible': 'ELECTRICO',
                'transmision': 'AUTOMATICA',
                'estado': 'DISPONIBLE',
                'descripcion': '100% eléctrico, carga ultrarrápida 800V y autonomía de 507 km.',
            },
            {
                'marca': marcas['Ford'],
                'modelo': 'Ranger Wildtrak 4x4',
                'anio': 2025,
                'vin': '8AFAR23N7SJ445566',
                'color': 'Naranja Terracota',
                'precio': Decimal('44800.00'),
                'kilometraje': 0,
                'combustible': 'DIESEL',
                'transmision': 'AUTOMATICA',
                'estado': 'VENDIDO',
                'descripcion': 'Pick-up bi-turbo diésel 4x4 con bloqueo diferencial trasero.',
            },
            {
                'marca': marcas['Volkswagen'],
                'modelo': 'Tiguan R-Line',
                'anio': 2024,
                'vin': '3VV4B7AX9RM556677',
                'color': 'Negro Profundo',
                'precio': Decimal('35900.00'),
                'kilometraje': 15200,
                'combustible': 'GASOLINA',
                'transmision': 'AUTOMATICA',
                'estado': 'DISPONIBLE',
                'descripcion': 'Digital Cockpit Pro, llantas 19" y asistencia de estacionamiento.',
            },
            {
                'marca': marcas['Hyundai'],
                'modelo': 'Tucson Hybrid Design',
                'anio': 2025,
                'vin': 'KMHJB81D5SU667788',
                'color': 'Verde Amazónico',
                'precio': Decimal('34700.00'),
                'kilometraje': 0,
                'combustible': 'HIBRIDO',
                'transmision': 'AUTOMATICA',
                'estado': 'VENDIDO',
                'descripcion': 'SUV híbrido autorrecargable con doble pantalla panorámica.',
            },
        ]
        vehiculos = [Vehiculo.objects.create(**data) for data in vehiculos_data]

        # 4. Poblar Clientes y asignar relación ManyToMany (vehículos de interés)
        clientes_data = [
            {
                'rut_dni': '17.452.890-3',
                'nombre_completo': 'Camila Andrea Soto Morales',
                'email': 'camila.soto@correo.cl',
                'telefono': '+56 9 8412 3301',
                'direccion': 'Av. Apoquindo 4520, Las Condes, Santiago',
            },
            {
                'rut_dni': '15.908.321-K',
                'nombre_completo': 'Rodrigo Ignacio Fuentes Vega',
                'email': 'rodrigo.fuentes@empresa.cl',
                'telefono': '+56 9 7123 9980',
                'direccion': 'Los Leones 1280, Providencia, Santiago',
            },
            {
                'rut_dni': '19.234.567-8',
                'nombre_completo': 'Valentina Paz Rojas Díaz',
                'email': 'valentina.rojas@mail.com',
                'telefono': '+56 9 6540 1122',
                'direccion': 'Av. Alemania 890, Temuco',
            },
            {
                'rut_dni': '14.112.445-1',
                'nombre_completo': 'Matías Esteban Herrera Silva',
                'email': 'matias.herrera@constructora.cl',
                'telefono': '+56 9 9300 7741',
                'direccion': 'San Martín 455, Viña del Mar',
            },
        ]
        clientes = [Cliente.objects.create(**data) for data in clientes_data]

        # Asignamos intereses N:M consistentes
        clientes[0].vehiculos_interes.add(vehiculos[0], vehiculos[2])
        clientes[1].vehiculos_interes.add(vehiculos[4], vehiculos[6])
        clientes[2].vehiculos_interes.add(vehiculos[3])
        clientes[3].vehiculos_interes.add(vehiculos[5])

        # 5. Poblar Ventas consistentes con el estado de los vehículos
        ventas_data = [
            {
                'vehiculo': vehiculos[1],  # Corolla Cross (VENDIDO)
                'cliente': clientes[0],
                'precio_final': Decimal('26900.00'),
                'metodo_pago': 'FINANCIAMIENTO',
                'estado_venta': 'COMPLETADA',
                'fecha_venta': date(2026, 10, 14),
                'observaciones': 'Entrega inmediata con bono de financiamiento incluido.',
            },
            {
                'vehiculo': vehiculos[5],  # Ford Ranger Wildtrak (VENDIDO)
                'cliente': clientes[3],
                'precio_final': Decimal('44000.00'),
                'metodo_pago': 'LEASING',
                'estado_venta': 'COMPLETADA',
                'fecha_venta': date(2026, 11, 2),
                'observaciones': 'Facturada a empresa constructora con equipamiento off-road.',
            },
            {
                'vehiculo': vehiculos[7],  # Hyundai Tucson Hybrid (VENDIDO)
                'cliente': clientes[1],
                'precio_final': Decimal('34200.00'),
                'metodo_pago': 'TRANSFERENCIA',
                'estado_venta': 'COMPLETADA',
                'fecha_venta': date(2026, 11, 18),
                'observaciones': 'Pago al contado vía transferencia bancaria verificada.',
            },
            {
                'vehiculo': vehiculos[3],  # Mazda3 Sport GT (RESERVADO)
                'cliente': clientes[2],
                'precio_final': Decimal('26200.00'),
                'metodo_pago': 'FINANCIAMIENTO',
                'estado_venta': 'PENDIENTE',
                'fecha_venta': date(2026, 11, 28),
                'observaciones': 'Reserva confirmada; pendiente firma de pagaré automotriz.',
            },
        ]
        for data in ventas_data:
            Venta.objects.create(**data)

        self.stdout.write(
            self.style.SUCCESS(
                f'Datos sembrados exitosamente: {Marca.objects.count()} marcas, '
                f'{Vehiculo.objects.count()} vehículos, {Cliente.objects.count()} clientes '
                f'y {Venta.objects.count()} ventas.'
            )
        )
