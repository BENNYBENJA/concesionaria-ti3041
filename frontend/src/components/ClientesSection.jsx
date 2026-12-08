import React, { useState } from 'react';
import { Mail, Pencil, Phone, Plus, Trash2 } from 'lucide-react';
import { clientesService } from '../services/api';
import { extractApiError } from '../utils/formatters';
import ClienteFormModal from './ClienteFormModal';
import ConfirmDeleteModal from './ConfirmDeleteModal';

/**
 * Módulo CRUD de Clientes.
 * Muestra datos de contacto y la relación ManyToMany con vehículos de interés.
 */
export default function ClientesSection({ clientes, vehiculos, onRefresh, onNotify }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCliente, setEditingCliente] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [formError, setFormError] = useState('');

  const handleOpenCreate = () => {
    setEditingCliente(null);
    setFormError('');
    setModalOpen(true);
  };

  const handleOpenEdit = (cliente) => {
    setEditingCliente(cliente);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (payload) => {
    setSaving(true);
    setFormError('');
    try {
      if (editingCliente) {
        await clientesService.update(editingCliente.id, payload);
        onNotify('success', `Cliente "${payload.nombre_completo}" actualizado.`);
      } else {
        await clientesService.create(payload);
        onNotify('success', `Cliente "${payload.nombre_completo}" registrado.`);
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setFormError(extractApiError(err, 'No se pudo guardar el cliente.'));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await clientesService.remove(deleteTarget.id);
      onNotify('success', `Cliente "${deleteTarget.nombre_completo}" eliminado.`);
      setDeleteTarget(null);
      await onRefresh();
    } catch (err) {
      onNotify('error', extractApiError(err, 'No se pudo eliminar el cliente.'));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Cartera de Clientes</h2>
          <p className="text-sm text-slate-500">
            Compradores y prospectos con sus vehículos de interés asociados ({clientes.length}).
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition"
        >
          <Plus className="h-4 w-4" />
          Nuevo Cliente
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Cliente / RUT-DNI</th>
                <th className="px-5 py-3.5">Contacto</th>
                <th className="px-5 py-3.5">Dirección</th>
                <th className="px-5 py-3.5">Vehículos de interés (N:M)</th>
                <th className="px-5 py-3.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {clientes.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-5 py-10 text-center text-slate-500">
                    No hay clientes registrados todavía.
                  </td>
                </tr>
              ) : (
                clientes.map((cliente) => (
                  <tr key={cliente.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{cliente.nombre_completo}</p>
                      <p className="font-mono text-xs text-slate-500">{cliente.rut_dni}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 space-y-1">
                      <p className="flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5 text-slate-400" />
                        {cliente.email}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        {cliente.telefono}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {cliente.direccion || <span className="text-slate-400">—</span>}
                    </td>
                    <td className="px-5 py-3.5">
                      {cliente.vehiculos_interes_detalle?.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {cliente.vehiculos_interes_detalle.map((v) => (
                            <span
                              key={v.id}
                              className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700"
                            >
                              {v.marca_nombre} {v.modelo}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">Sin preferencias</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(cliente)}
                          className="rounded-lg p-2 text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition"
                          title="Editar cliente"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(cliente)}
                          className="rounded-lg p-2 text-slate-600 hover:bg-red-50 hover:text-red-600 transition"
                          title="Eliminar cliente"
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

      <ClienteFormModal
        isOpen={modalOpen}
        initialData={editingCliente}
        vehiculos={vehiculos}
        loading={saving}
        errorMessage={formError}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        title="Eliminar Cliente"
        description={
          deleteTarget
            ? `¿Deseas eliminar a "${deleteTarget.nombre_completo}"? Si posee ventas asociadas, el sistema protegerá el historial.`
            : ''
        }
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
