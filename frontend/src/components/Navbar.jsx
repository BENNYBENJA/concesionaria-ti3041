import React from 'react';
import {
  BadgeDollarSign,
  Building2,
  CarFront,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Users,
} from 'lucide-react';

/**
 * Barra de navegación superior de la SPA.
 *
 * Muestra el menú de módulos CRUD, el usuario autenticado extraído del JWT
 * y el botón de cierre de sesión (Logout).
 */
export default function Navbar({ activeTab, onChangeTab, user, onLogout }) {
  const navItems = [
    { id: 'dashboard', label: 'Resumen', icon: LayoutDashboard },
    { id: 'vehiculos', label: 'Vehículos', icon: CarFront },
    { id: 'marcas', label: 'Marcas', icon: Building2 },
    { id: 'clientes', label: 'Clientes', icon: Users },
    { id: 'ventas', label: 'Ventas', icon: BadgeDollarSign },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Identidad de la concesionaria */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <CarFront className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-slate-900">
              AutoGestión Pro
            </h1>
            <p className="text-xs text-slate-500">Sistema Integral de Concesionaria</p>
          </div>
        </div>

        {/* Navegación entre módulos */}
        <nav className="flex flex-wrap items-center gap-1.5" aria-label="Navegación principal">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Información del usuario JWT y botón Logout */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex flex-col items-end">
            <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
              <span>{user?.username || 'admin'}</span>
              {user?.isStaff && (
                <span
                  title="Usuario Staff / Administrador"
                  className="inline-flex items-center gap-0.5 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700"
                >
                  <ShieldCheck className="h-3 w-3" />
                  Staff
                </span>
              )}
            </div>
            {user?.email && <span className="text-xs text-slate-500">{user.email}</span>}
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-red-50 hover:border-red-200 hover:text-red-700 transition"
          >
            <LogOut className="h-4 w-4" />
            <span>Salir</span>
          </button>
        </div>
      </div>
    </header>
  );
}
