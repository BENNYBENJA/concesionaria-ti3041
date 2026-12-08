import React, { useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { vehiculosService } from '../services/api';
import { extractApiError, formatCurrency, formatNumber } from '../utils/formatters';
import ConfirmDeleteModal from './ConfirmDeleteModal';
import VehiculoFormModal from './VehiculoFormModal';

/**
 * Módulo CRUD de Vehículos.
 * Permite buscar por modelo/VIN/marca, filtrar por estado comercial,
 * crear, editar y eliminar unidades del inventario.
 */
export default function VehiculosSection({ vehiculos, marcas, onRefresh, onNotify }) {
  const [search, setSearch] = useState('');
  const [estadoFilter, setEstadoFilter] = useState('TODOS');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVehiculo, setEditingVehiculo] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [formError, setFormError] = useState('');

  const filtered = vehiculos.filter((item) => {
    const matchesEstado = estadoFilter === 'TODOS' || item.estado === estadoFilter;
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      item.modelo?.toLowerCase().includes(query) ||
      item.marca_nombre?.toLowerCase().includes(query) ||
      item.vin?.toLowerCase().includes(query) ||
      item.color?.toLowerCase().includes(query);
    return matchesEstado && matchesSearch;
  });

  const handleOpenCreate = () => {
    setEditingVehiculo(null);
    setFormError('');
    setModalOpen(true);
  };

  const handleOpenEdit = (vehiculo) => {
    setEditingVehiculo(vehiculo);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (payload) => {
    setSaving(true);
    setFormError('');
    try {
      if (editingVehiculo) {
        await vehiculosService.update(editingVehiculo.id, payload);
        onNotify('success', `Vehículo "${payload.modelo}" actualizado correctamente.`);
      } else {
        await vehiculosService.create(payload);
        onNotify('success', `Vehículo "${payload.modelo}" agregado al inventario.`);
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setFormError(extractApiError(err, 'No se pudo guardar el vehículo.'));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await vehiculosService.remove(deleteTarget.id);
      onNotify(
        'success',
        `Vehículo ${deleteTarget.marca_nombre} ${deleteTarget.modelo} eliminado.`
      );
      setDeleteTarget(null);
      await onRefresh();
    } catch (err) {
      onNotify('error', extractApiError(err, 'No se pudo eliminar el vehículo.'));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const badgeClass = (estado) => {
    if (estado === 'DISPONIBLE') return 'bg-emerald-100 text-emerald-700';
    if (estado === 'RESERVADO') return 'bg-amber-100 text-amber-700';
    return 'bg-slate-200 text-slate-700';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Inventario de Vehículos</h2>
          <p className="text-sm text-slate-500">
            Administra unidades con su marca relacionada, VIN, especificaciones y estado.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition"
        >
          <Plus className="h-4 w-4" />
          Nuevo Vehículo
        </button>
      </div>

      {/* Filtros en vivo */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por marca, modelo, VIN o color..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
        <select
          value={estadoFilter}
          onChange={(e) => setEstadoFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="TODOS">Todos los estados</option>
          <option value="DISPONIBLE">Disponible</option>
          <option value="RESERVADO">Reservado</option>
          <option value="VENDIDO">Vendido</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Vehículo</th>
                <th className="px-5 py-3.5">VIN / Chasis</th>
                <th className="px-5 py-3.5">Especificaciones</th>
                <th className="px-5 py-3.5">Precio</th>
                <th className="px-5 py-3.5">Estado</th>
                <th className="px-5 py-3.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-slate-500">
                    No se encontraron vehículos con los filtros actuales.
                  </td>
                </tr>
              ) : (
                filtered.map((auto) => (
                  <tr key={auto.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">
                        {auto.marca_nombre} {auto.modelo}
                      </p>
                      <p className="text-xs text-slate-500">
                        Año {auto.anio} · {auto.color}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-600">{auto.vin}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      <p>
                        {auto.combustible} · {auto.transmision}
                      </p>
                      <p className="text-slate-400">{formatNumber(auto.kilometraje)} km</p>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {formatCurrency(auto.precio)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeClass(
                          auto.estado
                        )}`}
                      >
                        {auto.estado}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(auto)}
                          className="rounded-lg p-2 text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition"
                          title="Editar vehículo"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(auto)}
                          className="rounded-lg p-2 text-slate-600 hover:bg-red-50 hover:text-red-600 transition"
                          title="Eliminar vehículo"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <VehiculoFormModal
        isOpen={modalOpen}
        initialData={editingVehiculo}
        marcas={marcas}
        loading={saving}
        errorMessage={formError}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        title="Eliminar Vehículo"
        description={
          deleteTarget
            ? `¿Deseas eliminar "${deleteTarget.marca_nombre} ${deleteTarget.modelo}" (VIN: ${deleteTarget.vin})? Si tiene ventas registradas no podrá eliminarse.`
            : ''
        }
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
