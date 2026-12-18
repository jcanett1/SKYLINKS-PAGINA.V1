import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  Download,
  Link2,
  MessageCircle,
  Pencil,
  Trash2,
} from 'lucide-react';
import PanelLayout, { claseInput, claseBotonPrimario } from '../components/PanelLayout';
import { useAuth } from '../context/AuthContext';
import {
  Cotizacion,
  EstadoCotizacion,
  ESTADOS,
  listarCotizaciones,
  obtenerCotizacion,
  cambiarEstado,
  borrarCotizacion,
  linkPublico,
  formatoMXN,
  formatoFecha,
} from '../lib/cotizaciones';
import { descargarCotizacionPdf, compartirCotizacionWhatsApp } from '../lib/cotizacionPdf';

const COLOR_ESTADO: Record<EstadoCotizacion, string> = {
  borrador: 'border-white/20 text-zinc-300',
  enviada: 'border-amber/50 text-amber',
  aceptada: 'border-lime/50 text-lime',
  rechazada: 'border-red-500/50 text-red-300',
};

export default function PanelCotizaciones() {
  const { esAdmin } = useAuth();
  const [cotizaciones, setCotizaciones] = useState<Cotizacion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState<'todas' | EstadoCotizacion>('todas');
  const [trabajando, setTrabajando] = useState<string>('');

  const cargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      setCotizaciones(await listarCotizaciones());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudieron cargar las cotizaciones.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return cotizaciones.filter((c) => {
      if (filtroEstado !== 'todas' && c.estado !== filtroEstado) return false;
      if (!texto) return true;
      return [c.cliente_nombre, c.titulo, String(c.folio), c.preparado_por, c.dueno_nombre || '']
        .join(' ')
        .toLowerCase()
        .includes(texto);
    });
  }, [cotizaciones, busqueda, filtroEstado]);

  const resumen = useMemo(
    () => ({
      total: cotizaciones.length,
      enviadas: cotizaciones.filter((c) => c.estado === 'enviada').length,
      montoAceptadas: cotizaciones
        .filter((c) => c.estado === 'aceptada')
        .reduce((suma, c) => suma + c.total, 0),
    }),
    [cotizaciones]
  );

  const actuar = async (id: string, accion: () => Promise<string>) => {
    setTrabajando(id);
    setError('');
    setAviso('');
    try {
      setAviso(await accion());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Algo salió mal.');
    } finally {
      setTrabajando('');
    }
  };

  const descargar = (c: Cotizacion) =>
    actuar(c.id, async () => {
      const { cotizacion, items } = await obtenerCotizacion(c.id);
      await descargarCotizacionPdf(cotizacion, items);
      return `PDF de la cotización ${c.folio} descargado.`;
    });

  const whatsapp = (c: Cotizacion) =>
    actuar(c.id, async () => {
      const { cotizacion, items } = await obtenerCotizacion(c.id);
      const modo = await compartirCotizacionWhatsApp(
        cotizacion,
        items,
        linkPublico(cotizacion.token_publico || '')
      );
      if (cotizacion.estado === 'borrador') {
        await cambiarEstado(c.id, 'enviada');
        await cargar();
      }
      return modo === 'compartido'
        ? 'Cotización compartida por WhatsApp.'
        : 'PDF descargado y WhatsApp abierto: adjunta el PDF descargado al mensaje.';
    });

  const copiarLink = (c: Cotizacion) =>
    actuar(c.id, async () => {
      await navigator.clipboard.writeText(linkPublico(c.token_publico || ''));
      return `Link del cliente copiado para la cotización ${c.folio}.`;
    });

  const cambiar = (c: Cotizacion, estado: EstadoCotizacion) =>
    actuar(c.id, async () => {
      await cambiarEstado(c.id, estado);
      await cargar();
      return `Cotización ${c.folio} marcada como ${estado}.`;
    });

  const borrar = (c: Cotizacion) => {
    if (!window.confirm(`¿Borrar la cotización ${c.folio} de ${c.cliente_nombre}? No se puede deshacer.`)) {
      return;
    }
    actuar(c.id, async () => {
      await borrarCotizacion(c.id);
      await cargar();
      return `Cotización ${c.folio} borrada.`;
    });
  };

  return (
    <PanelLayout titulo="Cotizaciones">
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="flex gap-6 text-sm">
          <span className="text-muted">
            Total <strong className="text-white">{resumen.total}</strong>
          </span>
          <span className="text-muted">
            Enviadas <strong className="text-amber">{resumen.enviadas}</strong>
          </span>
          <span className="text-muted">
            Aceptadas <strong className="text-lime">{formatoMXN(resumen.montoAceptadas)}</strong>
          </span>
        </div>
        <Link to="/panel/cotizaciones/nueva" className={`${claseBotonPrimario} ml-auto`}>
          <Plus className="w-4 h-4" /> Nueva cotización
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por cliente, título, folio o ejecutivo…"
            className={`${claseInput} pl-9`}
          />
        </div>
        <select
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value as 'todas' | EstadoCotizacion)}
          className={`${claseInput} sm:w-48`}
        >
          <option value="todas">Todos los estados</option>
          {ESTADOS.map((estado) => (
            <option key={estado.valor} value={estado.valor}>
              {estado.etiqueta}
            </option>
          ))}
        </select>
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
        <p className="text-muted text-sm">Cargando cotizaciones…</p>
      ) : visibles.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-surface p-10 text-center">
          <p className="text-muted text-sm mb-4">
            {cotizaciones.length === 0
              ? 'Todavía no hay cotizaciones. Crea la primera con el botón de arriba.'
              : 'Ninguna cotización coincide con la búsqueda.'}
          </p>
          {cotizaciones.length === 0 && (
            <Link to="/panel/cotizaciones/nueva" className={claseBotonPrimario}>
              <Plus className="w-4 h-4" /> Nueva cotización
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {visibles.map((c) => (
            <article
              key={c.id}
              className="rounded-2xl border border-white/10 bg-surface px-4 py-4 flex flex-col lg:flex-row lg:items-center gap-4"
            >
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white truncate">
                  <span className="text-cyan font-mono">#{c.folio}</span> {c.cliente_nombre}
                </p>
                <p className="text-sm text-muted truncate">{c.titulo || 'Sin título'}</p>
                <p className="text-xs text-zinc-500 mt-1">
                  {formatoFecha(c.fecha)}
                  {c.valida_hasta ? ` · válida hasta ${formatoFecha(c.valida_hasta)}` : ''}
                  {c.preparado_por ? ` · ${c.preparado_por}` : ''}
                  {esAdmin && c.dueno_nombre ? ` · de ${c.dueno_nombre}` : ''}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-display font-bold text-white">{formatoMXN(c.total)}</span>
                <select
                  value={c.estado}
                  disabled={trabajando === c.id}
                  onChange={(e) => cambiar(c, e.target.value as EstadoCotizacion)}
                  className={`rounded-full border bg-transparent px-3 py-1.5 text-xs font-medium outline-none ${COLOR_ESTADO[c.estado]}`}
                  aria-label="Estado"
                >
                  {ESTADOS.map((estado) => (
                    <option key={estado.valor} value={estado.valor} className="bg-surface text-paper">
                      {estado.etiqueta}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1">
                <Link
                  to={`/panel/cotizaciones/${c.id}`}
                  className="p-2.5 rounded-full text-zinc-300 hover:bg-white/5 hover:text-cyan"
                  title="Editar"
                >
                  <Pencil className="w-4 h-4" />
                </Link>
                <button
                  onClick={() => descargar(c)}
                  disabled={trabajando === c.id}
                  className="p-2.5 rounded-full text-zinc-300 hover:bg-white/5 hover:text-cyan disabled:opacity-40"
                  title="Descargar PDF"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  onClick={() => whatsapp(c)}
                  disabled={trabajando === c.id}
                  className="p-2.5 rounded-full text-zinc-300 hover:bg-white/5 hover:text-lime disabled:opacity-40"
                  title="Enviar por WhatsApp"
                >
                  <MessageCircle className="w-4 h-4" />
                </button>
                <button
                  onClick={() => copiarLink(c)}
                  disabled={trabajando === c.id}
                  className="p-2.5 rounded-full text-zinc-300 hover:bg-white/5 hover:text-cyan disabled:opacity-40"
                  title="Copiar link para el cliente"
                >
                  <Link2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => borrar(c)}
                  disabled={trabajando === c.id}
                  className="p-2.5 rounded-full text-zinc-300 hover:bg-white/5 hover:text-red-300 disabled:opacity-40"
                  title="Borrar"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </PanelLayout>
  );
}
