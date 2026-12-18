import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { Link, Navigate, useLocation } from 'react-router-dom';
import {
  supabaseCotizador as supabase,
  isCotizadorConfigured as isSupabaseConfigured,
} from '../lib/supabaseCotizador';
import type { Perfil } from '../lib/cotizaciones';

// ============================================================
// Sesión interna (admin / ejecutivo). Sin registro público:
// las cuentas las crea el admin en Supabase Authentication y el
// perfil con su rol vive en la tabla perfiles.
// ============================================================

interface AuthContextType {
  configurado: boolean;
  cargando: boolean;
  session: Session | null;
  perfil: Perfil | null;
  perfilError: string;
  esAdmin: boolean;
  login: (correo: string, contrasena: string) => Promise<void>;
  logout: () => Promise<void>;
  recuperarContrasena: (correo: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth(): AuthContextType {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return contexto;
}

async function cargarPerfil(usuarioId: string): Promise<{ perfil: Perfil | null; error: string }> {
  const { data, error } = await supabase
    .from('perfiles')
    .select('*')
    .eq('id', usuarioId)
    .maybeSingle();
  if (error) return { perfil: null, error: error.message };
  return { perfil: (data as Perfil) || null, error: '' };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [cargando, setCargando] = useState(isSupabaseConfigured);
  const [session, setSession] = useState<Session | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [perfilError, setPerfilError] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let vigente = true;

    const aplicarSesion = async (nuevaSesion: Session | null) => {
      if (!vigente) return;
      setSession(nuevaSesion);
      if (!nuevaSesion) {
        setPerfil(null);
        setPerfilError('');
        setCargando(false);
        return;
      }
      const resultado = await cargarPerfil(nuevaSesion.user.id);
      if (!vigente) return;
      setPerfil(resultado.perfil);
      setPerfilError(resultado.error);
      setCargando(false);
    };

    supabase.auth.getSession().then(({ data }) => aplicarSesion(data.session));
    const { data: suscripcion } = supabase.auth.onAuthStateChange((_evento, nuevaSesion) => {
      aplicarSesion(nuevaSesion);
    });

    return () => {
      vigente = false;
      suscripcion.subscription.unsubscribe();
    };
  }, []);

  const login = async (correo: string, contrasena: string) => {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase no está configurado. Revisa las variables de entorno de la página.');
    }
    const { error } = await supabase.auth.signInWithPassword({
      email: correo.trim(),
      password: contrasena,
    });
    if (error) {
      if (/invalid login credentials/i.test(error.message)) {
        throw new Error('Correo o contraseña incorrectos. Revisa tus datos e intenta de nuevo.');
      }
      if (/email not confirmed/i.test(error.message)) {
        throw new Error('Tu correo aún no está confirmado. Pide al administrador que confirme tu cuenta.');
      }
      throw new Error(error.message);
    }
  };

  const logout = async () => {
    if (isSupabaseConfigured) await supabase.auth.signOut();
    setSession(null);
    setPerfil(null);
  };

  const recuperarContrasena = async (correo: string) => {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase no está configurado. Revisa las variables de entorno de la página.');
    }
    const base = import.meta.env.BASE_URL || '/';
    const { error } = await supabase.auth.resetPasswordForEmail(correo.trim(), {
      redirectTo: `${window.location.origin}${base}login`,
    });
    if (error) throw new Error(error.message);
  };

  return (
    <AuthContext.Provider
      value={{
        configurado: isSupabaseConfigured,
        cargando,
        session,
        perfil,
        perfilError,
        esAdmin: perfil?.rol === 'admin' && perfil.activo,
        login,
        logout,
        recuperarContrasena,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Protege las rutas del panel: sin sesión va a /login; con sesión pero
 * sin perfil activo muestra acceso no autorizado.
 */
export function RutaProtegida({ children }: { children: React.ReactNode }) {
  const { configurado, cargando, session, perfil, perfilError, logout } = useAuth();
  const location = useLocation();

  if (!configurado) {
    return (
      <div className="min-h-screen bg-ink text-paper flex items-center justify-center px-4">
        <div className="max-w-md text-center">
          <h1 className="font-display text-2xl font-bold mb-3">Panel no disponible</h1>
          <p className="text-muted text-sm">
            Supabase no está configurado en esta página. Revisa las variables de entorno
            VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.
          </p>
          <Link to="/" className="inline-block mt-6 text-cyan text-sm hover:underline">
            Volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  if (cargando) {
    return (
      <div className="min-h-screen bg-ink text-paper flex items-center justify-center">
        <p className="text-muted text-sm font-mono uppercase tracking-wider">Cargando panel…</p>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace state={{ desde: location.pathname }} />;
  }

  if (!perfil || !perfil.activo) {
    return (
      <div className="min-h-screen bg-ink text-paper flex items-center justify-center px-4">
        <div className="max-w-md text-center">
          <h1 className="font-display text-2xl font-bold mb-3">Acceso no autorizado</h1>
          <p className="text-muted text-sm">
            {perfilError
              ? `No se pudo leer tu perfil (${perfilError}). Puede que falte correr el SQL del cotizador en Supabase.`
              : 'Tu cuenta no tiene un perfil activo de Skylinks. Pide al administrador que te dé de alta como admin o ejecutivo.'}
          </p>
          <button
            onClick={() => logout()}
            className="mt-6 px-5 py-2.5 rounded-full bg-cyan text-black text-sm font-semibold hover:opacity-90"
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
