import React from 'react';
import { Loader2 } from 'lucide-react';

/**
 * Indicador visual de carga reutilizable para peticiones asíncronas a la API.
 */
export default function Spinner({ message = 'Cargando datos...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-slate-500">
      <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-3" />
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}
