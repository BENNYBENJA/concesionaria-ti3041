import React, { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import AlertBanner from './AlertBanner';

/**
 * Formulario modal para crear y editar Clientes, incluyendo selección múltiple
 * de vehículos de interés (relación N:M).
 */
export default function ClienteFormModal({
  isOpen,
  initialData,
  vehiculos,
  loading,
  errorMessage,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState({
    rut_dni: '',
    nombre_completo: '',
    email: '',
    telefono: '',
    direccion: '',
    vehiculos_interes: [],
  });

  useEffect(() => {
    if (initialData) {
      setForm({
        rut_dni: initialData.rut_dni || '',
        nombre_completo: initialData.nombre_completo || '',
        email: initialData.email || '',
        telefono: initialData.telefono || '',
        direccion: initialData.direccion || '',
        vehiculos_interes: initialData.vehiculos_interes || [],
      });
    } else {
      setForm({
        rut_dni: '',
        nombre_completo: '',
        email: '',
        telefono: '',
        direccion: '',
        vehiculos_interes: [],
      });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const toggleVehiculoInteres = (vehiculoId) => {
    setForm((prev) => {
      const exists = prev.vehiculos_interes.includes(vehiculoId);
      return {
        ...prev,
        vehiculos_interes: exists
          ? prev.vehiculos_interes.filter((id) => id !== vehiculoId)
          : [...prev.vehiculos_interes, vehiculoId],
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl border border-slate-100">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">
            {initialData ? 'Editar Cliente' : 'Registrar Nuevo Cliente'}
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                RUT / DNI *
              </label>
              <input
                type="text"
                required
                value={form.rut_dni}
                onChange={(e) => setForm({ ...form, rut_dni: e.target.value })}
                placeholder="18.234.567-9"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Nombre completo *
              </label>
              <input
                type="text"
                required
                value={form.nombre_completo}
                onChange={(e) => setForm({ ...form, nombre_completo: e.target.value })}
                placeholder="Ej: Sofía Muñoz Pérez"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Correo electrónico *
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="cliente@correo.cl"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Teléfono *
              </label>
              <input
                type="text"
                required
                value={form.telefono}
                onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                placeholder="+56 9 8765 4321"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Dirección</label>
            <input
              type="text"
              value={form.direccion}
              onChange={(e) => setForm({ ...form, direccion: e.target.value })}
              placeholder="Av. Providencia 1234, Santiago"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Vehículos de interés (Relación N:M)
            </label>
            <div className="max-h-40 overflow-y-auto rounded-xl border border-slate-200 p-3 space-y-2 bg-slate-50/70">
              {vehiculos.length === 0 ? (
                <p className="text-xs text-slate-400">No hay vehículos disponibles.</p>
              ) : (
                vehiculos.map((v) => (
                  <label
                    key={v.id}
                    className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={form.vehiculos_interes.includes(v.id)}
                      onChange={() => toggleVehiculoInteres(v.id)}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span>
                      {v.marca_nombre} {v.modelo} ({v.anio}) —{' '}
                      <span className="text-xs text-slate-500">{v.estado}</span>
                    </span>
                  </label>
                ))
              )}
            </div>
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
              {initialData ? 'Guardar Cambios' : 'Crear Cliente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
