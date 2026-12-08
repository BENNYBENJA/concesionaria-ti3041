import React, { useCallback, useEffect, useState } from 'react';
import AlertBanner from './components/AlertBanner';
import ClientesSection from './components/ClientesSection';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import MarcasSection from './components/MarcasSection';
import Navbar from './components/Navbar';
import Spinner from './components/Spinner';
import VehiculosSection from './components/VehiculosSection';
import VentasSection from './components/VentasSection';
import {
  clientesService,
  marcasService,
  vehiculosService,
  ventasService,
} from './services/api';
import { clearTokens, getCurrentUserFromStorage } from './utils/auth';
import { extractApiError } from './utils/formatters';

/**
 * Componente raíz de la aplicación SPA (AutoGestión Pro).
 *
 * Controla el ciclo de vida de la sesión JWT, carga paralela de los 4 recursos
 * RESTful (marcas, vehículos, clientes, ventas) y renderizado de módulos CRUD.
 */
export default function App() {
  const [user, setUser] = useState(() => getCurrentUserFromStorage());
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);
  const [sessionExpiredAlert, setSessionExpiredAlert] = useState(null);

  const [marcas, setMarcas] = useState([]);
  const [vehiculos, setVehiculos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [ventas, setVentas] = useState([]);

  const showNotification = useCallback((type, message) => {
    setAlert({ type, message });
  }, []);

  /** Carga en paralelo todos los recursos protegidos desde la API Django REST. */
  const fetchAllData = useCallback(async () => {
    setLoading(true);
    try {
      const [marcasRes, vehiculosRes, clientesRes, ventasRes] = await Promise.all([
        marcasService.list(),
        vehiculosService.list(),
        clientesService.list(),
        ventasService.list(),
      ]);
      setMarcas(marcasRes);
      setVehiculos(vehiculosRes);
      setClientes(clientesRes);
      setVentas(ventasRes);
    } catch (err) {
      showNotification('error', extractApiError(err, 'Error al cargar datos del servidor.'));
    } finally {
      setLoading(false);
    }
  }, [showNotification]);

  // Al autenticarse o recargar con token válido, consulta la API inmediatamente
  useEffect(() => {
    if (user) {
      fetchAllData();
    }
  }, [user, fetchAllData]);

  // Escucha expiración irreversible de sesión emitida por el interceptor Axios
  useEffect(() => {
    const handleSessionExpired = () => {
      clearTokens();
      setUser(null);
      setSessionExpiredAlert({
        type: 'error',
        message: 'Tu sesión JWT expiró. Por favor, inicia sesión nuevamente.',
      });
    };
    window.addEventListener('auth:expired', handleSessionExpired);
    return () => window.removeEventListener('auth:expired', handleSessionExpired);
  }, []);

  const handleLoginSuccess = (loggedUser) => {
    setSessionExpiredAlert(null);
    setAlert(null);
    setUser(loggedUser);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    clearTokens();
    setUser(null);
    setMarcas([]);
    setVehiculos([]);
    setClientes([]);
    setVentas([]);
    setAlert(null);
  };

  // Si no hay sesión activa, renderiza exclusivamente la vista de Login
  if (!user) {
    return (
      <Login
        onLoginSuccess={handleLoginSuccess}
        initialAlert={sessionExpiredAlert}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar
        activeTab={activeTab}
        onChangeTab={(tab) => {
          setAlert(null);
          setActiveTab(tab);
        }}
        user={user}
        onLogout={handleLogout}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <AlertBanner alert={alert} onClose={() => setAlert(null)} />

        {loading && marcas.length === 0 && vehiculos.length === 0 ? (
          <Spinner message="Conectando con la API REST y cargando inventario..." />
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <Dashboard
                marcas={marcas}
                vehiculos={vehiculos}
                clientes={clientes}
                ventas={ventas}
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === 'vehiculos' && (
              <VehiculosSection
                vehiculos={vehiculos}
                marcas={marcas}
                onRefresh={fetchAllData}
                onNotify={showNotification}
              />
            )}

            {activeTab === 'marcas' && (
              <MarcasSection
                marcas={marcas}
                onRefresh={fetchAllData}
                onNotify={showNotification}
              />
            )}

            {activeTab === 'clientes' && (
              <ClientesSection
                clientes={clientes}
                vehiculos={vehiculos}
                onRefresh={fetchAllData}
                onNotify={showNotification}
              />
            )}

            {activeTab === 'ventas' && (
              <VentasSection
                ventas={ventas}
                vehiculos={vehiculos}
                clientes={clientes}
                onRefresh={fetchAllData}
                onNotify={showNotification}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
