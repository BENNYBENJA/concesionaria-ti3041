import React, { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import AlertBanner from './AlertBanner';

/**
 * Formulario modal para creación y edición de Marcas automotrices.
 */
export default function MarcaFormModal({
  isOpen,
  initialData,
  loading,
  errorMessage,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState({
    nombre: '',
    pais_origen: '',
    sitio_web: '',
    activa: true,
  });

  useEffect(() => {
    if (initialData) {
      setForm({
        nombre: initialData.nombre || '',
        pais_origen: initialData.pais_origen || '',
        sitio_web: initialData.sitio_web || '',
        activa: Boolean(initialData.activa),
      });
    } else {
      setForm({
        nombre: '',
        pais_origen: '',
        sitio_web: '',
        activa: true,
      });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-100">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">
            {initialData ? 'Editar Marca' : 'Registrar Nueva Marca'}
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
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Nombre de la marca *
            </label>
            <input
              type="text"
              required
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="Ej: Subaru"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              País de origen *
            </label>
            <input
              type="text"
              required
              value={form.pais_origen}
              onChange={(e) => setForm({ ...form, pais_origen: e.target.value })}
              placeholder="Ej: Japón"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Sitio web oficial
            </label>
            <input
              type="url"
              value={form.sitio_web}
              onChange={(e) => setForm({ ...form, sitio_web: e.target.value })}
              placeholder="https://www.ejemplo.com"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.activa}
              onChange={(e) => setForm({ ...form, activa: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            Marca activa en catálogo comercial
          </label>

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
              {initialData ? 'Guardar Cambios' : 'Crear Marca'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
