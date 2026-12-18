import { StrictMode, Suspense, lazy, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import App from './App';
import CamarasSeguridad from './pages/CamarasSeguridad';
import AlarmasSeguridad from './pages/AlarmasSeguridad';
import GestionIDF from './pages/GestionIDF';
import ConfiguracionRed from './pages/ConfiguracionRed';
import RedesWifi from './pages/RedesWifi';
import './index.css';
import ParaTuHogar from './pages/ParaTuHogar';
import CyberSecurity from './pages/CyberSecurity';
import AutomatizacionesIA from './pages/AutomatizacionesIA';
import PagoExitoso from './pages/PagoExitoso';
import PagoCancelado from './pages/PagoCancelado';
import NoticiasTecnologicas from './pages/NoticiasTecnologicas';
import NoticiaDetalle from './pages/NoticiaDetalle';
import NuestrosSocios from './pages/NuestrosSocios';
import ElArbolito from './pages/ElArbolito';
import { CartProvider } from './context/CartContext';
import CartSidebar from './components/CartSidebar';
import { AuthProvider, RutaProtegida } from './context/AuthContext';

// Panel interno y vista pública de cotización: carga diferida para no
// pesar en la página principal.
const Login = lazy(() => import('./pages/Login'));
const PanelCotizaciones = lazy(() => import('./pages/PanelCotizaciones'));
const CotizacionEditor = lazy(() => import('./pages/CotizacionEditor'));
const PanelUsuarios = lazy(() => import('./pages/PanelUsuarios'));
const CotizacionPublica = lazy(() => import('./pages/CotizacionPublica'));

function CargandoPagina() {
  return (
    <div className="min-h-screen bg-ink text-paper flex items-center justify-center">
      <p className="text-muted text-sm font-mono uppercase tracking-wider">Cargando…</p>
    </div>
  );
}

function ScrollToHash() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 80);
      }
    } else {
      window.scrollTo({ top: 0 });
    }
  }, [pathname, hash]);
  return null;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* basename = base de Vite: '/' en skylinks.com.mx y
        '/SKYLINKS-PAGINA.V1/' en GitHub Pages. Sin esto, en Pages
        ninguna ruta coincide y la página queda en blanco. */}
    <Router basename={import.meta.env.BASE_URL}>
      <AuthProvider>
      <CartProvider>
        <ScrollToHash />
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/para-tu-hogar" element={<ParaTuHogar />} />
          <Route path="/camaras-seguridad" element={<CamarasSeguridad />} />
          <Route path="/alarmas-seguridad" element={<AlarmasSeguridad />} />
          <Route path="/gestion-idf" element={<GestionIDF />} />
          <Route path="/configuracion-red" element={<ConfiguracionRed />} />
          <Route path="/redes-wifi" element={<RedesWifi />} />
          <Route path="/cyber-security" element={<CyberSecurity />} />
          <Route path="/automatizaciones-ia" element={<AutomatizacionesIA />} />
          <Route path="/noticias-tecnologicas" element={<NoticiasTecnologicas />} />
          <Route path="/noticias-tecnologicas/:slug" element={<NoticiaDetalle />} />
          <Route path="/nuestros-socios" element={<NuestrosSocios />} />
          <Route path="/nuestros-socios/el-arbolito" element={<ElArbolito />} />
          <Route path="/pago-exitoso" element={<PagoExitoso />} />
          <Route path="/pago-cancelado" element={<PagoCancelado />} />
          {/* Acceso interno y cotizador (admin / ejecutivo) */}
          <Route
            path="/login"
            element={
              <Suspense fallback={<CargandoPagina />}>
                <Login />
              </Suspense>
            }
          />
          <Route
            path="/panel"
            element={
              <RutaProtegida>
                <Suspense fallback={<CargandoPagina />}>
                  <PanelCotizaciones />
                </Suspense>
              </RutaProtegida>
            }
          />
          <Route
            path="/panel/cotizaciones/nueva"
            element={
              <RutaProtegida>
                <Suspense fallback={<CargandoPagina />}>
                  <CotizacionEditor />
                </Suspense>
              </RutaProtegida>
            }
          />
          <Route
            path="/panel/cotizaciones/:id"
            element={
              <RutaProtegida>
                <Suspense fallback={<CargandoPagina />}>
                  <CotizacionEditor />
                </Suspense>
              </RutaProtegida>
            }
          />
          <Route
            path="/panel/usuarios"
            element={
              <RutaProtegida>
                <Suspense fallback={<CargandoPagina />}>
                  <PanelUsuarios />
                </Suspense>
              </RutaProtegida>
            }
          />
          {/* Link privado del cliente, sin cuenta */}
          <Route
            path="/cotizacion/:token"
            element={
              <Suspense fallback={<CargandoPagina />}>
                <CotizacionPublica />
              </Suspense>
            }
          />
        </Routes>
        <CartSidebar />
      </CartProvider>
      </AuthProvider>
    </Router>
  </StrictMode>
);
