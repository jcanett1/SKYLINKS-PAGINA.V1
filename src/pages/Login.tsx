import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LogoImage from '../components/LogoImage';
import { claseInput, claseEtiqueta, claseBotonPrimario } from '../components/PanelLayout';

// Acceso interno de Skylinks. Sin registro público: las cuentas las
// crea el administrador en Supabase Authentication.
export default function Login() {
  const { configurado, cargando, session, perfil, login, recuperarContrasena } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destino = (location.state as { desde?: string } | null)?.desde || '/panel';

  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (!cargando && session && perfil?.activo) {
    return <Navigate to={destino} replace />;
  }

  const enviar = async (evento: React.FormEvent) => {
    evento.preventDefault();
    setError('');
    setAviso('');
    setEnviando(true);
    try {
      await login(correo, contrasena);
      navigate(destino, { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo iniciar sesión.');
    } finally {
      setEnviando(false);
    }
  };

  const recuperar = async () => {
    setError('');
    setAviso('');
    if (!correo.trim()) {
      setError('Escribe tu correo arriba y luego pulsa "¿Olvidaste tu contraseña?".');
      return;
    }
    try {
      await recuperarContrasena(correo);
      setAviso('Te enviamos un correo para restablecer tu contraseña. Revisa tu bandeja de entrada.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo enviar el correo de recuperación.');
    }
  };

  return (
    <div className="min-h-screen bg-ink text-paper flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <LogoImage src="/image.png" className="w-14 h-14 object-contain mx-auto mb-3" />
          <p className="font-display text-2xl font-extrabold tracking-[0.2em] text-white">SKYLINKS</p>
          <p className="text-[10px] text-muted font-mono tracking-[0.2em] uppercase mt-1">
            Telecomunicaciones · Voz &amp; Datos
          </p>
          <h1 className="font-display text-xl font-bold mt-6">Acceso interno</h1>
          <p className="text-muted text-sm mt-1">Solo personal autorizado. Sin registro público.</p>
        </div>

        <form
          onSubmit={enviar}
          className="rounded-3xl border border-white/10 bg-surface p-6 shadow-2xl"
        >
          {!configurado && (
            <p className="mb-4 rounded-xl border border-amber/40 bg-amber/10 px-4 py-3 text-sm text-amber">
              Supabase no está configurado en esta página. Revisa las variables de entorno.
            </p>
          )}
          {error && (
            <p className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </p>
          )}
          {aviso && (
            <p className="mb-4 rounded-xl border border-lime/40 bg-lime/10 px-4 py-3 text-sm text-lime">
              {aviso}
            </p>
          )}

          <label className={claseEtiqueta} htmlFor="correo">
            Correo
          </label>
          <div className="relative mb-4">
            <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              id="correo"
              type="email"
              autoComplete="email"
              required
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="tu@correo.com"
              className={`${claseInput} pl-9`}
            />
          </div>

          <label className={claseEtiqueta} htmlFor="contrasena">
            Contraseña
          </label>
          <div className="relative mb-5">
            <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              id="contrasena"
              type="password"
              autoComplete="current-password"
              required
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              placeholder="Tu contraseña"
              className={`${claseInput} pl-9`}
            />
          </div>

          <button type="submit" disabled={enviando || !configurado} className={`${claseBotonPrimario} w-full`}>
            {enviando ? 'Entrando…' : 'Entrar'}
          </button>

          <button
            type="button"
            onClick={recuperar}
            className="w-full text-center text-sm text-muted hover:text-cyan mt-4"
          >
            ¿Olvidaste tu contraseña?
          </button>
        </form>

        <p className="text-center text-sm text-muted mt-6">
          <Link to="/" className="hover:text-cyan">
            ← Volver a skylinks.com.mx
          </Link>
        </p>
      </div>
    </div>
  );
}
