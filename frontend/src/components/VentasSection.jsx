import React, { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { ventasService } from '../services/api';
import { extractApiError, formatCurrency } from '../utils/formatters';
import ConfirmDeleteModal from './ConfirmDeleteModal';
import VentaFormModal from './VentaFormModal';

/**
 * Módulo CRUD de Ventas.
 * Vincula Vehículo y Cliente en operaciones comerciales con actualización
 * automática del estado en inventario.
 */
export default function VentasSection({ ventas, vehiculos, clientes, onRefresh, onNotify }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVenta, setEditingVenta] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [formError, setFormError] = useState('');

  const handleOpenCreate = () => {
    setEditingVenta(null);
    setFormError('');
    setModalOpen(true);
  };

  const handleOpenEdit = (venta) => {
    setEditingVenta(venta);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (payload) => {
    setSaving(true);
    setFormError('');
    try {
      if (editingVenta) {
        await ventasService.update(editingVenta.id, payload);
        onNotify('success', `Venta #${editingVenta.id} actualizada correctamente.`);
      } else {
        await ventasService.create(payload);
        onNotify('success', 'Venta registrada correctamente. Inventario actualizado.');
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setFormError(extractApiError(err, 'No se pudo registrar la venta.'));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await ventasService.remove(deleteTarget.id);
      onNotify(
        'success',
        `Venta #${deleteTarget.id} eliminada. El vehículo volvió a estar disponible.`
      );
      setDeleteTarget(null);
      await onRefresh();
    } catch (err) {
      onNotify('error', extractApiError(err, 'No se pudo eliminar la venta.'));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const badgeClass = (estado) => {
    if (estado === 'COMPLETADA') return 'bg-emerald-100 text-emerald-700';
    if (estado === 'PENDIENTE') return 'bg-amber-100 text-amber-700';
    return 'bg-red-100 text-red-700';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Registro de Ventas</h2>
          <p className="text-sm text-slate-500">
            Operaciones comerciales entre clientes y vehículos del catálogo ({ventas.length}).
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition"
        >
          <Plus className="h-4 w-4" />
          Registrar Venta
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Vehículo</th>
                <th className="px-5 py-3.5">Cliente Comprador</th>
                <th className="px-5 py-3.5">Fecha</th>
                <th className="px-5 py-3.5">Método Pago</th>
                <th className="px-5 py-3.5">Precio Final</th>
                <th className="px-5 py-3.5">Estado</th>
                <th className="px-5 py-3.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ventas.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-5 py-10 text-center text-slate-500">
                    No existen ventas registradas todavía.
                  </td>
                </tr>
              ) : (
                ventas.map((venta) => (
                  <tr key={venta.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">
                        {venta.vehiculo_detalle?.marca_nombre} {venta.vehiculo_detalle?.modelo}
                      </p>
                      <p className="font-mono text-xs text-slate-400">
                        VIN: {venta.vehiculo_detalle?.vin}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-900">
                        {venta.cliente_detalle?.nombre_completo}
                      </p>
                      <p className="text-xs text-slate-500">{venta.cliente_detalle?.rut_dni}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{venta.fecha_venta}</td>
                    <td className="px-5 py-3.5 text-xs font-medium text-slate-600">
                      {venta.metodo_pago}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {formatCurrency(venta.precio_final)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeClass(
                          venta.estado_venta
                        )}`}
                      >
                        {venta.estado_venta}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(venta)}
                          className="rounded-lg p-2 text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition"
                          title="Editar venta"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(venta)}
                          className="rounded-lg p-2 text-slate-600 hover:bg-red-50 hover:text-red-600 transition"
                          title="Eliminar venta"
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

      <VentaFormModal
        isOpen={modalOpen}
        initialData={editingVenta}
        vehiculos={vehiculos}
        clientes={clientes}
        loading={saving}
        errorMessage={formError}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        title="Eliminar Venta"
        description={
          deleteTarget
            ? `¿Confirmas eliminar la Venta #${deleteTarget.id} (${deleteTarget.vehiculo_detalle?.marca_nombre} ${deleteTarget.vehiculo_detalle?.modelo})?`
            : ''
        }
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
