import React from 'react';
import {
  BadgeDollarSign,
  Building2,
  CarFront,
  CheckCircle,
  Clock,
  Users,
} from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

/**
 * Tablero resumen con indicadores clave (KPIs) calculados en tiempo real
 * a partir de los modelos relacionados de la API REST.
 */
export default function Dashboard({
  marcas,
  vehiculos,
  clientes,
  ventas,
  onNavigate,
}) {
  const disponibles = vehiculos.filter((v) => v.estado === 'DISPONIBLE').length;
  const reservados = vehiculos.filter((v) => v.estado === 'RESERVADO').length;
  const ventasCompletadas = ventas.filter((v) => v.estado_venta === 'COMPLETADA');
  const ingresosTotales = ventasCompletadas.reduce(
    (acc, item) => acc + Number(item.precio_final || 0),
    0
  );

  const cards = [
    {
      title: 'Vehículos en Inventario',
      value: vehiculos.length,
      subtitle: `${disponibles} disponibles · ${reservados} reservados`,
      icon: CarFront,
      color: 'bg-blue-50 text-blue-600',
      tab: 'vehiculos',
    },
    {
      title: 'Marcas Registradas',
      value: marcas.length,
      subtitle: `${marcas.filter((m) => m.activa).length} marcas activas`,
      icon: Building2,
      color: 'bg-indigo-50 text-indigo-600',
      tab: 'marcas',
    },
    {
      title: 'Clientes Activos',
      value: clientes.length,
      subtitle: 'Base de compradores registrados',
      icon: Users,
      color: 'bg-amber-50 text-amber-600',
      tab: 'clientes',
    },
    {
      title: 'Ingresos por Ventas',
      value: formatCurrency(ingresosTotales),
      subtitle: `${ventasCompletadas.length} operaciones completadas`,
      icon: BadgeDollarSign,
      color: 'bg-emerald-50 text-emerald-600',
      tab: 'ventas',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Panel de Control General</h2>
        <p className="text-sm text-slate-500">
          Resumen en vivo del inventario automotriz, cartera de clientes y ventas cerradas.
        </p>
      </div>

      {/* Tarjetas KPI */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.title}
              type="button"
              onClick={() => onNavigate(card.tab)}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-blue-300 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {card.title}
                </span>
                <div className={`rounded-xl p-2.5 ${card.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900">{card.value}</p>
              <p className="mt-1 text-xs text-slate-500">{card.subtitle}</p>
            </button>
          );
        })}
      </div>

      {/* Vista rápida de últimas ventas e inventario disponible */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">Últimas Ventas Registradas</h3>
            <button
              type="button"
              onClick={() => onNavigate('ventas')}
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              Ver todas →
            </button>
          </div>
          {ventas.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">No hay ventas registradas aún.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {ventas.slice(0, 4).map((venta) => (
                <div key={venta.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium text-slate-900">
                      {venta.vehiculo_detalle?.marca_nombre} {venta.vehiculo_detalle?.modelo}
                    </p>
                    <p className="text-xs text-slate-500">
                      Cliente: {venta.cliente_detalle?.nombre_completo} · {venta.fecha_venta}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-900">
                      {formatCurrency(venta.precio_final)}
                    </p>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                        venta.estado_venta === 'COMPLETADA'
                          ? 'text-emerald-600'
                          : venta.estado_venta === 'PENDIENTE'
                          ? 'text-amber-600'
                          : 'text-red-600'
                      }`}
                    >
                      {venta.estado_venta === 'COMPLETADA' ? (
                        <CheckCircle className="h-3 w-3" />
                      ) : (
                        <Clock className="h-3 w-3" />
                      )}
                      {venta.estado_venta}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">Vehículos Disponibles Destacados</h3>
            <button
              type="button"
              onClick={() => onNavigate('vehiculos')}
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              Gestionar flota →
            </button>
          </div>
          {disponibles === 0 ? (
            <p className="text-sm text-slate-500 py-4">No hay vehículos disponibles ahora.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {vehiculos
                .filter((v) => v.estado === 'DISPONIBLE')
                .slice(0, 4)
                .map((auto) => (
                  <div key={auto.id} className="flex items-center justify-between py-3 text-sm">
                    <div>
                      <p className="font-medium text-slate-900">
                        {auto.marca_nombre} {auto.modelo} ({auto.anio})
                      </p>
                      <p className="text-xs text-slate-500">
                        {auto.color} · {auto.combustible} · {auto.transmision}
                      </p>
                    </div>
                    <span className="font-semibold text-blue-700">
                      {formatCurrency(auto.precio)}
                    </span>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
