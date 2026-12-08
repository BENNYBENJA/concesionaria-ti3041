import React, { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import AlertBanner from './AlertBanner';

/**
 * Formulario modal para registrar o editar una Venta relacionando Vehículo y Cliente.
 */
export default function VentaFormModal({
  isOpen,
  initialData,
  vehiculos,
  clientes,
  loading,
  errorMessage,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState({
    vehiculo: '',
    cliente: '',
    precio_final: '',
    metodo_pago: 'FINANCIAMIENTO',
    estado_venta: 'COMPLETADA',
    fecha_venta: new Date().toISOString().slice(0, 10),
    observaciones: '',
  });

  useEffect(() => {
    if (initialData) {
      setForm({
        vehiculo: initialData.vehiculo || '',
        cliente: initialData.cliente || '',
        precio_final: initialData.precio_final || '',
        metodo_pago: initialData.metodo_pago || 'FINANCIAMIENTO',
        estado_venta: initialData.estado_venta || 'COMPLETADA',
        fecha_venta: initialData.fecha_venta || new Date().toISOString().slice(0, 10),
        observaciones: initialData.observaciones || '',
      });
    } else {
      const primerDisponible = vehiculos.find((v) => v.estado !== 'VENDIDO') || vehiculos[0];
      setForm({
        vehiculo: primerDisponible?.id || '',
        cliente: clientes[0]?.id || '',
        precio_final: primerDisponible?.precio || '',
        metodo_pago: 'FINANCIAMIENTO',
        estado_venta: 'COMPLETADA',
        fecha_venta: new Date().toISOString().slice(0, 10),
        observaciones: '',
      });
    }
  }, [initialData, isOpen, vehiculos, clientes]);

  if (!isOpen) return null;

  const handleVehiculoChange = (vehiculoId) => {
    const selected = vehiculos.find((v) => String(v.id) === String(vehiculoId));
    setForm((prev) => ({
      ...prev,
      vehiculo: vehiculoId,
      precio_final: !initialData && selected ? selected.precio : prev.precio_final,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      vehiculo: Number(form.vehiculo),
      cliente: Number(form.cliente),
      precio_final: Number(form.precio_final),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl border border-slate-100">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">
            {initialData ? `Editar Venta #${initialData.id}` : 'Registrar Nueva Venta'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <AlertBanner alert={errorMessage ? { type: 'error', message: errorMessage } : null} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Vehículo *</label>
            <select
              required
              value={form.vehiculo}
              onChange={(e) => handleVehiculoChange(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="">Selecciona un vehículo</option>
              {vehiculos.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.marca_nombre} {v.modelo} ({v.anio}) — {v.estado}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Cliente *</label>
            <select
              required
              value={form.cliente}
              onChange={(e) => setForm({ ...form, cliente: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="">Selecciona un cliente</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre_completo} ({c.rut_dni})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Precio final (USD) *
              </label>
              <input
                type="number"
                required
                min="1"
                step="0.01"
                value={form.precio_final}
                onChange={(e) => setForm({ ...form, precio_final: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Fecha de venta *
              </label>
              <input
                type="date"
                required
                value={form.fecha_venta}
                onChange={(e) => setForm({ ...form, fecha_venta: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Método de pago
              </label>
              <select
                value={form.metodo_pago}
                onChange={(e) => setForm({ ...form, metodo_pago: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="CONTADO">Contado</option>
                <option value="FINANCIAMIENTO">Financiamiento</option>
                <option value="LEASING">Leasing</option>
                <option value="TRANSFERENCIA">Transferencia bancaria</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Estado de la venta
              </label>
              <select
                value={form.estado_venta}
                onChange={(e) => setForm({ ...form, estado_venta: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="COMPLETADA">Completada</option>
                <option value="PENDIENTE">Pendiente</option>
                <option value="ANULADA">Anulada</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Observaciones</label>
            <textarea
              rows="2"
              value={form.observaciones}
              onChange={(e) => setForm({ ...form, observaciones: e.target.value })}
              placeholder="Notas de entrega, bonos o condiciones..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {initialData ? 'Guardar Cambios' : 'Confirmar Venta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
