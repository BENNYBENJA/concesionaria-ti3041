/**
 * Funciones auxiliares para formateo de datos y extracción de errores HTTP DRF.
 */

/** Formatea montos monetarios en dólares estadounidenses (USD). */
export function formatCurrency(value) {
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return '$0';
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(numeric);
}

/** Formatea números enteros con separador de miles (ej. kilometraje). */
export function formatNumber(value) {
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return '0';
  return new Intl.NumberFormat('es-CL').format(numeric);
}

/**
 * Extrae un mensaje legible desde respuestas de error HTTP de Django REST Framework
 * (soporta errores 400 por campo, 401 credenciales inválidas, 404 y 500).
 */
export function extractApiError(error, fallback = 'Ocurrió un error al procesar la solicitud.') {
  if (!error) return fallback;

  if (!error.response) {
    return 'No se pudo conectar con el servidor API. Verifica que el backend esté activo.';
  }

  const { status, data } = error.response;

  if (status === 401) {
    return data?.detail || 'Credenciales inválidas o sesión expirada (401).';
  }
  if (status === 404) {
    return 'El recurso solicitado no existe o fue eliminado (404).';
  }
  if (status >= 500) {
    return data?.detail || 'Error interno en el servidor (500).';
  }

  if (typeof data === 'string') return data;
  if (data?.detail) return data.detail;

  // Concatena mensajes de validación por campo devueltos por DRF en errores 400
  if (data && typeof data === 'object') {
    const messages = Object.entries(data).map(([field, msg]) => {
      const text = Array.isArray(msg) ? msg.join(', ') : String(msg);
      return field === 'non_field_errors' ? text : `${field}: ${text}`;
    });
    if (messages.length > 0) return messages.join(' | ');
  }

  return fallback;
}
