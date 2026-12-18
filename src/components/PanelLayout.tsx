import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FileText, LogOut, Users, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LogoImage from './LogoImage';

// Marco común del panel interno: barra superior, navegación y sesión.
export default function PanelLayout({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  const { perfil, esAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const salir = async () => {
    await logout();
    navigate('/login');
  };

  const claseNav = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 px-3 py-2 rounded-full text-xs font-medium transition-colors ${
      isActive ? 'bg-cyan/15 text-cyan' : 'text-zinc-300 hover:text-cyan hover:bg-white/5'
    }`;

  return (
    <div className="min-h-screen bg-ink text-paper">
      <header className="border-b border-white/10 bg-surface/80 backdrop-blur sticky top-0 z-40">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap items-center gap-3 py-3">
            <Link to="/panel" className="flex items-center gap-2 mr-2">
              <LogoImage src="/image.png" className="w-8 h-8 object-contain" />
              <span className="flex flex-col">
                <span className="font-display font-extrabold tracking-tight text-white leading-none">
                  SKYLINKS
                </span>
                <span className="text-[9px] text-muted font-mono tracking-[0.15em] uppercase">
                  Panel interno
                </span>
              </span>
            </Link>

            <nav className="flex items-center gap-1">
              <NavLink to="/panel" end className={claseNav}>
                <FileText className="w-4 h-4" /> Cotizaciones
              </NavLink>
              {esAdmin && (
                <NavLink to="/panel/usuarios" className={claseNav}>
                  <Users className="w-4 h-4" /> Usuarios
                </NavLink>
              )}
              <Link to="/" className={claseNav({ isActive: false })}>
                <Globe className="w-4 h-4" /> Ver sitio
              </Link>
            </nav>

            <div className="ml-auto flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-semibold text-white leading-tight">
                  {perfil?.nombre || perfil?.correo}
                </p>
                <p className="text-[10px] font-mono uppercase tracking-wider text-cyan">
                  {perfil?.rol}
                </p>
              </div>
              <button
                onClick={salir}
                className="flex items-center gap-2 px-3 py-2 rounded-full border border-white/10 text-xs text-zinc-200 hover:border-cyan/50 hover:text-cyan transition-colors"
              >
                <LogOut className="w-4 h-4" /> Salir
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <h1 className="font-display text-2xl md:text-3xl font-bold mb-6">{titulo}</h1>
        {children}
      </main>
    </div>
  );
}

// Estilos compartidos de formularios del panel
export const claseInput =
  'w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-paper placeholder:text-zinc-500 outline-none focus:border-cyan/60 focus:ring-1 focus:ring-cyan/40';
export const claseEtiqueta = 'block text-[11px] font-mono uppercase tracking-wider text-muted mb-1.5';
export const claseBotonPrimario =
  'inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-cyan text-black text-sm font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity';
export const claseBotonSecundario =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-white/15 text-sm text-zinc-200 hover:border-cyan/50 hover:text-cyan disabled:opacity-50 disabled:cursor-not-allowed transition-colors';
