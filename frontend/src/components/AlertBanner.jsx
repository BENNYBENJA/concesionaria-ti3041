import React from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

/**
 * Alerta visual para retroalimentación de operaciones CRUD (éxito o error HTTP).
 */
export default function AlertBanner({ alert, onClose }) {
  if (!alert || !alert.message) return null;

  const isError = alert.type === 'error';

  return (
    <div
      role="alert"
      className={`mb-5 flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-sm ${
        isError
          ? 'border-red-200 bg-red-50 text-red-800'
          : 'border-emerald-200 bg-emerald-50 text-emerald-800'
      }`}
    >
      <div className="flex items-start gap-2.5">
        {isError ? (
          <AlertCircle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
        ) : (
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
        )}
        <span className="font-medium leading-relaxed">{alert.message}</span>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-current/70 hover:bg-black/5 hover:text-current transition"
          aria-label="Cerrar alerta"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
