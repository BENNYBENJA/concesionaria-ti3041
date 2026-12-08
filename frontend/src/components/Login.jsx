import React, { useState } from 'react';
import { CarFront, Loader2, Lock, User } from 'lucide-react';
import { API_BASE_URL, loginApi } from '../services/api';
import { getCurrentUserFromStorage, saveTokens } from '../utils/auth';
import { extractApiError } from '../utils/formatters';
import AlertBanner from './AlertBanner';

/**
 * Vista de inicio de sesión JWT.
 *
 * Envía credenciales a POST /api/token/, almacena access y refresh en
 * localStorage y notifica al componente raíz App la autenticación exitosa.
 */
export default function Login({ onLoginSuccess, initialAlert = null }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorAlert, setErrorAlert] = useState(initialAlert);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorAlert(null);

    if (!username.trim() || !password) {
      setErrorAlert({
        type: 'error',
        message: 'Debes ingresar tu usuario y contraseña.',
      });
      return;
    }

    setLoading(true);
    try {
      const data = await loginApi(username.trim(), password);
      saveTokens(data.access, data.refresh);
      const user = getCurrentUserFromStorage() || data.user;
      onLoginSuccess(user);
    } catch (err) {
      setErrorAlert({
        type: 'error',
        message: extractApiError(err, 'No se pudo iniciar sesión.'),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl border border-slate-200/80">
        {/* Encabezado */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/30">
            <CarFront className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">AutoGestión Pro</h1>
          <p className="mt-1 text-sm text-slate-500">
            Acceso corporativo a la Concesionaria de Autos
          </p>
        </div>

        <AlertBanner alert={errorAlert} onClose={() => setErrorAlert(null)} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Usuario
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Ej: admin"
                autoComplete="username"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Contraseña
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                autoComplete="current-password"
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? 'Validando credenciales...' : 'Iniciar Sesión'}
          </button>
        </form>

        <div className="mt-6 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600 border border-slate-200/80">
          <p className="font-semibold text-slate-700">Credenciales iniciales (seed_data):</p>
          <p className="mt-1">
            Usuario: <code className="rounded bg-slate-200 px-1.5 py-0.5 font-mono">admin</code> · Clave:{' '}
            <code className="rounded bg-slate-200 px-1.5 py-0.5 font-mono">Inacap2026!</code>
          </p>
          <p className="mt-1.5 text-[11px] text-slate-400 truncate">
            API conectada: {API_BASE_URL}
          </p>
        </div>
      </div>
    </div>
  );
}
