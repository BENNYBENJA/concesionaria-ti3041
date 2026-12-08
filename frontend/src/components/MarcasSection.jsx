import React, { useState } from 'react';
import { Globe, Pencil, Plus, Trash2 } from 'lucide-react';
import { marcasService } from '../services/api';
import { extractApiError } from '../utils/formatters';
import ConfirmDeleteModal from './ConfirmDeleteModal';
import MarcaFormModal from './MarcaFormModal';

/**
 * Módulo CRUD de Marcas automotrices.
 * Muestra el listado con cantidad de vehículos asociados y gestiona alta/edición/borrado.
 */
export default function MarcasSection({ marcas, onRefresh, onNotify }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMarca, setEditingMarca] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [formError, setFormError] = useState('');

  const handleOpenCreate = () => {
    setEditingMarca(null);
    setFormError('');
    setModalOpen(true);
  };

  const handleOpenEdit = (marca) => {
    setEditingMarca(marca);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (payload) => {
    setSaving(true);
    setFormError('');
    try {
      if (editingMarca) {
        await marcasService.update(editingMarca.id, payload);
        onNotify('success', `Marca "${payload.nombre}" actualizada correctamente.`);
      } else {
        await marcasService.create(payload);
        onNotify('success', `Marca "${payload.nombre}" registrada correctamente.`);
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setFormError(extractApiError(err, 'No se pudo guardar la marca.'));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await marcasService.remove(deleteTarget.id);
      onNotify('success', `Marca "${deleteTarget.nombre}" eliminada correctamente.`);
      setDeleteTarget(null);
      await onRefresh();
    } catch (err) {
      onNotify('error', extractApiError(err, 'No se pudo eliminar la marca.'));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Gestión de Marcas</h2>
          <p className="text-sm text-slate-500">
            Fabricantes automotrices disponibles en el catálogo ({marcas.length} registradas).
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition"
        >
          <Plus className="h-4 w-4" />
          Nueva Marca
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Nombre</th>
                <th className="px-5 py-3.5">País de origen</th>
                <th className="px-5 py-3.5">Sitio web</th>
                <th className="px-5 py-3.5">Vehículos</th>
                <th className="px-5 py-3.5">Estado</th>
                <th className="px-5 py-3.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {marcas.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-slate-500">
                    No hay marcas registradas todavía.
                  </td>
                </tr>
              ) : (
                marcas.map((marca) => (
                  <tr key={marca.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-3.5 font-semibold text-slate-900">{marca.nombre}</td>
                    <td className="px-5 py-3.5 text-slate-600">{marca.pais_origen}</td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {marca.sitio_web ? (
                        <a
                          href={marca.sitio_web}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-blue-600 hover:underline"
                        >
                          <Globe className="h-3.5 w-3.5" />
                          Web oficial
                        </a>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        {marca.total_vehiculos ?? 0} unidades
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          marca.activa
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {marca.activa ? 'Activa' : 'Inactiva'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(marca)}
                          className="rounded-lg p-2 text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition"
                          title="Editar marca"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(marca)}
                          className="rounded-lg p-2 text-slate-600 hover:bg-red-50 hover:text-red-600 transition"
                          title="Eliminar marca"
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

      <MarcaFormModal
        isOpen={modalOpen}
        initialData={editingMarca}
        loading={saving}
        errorMessage={formError}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
      />

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        title="Eliminar Marca"
        description={
          deleteTarget
            ? `¿Deseas eliminar la marca "${deleteTarget.nombre}"? Si posee vehículos asociados, la integridad referencial bloqueará la operación.`
            : ''
        }
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
