import { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Save } from 'lucide-react';
import PanelLayout, { claseInput, claseEtiqueta, claseBotonSecundario } from '../components/PanelLayout';
import { useAuth } from '../context/AuthContext';
import { Perfil, Rol, listarPerfiles, actualizarPerfil } from '../lib/cotizaciones';

// Solo admin: asigna rol y activa/desactiva perfiles.
// Las cuentas nuevas se crean en Supabase Authentication; al crearlas,
// su perfil aparece aquí como ejecutivo.
export default function PanelUsuarios() {
  const { esAdmin, perfil: miPerfil } = useAuth();
  const [perfiles, setPerfiles] = useState<Perfil[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [guardandoId, setGuardandoId] = useState('');

  const cargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      setPerfiles(await listarPerfiles());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudieron cargar los usuarios.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    if (esAdmin) cargar();
  }, [esAdmin, cargar]);

  if (!esAdmin) return <Navigate to="/panel" replace />;

  const cambiar = (id: string, cambios: Partial<Perfil>) => {
    setPerfiles((previos) => previos.map((p) => (p.id === id ? { ...p, ...cambios } : p)));
  };

  const guardar = async (perfil: Perfil) => {
    setGuardandoId(perfil.id);
    setError('');
    setAviso('');
    try {
      await actualizarPerfil(perfil.id, {
        nombre: perfil.nombre.trim(),
        telefono: perfil.telefono.trim(),
        rol: perfil.rol,
        activo: perfil.activo,
      });
      setAviso(`Perfil de ${perfil.nombre || perfil.correo} guardado.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar el perfil.');
    } finally {
      setGuardandoId('');
    }
  };

  return (
    <PanelLayout titulo="Usuarios">
      <div className="rounded-2xl border border-cyan/30 bg-cyan/5 px-4 py-3 text-sm text-zinc-200 mb-6">
        Para dar de alta a alguien: crea su cuenta en <strong>Supabase → Authentication → Users</strong>{' '}
        con su correo y contraseña. Su perfil aparecerá aquí como <strong>ejecutivo</strong>; aquí le
        pones nombre, teléfono y, si aplica, lo cambias a <strong>admin</strong>. El ejecutivo solo ve
        sus propias cotizaciones; el admin ve todas.
      </div>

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

      {cargando ? (
        <p className="text-muted text-sm">Cargando usuarios…</p>
      ) : perfiles.length === 0 ? (
        <p className="text-muted text-sm">
          Todavía no hay perfiles. Crea el primer usuario en Supabase Authentication.
        </p>
      ) : (
        <div className="space-y-3">
          {perfiles.map((perfil) => {
            const soyYo = perfil.id === miPerfil?.id;
            return (
              <article key={perfil.id} className="rounded-2xl border border-white/10 bg-surface p-4">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <p className="font-semibold text-white">{perfil.correo}</p>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-mono uppercase tracking-wider ${
                      perfil.rol === 'admin' ? 'border-cyan/50 text-cyan' : 'border-white/20 text-zinc-300'
                    }`}
                  >
                    {perfil.rol}
                  </span>
                  {!perfil.activo && (
                    <span className="rounded-full border border-red-500/50 text-red-300 px-2.5 py-0.5 text-[11px] font-mono uppercase tracking-wider">
                      Inactivo
                    </span>
                  )}
                  {soyYo && <span className="text-xs text-muted">(tú)</span>}
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
                  <div>
                    <label className={claseEtiqueta}>Nombre (sale en «Preparado por»)</label>
                    <input
                      value={perfil.nombre}
                      onChange={(e) => cambiar(perfil.id, { nombre: e.target.value })}
                      placeholder="Ej. ING. JULIO CANETT"
                      className={claseInput}
                    />
                  </div>
                  <div>
                    <label className={claseEtiqueta}>Teléfono</label>
                    <input
                      value={perfil.telefono}
                      onChange={(e) => cambiar(perfil.id, { telefono: e.target.value })}
                      className={claseInput}
                    />
                  </div>
                  <div>
                    <label className={claseEtiqueta}>Rol</label>
                    <select
                      value={perfil.rol}
                      disabled={soyYo}
                      onChange={(e) => cambiar(perfil.id, { rol: e.target.value as Rol })}
                      className={`${claseInput} disabled:opacity-50`}
                      title={soyYo ? 'No puedes quitarte tu propio rol de admin' : undefined}
                    >
                      <option value="ejecutivo" className="bg-surface">
                        Ejecutivo
                      </option>
                      <option value="admin" className="bg-surface">
                        Admin
                      </option>
                    </select>
                  </div>
                  <label className="flex items-center gap-2 text-sm text-zinc-300 pb-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={perfil.activo}
                      disabled={soyYo}
                      onChange={(e) => cambiar(perfil.id, { activo: e.target.checked })}
                      className="accent-cyan w-4 h-4"
                    />
                    Activo
                  </label>
                  <button
                    onClick={() => guardar(perfil)}
                    disabled={guardandoId === perfil.id}
                    className={claseBotonSecundario}
                  >
                    <Save className="w-4 h-4" /> {guardandoId === perfil.id ? 'Guardando…' : 'Guardar'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </PanelLayout>
  );
}
