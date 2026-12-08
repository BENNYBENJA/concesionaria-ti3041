import React, { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import AlertBanner from './AlertBanner';

/**
 * Formulario modal para creación y edición de Vehículos vinculados a una Marca.
 */
export default function VehiculoFormModal({
  isOpen,
  initialData,
  marcas,
  loading,
  errorMessage,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState({
    marca: '',
    modelo: '',
    anio: new Date().getFullYear(),
    vin: '',
    color: '',
    precio: '',
    kilometraje: 0,
    combustible: 'GASOLINA',
    transmision: 'AUTOMATICA',
    estado: 'DISPONIBLE',
    descripcion: '',
  });

  useEffect(() => {
    if (initialData) {
      setForm({
        marca: initialData.marca || '',
        modelo: initialData.modelo || '',
        anio: initialData.anio || 2025,
        vin: initialData.vin || '',
        color: initialData.color || '',
        precio: initialData.precio || '',
        kilometraje: initialData.kilometraje ?? 0,
        combustible: initialData.combustible || 'GASOLINA',
        transmision: initialData.transmision || 'AUTOMATICA',
        estado: initialData.estado || 'DISPONIBLE',
        descripcion: initialData.descripcion || '',
      });
    } else {
      setForm({
        marca: marcas[0]?.id || '',
        modelo: '',
        anio: 2025,
        vin: '',
        color: '',
        precio: '',
        kilometraje: 0,
        combustible: 'GASOLINA',
        transmision: 'AUTOMATICA',
        estado: 'DISPONIBLE',
        descripcion: '',
      });
    }
  }, [initialData, isOpen, marcas]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      marca: Number(form.marca),
      anio: Number(form.anio),
      kilometraje: Number(form.kilometraje),
      precio: Number(form.precio),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl border border-slate-100">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">
            {initialData ? 'Editar Vehículo' : 'Registrar Nuevo Vehículo'}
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

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Marca *</label>
            <select
              required
              value={form.marca}
              onChange={(e) => setForm({ ...form, marca: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="">Selecciona una marca</option>
              {marcas.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre} ({m.pais_origen})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Modelo *</label>
            <input
              type="text"
              required
              value={form.modelo}
              onChange={(e) => setForm({ ...form, modelo: e.target.value })}
              placeholder="Ej: Forester Sport"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Año *</label>
            <input
              type="number"
              required
              min="1950"
              max="2030"
              value={form.anio}
              onChange={(e) => setForm({ ...form, anio: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              VIN / Número de Chasis *
            </label>
            <input
              type="text"
              required
              maxLength="17"
              value={form.vin}
              onChange={(e) => setForm({ ...form, vin: e.target.value.toUpperCase() })}
              placeholder="Ej: JF2SKAJC5SH123456"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm uppercase focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Color *</label>
            <input
              type="text"
              required
              value={form.color}
              onChange={(e) => setForm({ ...form, color: e.target.value })}
              placeholder="Ej: Azul Zafiro"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Precio (USD) *
            </label>
            <input
              type="number"
              required
              min="1"
              step="0.01"
              value={form.precio}
              onChange={(e) => setForm({ ...form, precio: e.target.value })}
              placeholder="32900"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Kilometraje (km)
            </label>
            <input
              type="number"
              min="0"
              value={form.kilometraje}
              onChange={(e) => setForm({ ...form, kilometraje: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Combustible</label>
            <select
              value={form.combustible}
              onChange={(e) => setForm({ ...form, combustible: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="GASOLINA">Gasolina</option>
              <option value="DIESEL">Diésel</option>
              <option value="HIBRIDO">Híbrido</option>
              <option value="ELECTRICO">Eléctrico</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Transmisión</label>
            <select
              value={form.transmision}
              onChange={(e) => setForm({ ...form, transmision: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="AUTOMATICA">Automática</option>
              <option value="MANUAL">Manual</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Estado</label>
            <select
              value={form.estado}
              onChange={(e) => setForm({ ...form, estado: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            >
              <option value="DISPONIBLE">Disponible</option>
              <option value="RESERVADO">Reservado</option>
              <option value="VENDIDO">Vendido</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Descripción / Equipamiento
            </label>
            <textarea
              rows="3"
              value={form.descripcion}
              onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
              placeholder="Detalles técnicos, garantías o accesorios..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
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
              {initialData ? 'Guardar Cambios' : 'Crear Vehículo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
