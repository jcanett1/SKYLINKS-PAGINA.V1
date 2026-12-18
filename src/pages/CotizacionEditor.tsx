import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  Wrench,
  Search,
  Save,
  Download,
  MessageCircle,
  Link2,
} from 'lucide-react';
import PanelLayout, {
  claseInput,
  claseEtiqueta,
  claseBotonPrimario,
  claseBotonSecundario,
} from '../components/PanelLayout';
import { useAuth } from '../context/AuthContext';
import {
  Cliente,
  Cotizacion,
  CotizacionItem,
  EstadoCotizacion,
  ESTADOS,
  NOTA_DEFAULT,
  TERMINOS_DEFAULT,
  buscarClientes,
  guardarCliente,
  obtenerCotizacion,
  guardarCotizacion,
  cambiarEstado,
  linkPublico,
  calcularTotales,
  formatoMXN,
  hoyISO,
  sumarDias,
  diferenciaDias,
} from '../lib/cotizaciones';
import { descargarCotizacionPdf, compartirCotizacionWhatsApp } from '../lib/cotizacionPdf';
import { searchProducts, SyscomProduct } from '../lib/syscomApi';

const renglonVacio = (): CotizacionItem => ({
  orden: 0,
  cantidad: 1,
  descripcion: '',
  imagen_url: '',
  precio_unitario: 0,
  medida: 'PZA',
  importe: 0,
});

function precioSyscom(producto: SyscomProduct): number {
  const precios = producto.precios || ({} as SyscomProduct['precios']);
  return parseFloat(precios.precio_lista || precios.precio_1 || '0') || 0;
}

export default function CotizacionEditor() {
  const { id } = useParams();
  const esNueva = !id;
  const navigate = useNavigate();
  const { perfil } = useAuth();

  const [cargando, setCargando] = useState(!esNueva);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [guardada, setGuardada] = useState<Cotizacion | null>(null);

  // Datos de la cotización
  const [clienteId, setClienteId] = useState<string | null>(null);
  const [clienteNombre, setClienteNombre] = useState('');
  const [clienteCodigo, setClienteCodigo] = useState('');
  const [contacto, setContacto] = useState('');
  const [telefono, setTelefono] = useState('');
  const [correo, setCorreo] = useState('');
  const [ubicacion, setUbicacion] = useState('');
  const [guardarClienteParaReusar, setGuardarClienteParaReusar] = useState(true);
  const [titulo, setTitulo] = useState('');
  const [fecha, setFecha] = useState(hoyISO());
  const [vigenciaDias, setVigenciaDias] = useState(15);
  const [nota, setNota] = useState(NOTA_DEFAULT);
  const [terminos, setTerminos] = useState(TERMINOS_DEFAULT);
  const [ivaPorcentaje, setIvaPorcentaje] = useState(16);
  const [envio, setEnvio] = useState(0);
  const [estado, setEstado] = useState<EstadoCotizacion>('borrador');
  const [items, setItems] = useState<CotizacionItem[]>([renglonVacio()]);

  // Buscador de clientes guardados
  const [clientesSugeridos, setClientesSugeridos] = useState<Cliente[]>([]);
  const [mostrarClientes, setMostrarClientes] = useState(false);
  const temporizadorClientes = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Buscador Syscom
  const [busquedaSyscom, setBusquedaSyscom] = useState('');
  const [resultadosSyscom, setResultadosSyscom] = useState<SyscomProduct[]>([]);
  const [buscandoSyscom, setBuscandoSyscom] = useState(false);
  const [errorSyscom, setErrorSyscom] = useState('');
  const temporizadorSyscom = useRef<ReturnType<typeof setTimeout> | null>(null);

  const validaHasta = useMemo(() => sumarDias(fecha, vigenciaDias), [fecha, vigenciaDias]);
  const totales = useMemo(
    () => calcularTotales(items, ivaPorcentaje, envio),
    [items, ivaPorcentaje, envio]
  );

  useEffect(() => {
    if (esNueva || !id) return;
    (async () => {
      try {
        const { cotizacion, items: renglones } = await obtenerCotizacion(id);
        setGuardada(cotizacion);
        setClienteId(cotizacion.cliente_id);
        setClienteNombre(cotizacion.cliente_nombre);
        setClienteCodigo(cotizacion.cliente_codigo);
        setContacto(cotizacion.contacto);
        setTelefono(cotizacion.telefono);
        setCorreo(cotizacion.correo);
        setUbicacion(cotizacion.ubicacion);
        setTitulo(cotizacion.titulo);
        setFecha(cotizacion.fecha);
        setVigenciaDias(
          cotizacion.valida_hasta ? Math.max(0, diferenciaDias(cotizacion.fecha, cotizacion.valida_hasta)) : 15
        );
        setNota(cotizacion.nota || NOTA_DEFAULT);
        setTerminos(cotizacion.terminos || TERMINOS_DEFAULT);
        setIvaPorcentaje(cotizacion.iva_porcentaje);
        setEnvio(cotizacion.envio);
        setEstado(cotizacion.estado);
        setItems(renglones.length > 0 ? renglones : [renglonVacio()]);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'No se pudo cargar la cotización.');
      } finally {
        setCargando(false);
      }
    })();
  }, [esNueva, id]);

  // ----- Clientes guardados -----
  const alEscribirCliente = (texto: string) => {
    setClienteNombre(texto);
    setClienteId(null);
    if (temporizadorClientes.current) clearTimeout(temporizadorClientes.current);
    if (texto.trim().length < 2) {
      setClientesSugeridos([]);
      setMostrarClientes(false);
      return;
    }
    temporizadorClientes.current = setTimeout(async () => {
      try {
        const encontrados = await buscarClientes(texto);
        setClientesSugeridos(encontrados);
        setMostrarClientes(encontrados.length > 0);
      } catch {
        setClientesSugeridos([]);
      }
    }, 400);
  };

  const elegirCliente = (cliente: Cliente) => {
    setClienteId(cliente.id);
    setClienteNombre(cliente.nombre);
    setClienteCodigo(cliente.codigo);
    setContacto(cliente.contacto);
    setTelefono(cliente.telefono);
    setCorreo(cliente.correo);
    setUbicacion(cliente.ubicacion);
    setMostrarClientes(false);
  };

  // ----- Renglones -----
  const cambiarItem = (indice: number, cambios: Partial<CotizacionItem>) => {
    setItems((previos) =>
      previos.map((item, i) => (i === indice ? { ...item, ...cambios } : item))
    );
  };

  const moverItem = (indice: number, direccion: -1 | 1) => {
    setItems((previos) => {
      const destino = indice + direccion;
      if (destino < 0 || destino >= previos.length) return previos;
      const copia = [...previos];
      [copia[indice], copia[destino]] = [copia[destino], copia[indice]];
      return copia;
    });
  };

  const quitarItem = (indice: number) => {
    setItems((previos) => (previos.length === 1 ? [renglonVacio()] : previos.filter((_, i) => i !== indice)));
  };

  const agregarManual = () => setItems((previos) => [...previos, renglonVacio()]);

  const agregarManoDeObra = () =>
    setItems((previos) => [
      ...previos,
      { ...renglonVacio(), descripcion: 'MANO DE OBRA DE INSTALACION', precio_unitario: 0 },
    ]);

  // ----- Buscador Syscom -----
  const alBuscarSyscom = (texto: string) => {
    setBusquedaSyscom(texto);
    setErrorSyscom('');
    if (temporizadorSyscom.current) clearTimeout(temporizadorSyscom.current);
    if (texto.trim().length < 3) {
      setResultadosSyscom([]);
      return;
    }
    temporizadorSyscom.current = setTimeout(async () => {
      setBuscandoSyscom(true);
      try {
        const { products } = await searchProducts(texto.trim(), 1);
        setResultadosSyscom(products.slice(0, 8));
      } catch {
        setErrorSyscom('No se pudo buscar en Syscom. Revisa tu conexión e intenta de nuevo.');
        setResultadosSyscom([]);
      } finally {
        setBuscandoSyscom(false);
      }
    }, 500);
  };

  const agregarDesdeSyscom = (producto: SyscomProduct) => {
    const nuevo: CotizacionItem = {
      ...renglonVacio(),
      descripcion: producto.titulo || producto.modelo || '',
      imagen_url: producto.img_portada || '',
      precio_unitario: precioSyscom(producto),
    };
    setItems((previos) => {
      const soloVacio =
        previos.length === 1 && !previos[0].descripcion && !previos[0].precio_unitario;
      return soloVacio ? [nuevo] : [...previos, nuevo];
    });
    setBusquedaSyscom('');
    setResultadosSyscom([]);
  };

  // ----- Guardar y acciones -----
  const validar = (): string => {
    if (!clienteNombre.trim()) return 'Escribe el nombre del cliente.';
    const conDescripcion = items.filter((item) => item.descripcion.trim());
    if (conDescripcion.length === 0) return 'Agrega al menos un renglón con descripción.';
    return '';
  };

  const guardar = async (): Promise<Cotizacion> => {
    if (!perfil) throw new Error('Tu sesión no tiene perfil activo.');
    const problema = validar();
    if (problema) throw new Error(problema);

    let idCliente = clienteId;
    if (guardarClienteParaReusar) {
      const cliente = await guardarCliente(
        {
          id: clienteId || undefined,
          codigo: clienteCodigo,
          nombre: clienteNombre,
          contacto,
          telefono,
          correo,
          ubicacion,
          creado_por: perfil.id,
        },
        perfil.id
      );
      idCliente = cliente.id;
      setClienteId(cliente.id);
    }

    const renglones = items.filter((item) => item.descripcion.trim());
    const resultado = await guardarCotizacion(
      {
        id: guardada?.id,
        cliente_id: idCliente,
        cliente_nombre: clienteNombre,
        cliente_codigo: clienteCodigo,
        contacto,
        telefono,
        correo,
        ubicacion,
        titulo,
        nota,
        terminos,
        fecha,
        valida_hasta: validaHasta,
        iva_porcentaje: ivaPorcentaje,
        envio,
        estado,
        preparado_por: guardada?.preparado_por || perfil.nombre || perfil.correo,
      },
      renglones,
      perfil.id
    );
    setGuardada(resultado);
    setItems(renglones);
    if (esNueva) navigate(`/panel/cotizaciones/${resultado.id}`, { replace: true });
    return resultado;
  };

  const ejecutar = async (accion: () => Promise<string>) => {
    setGuardando(true);
    setError('');
    setAviso('');
    try {
      setAviso(await accion());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Algo salió mal.');
    } finally {
      setGuardando(false);
    }
  };

  const soloGuardar = () =>
    ejecutar(async () => {
      const resultado = await guardar();
      return `Cotización ${resultado.folio} guardada.`;
    });

  const guardarYDescargar = () =>
    ejecutar(async () => {
      const resultado = await guardar();
      const renglones = items.filter((item) => item.descripcion.trim());
      await descargarCotizacionPdf(resultado, renglones);
      return `Cotización ${resultado.folio} guardada y PDF descargado.`;
    });

  // Al enviar por WhatsApp, una cotización en borrador pasa a "enviada".
  const enviarWhatsApp = () =>
    ejecutar(async () => {
      const resultado = await guardar();
      const renglones = items.filter((item) => item.descripcion.trim());
      const modo = await compartirCotizacionWhatsApp(
        resultado,
        renglones,
        linkPublico(resultado.token_publico || '')
      );
      if (resultado.estado === 'borrador') {
        await cambiarEstado(resultado.id, 'enviada');
        setEstado('enviada');
        setGuardada({ ...resultado, estado: 'enviada' });
      }
      return modo === 'compartido'
        ? 'Cotización compartida por WhatsApp y marcada como enviada.'
        : 'PDF descargado y WhatsApp abierto: adjunta el PDF descargado. Quedó marcada como enviada.';
    });

  const copiarLink = () =>
    ejecutar(async () => {
      const resultado = await guardar();
      await navigator.clipboard.writeText(linkPublico(resultado.token_publico || ''));
      return 'Link del cliente copiado. Quien lo abra ve la cotización sin necesidad de cuenta.';
    });

  if (cargando) {
    return (
      <PanelLayout titulo="Cotización">
        <p className="text-muted text-sm">Cargando cotización…</p>
      </PanelLayout>
    );
  }

  return (
    <PanelLayout titulo={guardada ? `Cotización #${guardada.folio}` : 'Nueva cotización'}>
      <Link to="/panel" className="inline-flex items-center gap-2 text-sm text-muted hover:text-cyan mb-6">
        <ArrowLeft className="w-4 h-4" /> Volver a cotizaciones
      </Link>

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

      {/* Cliente */}
      <section className="rounded-3xl border border-white/10 bg-surface p-5 mb-5">
        <h2 className="font-display font-bold mb-4">Cliente</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="relative">
            <label className={claseEtiqueta}>Nombre del cliente *</label>
            <input
              value={clienteNombre}
              onChange={(e) => alEscribirCliente(e.target.value)}
              onFocus={() => clientesSugeridos.length > 0 && setMostrarClientes(true)}
              onBlur={() => setTimeout(() => setMostrarClientes(false), 200)}
              placeholder="Ej. CARLOS ORTIZ"
              className={claseInput}
            />
            {mostrarClientes && (
              <ul className="absolute z-20 left-0 right-0 mt-1 rounded-xl border border-white/15 bg-[#111114] shadow-2xl overflow-hidden">
                {clientesSugeridos.map((cliente) => (
                  <li key={cliente.id}>
                    <button
                      type="button"
                      onMouseDown={() => elegirCliente(cliente)}
                      className="w-full text-left px-3 py-2.5 text-sm hover:bg-white/5"
                    >
                      <span className="text-white font-medium">{cliente.nombre}</span>
                      {cliente.telefono && <span className="text-muted"> · {cliente.telefono}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <label className={claseEtiqueta}>Id. del cliente</label>
            <input
              value={clienteCodigo}
              onChange={(e) => setClienteCodigo(e.target.value)}
              placeholder="Ej. CRO-1"
              className={claseInput}
            />
          </div>
          <div>
            <label className={claseEtiqueta}>Contacto</label>
            <input value={contacto} onChange={(e) => setContacto(e.target.value)} className={claseInput} />
          </div>
          <div>
            <label className={claseEtiqueta}>Teléfono / WhatsApp</label>
            <input
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="622-000-0000"
              className={claseInput}
            />
          </div>
          <div>
            <label className={claseEtiqueta}>Correo</label>
            <input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="N/A si no tiene"
              className={claseInput}
            />
          </div>
          <div>
            <label className={claseEtiqueta}>Ubicación</label>
            <input
              value={ubicacion}
              onChange={(e) => setUbicacion(e.target.value)}
              placeholder="Ej. GUAYMAS SONORA COLONIA CANTERA"
              className={claseInput}
            />
          </div>
        </div>
        <label className="flex items-center gap-2 mt-4 text-sm text-zinc-300 cursor-pointer">
          <input
            type="checkbox"
            checked={guardarClienteParaReusar}
            onChange={(e) => setGuardarClienteParaReusar(e.target.checked)}
            className="accent-cyan w-4 h-4"
          />
          Guardar cliente para reusarlo en otras cotizaciones
        </label>
      </section>

      {/* Datos generales */}
      <section className="rounded-3xl border border-white/10 bg-surface p-5 mb-5">
        <h2 className="font-display font-bold mb-4">Datos de la cotización</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label className={claseEtiqueta}>Título</label>
            <input
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej. CAMARA NUEVA E INSTALACION"
              className={claseInput}
            />
          </div>
          <div>
            <label className={claseEtiqueta}>Fecha</label>
            <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className={claseInput} />
          </div>
          <div>
            <label className={claseEtiqueta}>Vigencia (días)</label>
            <input
              type="number"
              min={0}
              value={vigenciaDias}
              onChange={(e) => setVigenciaDias(Number(e.target.value) || 0)}
              className={claseInput}
            />
          </div>
          <div>
            <label className={claseEtiqueta}>Estado</label>
            <select
              value={estado}
              onChange={(e) => setEstado(e.target.value as EstadoCotizacion)}
              className={claseInput}
            >
              {ESTADOS.map((e) => (
                <option key={e.valor} value={e.valor} className="bg-surface">
                  {e.etiqueta}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={claseEtiqueta}>Preparado por</label>
            <input
              value={guardada?.preparado_por || perfil?.nombre || perfil?.correo || ''}
              readOnly
              className={`${claseInput} opacity-60`}
            />
          </div>
        </div>
        <div className="mt-4">
          <label className={claseEtiqueta}>Nota (caja azul del PDF)</label>
          <textarea value={nota} onChange={(e) => setNota(e.target.value)} rows={4} className={claseInput} />
        </div>
        <div className="mt-4">
          <label className={claseEtiqueta}>Términos y condiciones</label>
          <textarea
            value={terminos}
            onChange={(e) => setTerminos(e.target.value)}
            rows={4}
            className={claseInput}
          />
        </div>
      </section>

      {/* Productos */}
      <section className="rounded-3xl border border-white/10 bg-surface p-5 mb-5">
        <h2 className="font-display font-bold mb-4">Productos y servicios</h2>

        <div className="relative mb-4">
          <label className={claseEtiqueta}>Buscar producto en Syscom</label>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              value={busquedaSyscom}
              onChange={(e) => alBuscarSyscom(e.target.value)}
              placeholder="Ej. cámara bala 2mp"
              className={`${claseInput} pl-9`}
            />
          </div>
          {buscandoSyscom && <p className="text-xs text-muted mt-2">Buscando en Syscom…</p>}
          {errorSyscom && <p className="text-xs text-red-300 mt-2">{errorSyscom}</p>}
          {resultadosSyscom.length > 0 && (
            <ul className="mt-2 rounded-2xl border border-white/15 bg-[#111114] divide-y divide-white/5 overflow-hidden">
              {resultadosSyscom.map((producto) => (
                <li key={producto.producto_id}>
                  <button
                    type="button"
                    onClick={() => agregarDesdeSyscom(producto)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-white/5"
                  >
                    {producto.img_portada ? (
                      <img
                        src={producto.img_portada}
                        alt=""
                        className="w-11 h-11 rounded-lg object-contain bg-white shrink-0"
                      />
                    ) : (
                      <span className="w-11 h-11 rounded-lg bg-white/5 shrink-0" />
                    )}
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm text-white truncate">{producto.titulo}</span>
                      <span className="block text-xs text-muted">
                        {producto.marca} {producto.modelo} · Existencia {producto.total_existencia}
                      </span>
                    </span>
                    <span className="text-sm font-semibold text-lime">{formatoMXN(precioSyscom(producto))}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-3">
          {items.map((item, indice) => (
            <div key={indice} className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <div className="flex gap-3">
                {item.imagen_url ? (
                  <img
                    src={item.imagen_url}
                    alt=""
                    className="w-14 h-14 rounded-xl object-contain bg-white shrink-0"
                  />
                ) : (
                  <span className="w-14 h-14 rounded-xl bg-white/5 shrink-0 flex items-center justify-center text-[10px] text-zinc-500">
                    Sin foto
                  </span>
                )}
                <div className="flex-1 grid grid-cols-2 md:grid-cols-6 gap-2">
                  <div className="col-span-2 md:col-span-3">
                    <label className={claseEtiqueta}>Descripción</label>
                    <textarea
                      value={item.descripcion}
                      onChange={(e) => cambiarItem(indice, { descripcion: e.target.value })}
                      rows={2}
                      className={claseInput}
                    />
                  </div>
                  <div>
                    <label className={claseEtiqueta}>Cantidad</label>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={item.cantidad}
                      onChange={(e) => cambiarItem(indice, { cantidad: Number(e.target.value) || 0 })}
                      className={claseInput}
                    />
                  </div>
                  <div>
                    <label className={claseEtiqueta}>Precio unidad</label>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={item.precio_unitario}
                      onChange={(e) =>
                        cambiarItem(indice, { precio_unitario: Number(e.target.value) || 0 })
                      }
                      className={claseInput}
                    />
                  </div>
                  <div>
                    <label className={claseEtiqueta}>Medida</label>
                    <input
                      value={item.medida}
                      onChange={(e) => cambiarItem(indice, { medida: e.target.value })}
                      className={claseInput}
                    />
                  </div>
                  <div className="col-span-2 md:col-span-4">
                    <label className={claseEtiqueta}>Foto (URL, opcional)</label>
                    <input
                      value={item.imagen_url}
                      onChange={(e) => cambiarItem(indice, { imagen_url: e.target.value })}
                      placeholder="https://…"
                      className={claseInput}
                    />
                  </div>
                  <div className="col-span-2 flex items-end justify-between pb-1">
                    <span className="text-sm text-muted">
                      Importe{' '}
                      <strong className="text-white">
                        {formatoMXN((Number(item.cantidad) || 0) * (Number(item.precio_unitario) || 0))}
                      </strong>
                    </span>
                    <span className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => moverItem(indice, -1)}
                        className="p-2 rounded-full text-zinc-400 hover:bg-white/5 hover:text-cyan"
                        title="Subir"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moverItem(indice, 1)}
                        className="p-2 rounded-full text-zinc-400 hover:bg-white/5 hover:text-cyan"
                        title="Bajar"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => quitarItem(indice)}
                        className="p-2 rounded-full text-zinc-400 hover:bg-white/5 hover:text-red-300"
                        title="Quitar renglón"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          <button type="button" onClick={agregarManual} className={claseBotonSecundario}>
            <Plus className="w-4 h-4" /> Renglón manual
          </button>
          <button type="button" onClick={agregarManoDeObra} className={claseBotonSecundario}>
            <Wrench className="w-4 h-4" /> Mano de obra
          </button>
        </div>

        {/* Totales */}
        <div className="grid sm:grid-cols-2 gap-4 mt-6">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={claseEtiqueta}>IVA %</label>
              <input
                type="number"
                min={0}
                step="any"
                value={ivaPorcentaje}
                onChange={(e) => setIvaPorcentaje(Number(e.target.value) || 0)}
                className={claseInput}
              />
            </div>
            <div>
              <label className={claseEtiqueta}>Envío $</label>
              <input
                type="number"
                min={0}
                step="any"
                value={envio}
                onChange={(e) => setEnvio(Number(e.target.value) || 0)}
                className={claseInput}
              />
            </div>
          </div>
          <dl className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm space-y-1.5">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd className="text-white">{formatoMXN(totales.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">I.V.A ({ivaPorcentaje}%)</dt>
              <dd className="text-white">{formatoMXN(totales.iva)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Envío</dt>
              <dd className="text-white">{envio > 0 ? formatoMXN(envio) : '—'}</dd>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-2">
              <dt className="font-bold text-white">Total</dt>
              <dd className="font-display font-bold text-lime text-lg">{formatoMXN(totales.total)}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Acciones */}
      <div className="flex flex-wrap gap-2">
        <button onClick={soloGuardar} disabled={guardando} className={claseBotonPrimario}>
          <Save className="w-4 h-4" /> {guardando ? 'Guardando…' : 'Guardar'}
        </button>
        <button onClick={guardarYDescargar} disabled={guardando} className={claseBotonSecundario}>
          <Download className="w-4 h-4" /> Guardar y descargar PDF
        </button>
        <button onClick={enviarWhatsApp} disabled={guardando} className={claseBotonSecundario}>
          <MessageCircle className="w-4 h-4" /> Enviar por WhatsApp
        </button>
        <button onClick={copiarLink} disabled={guardando} className={claseBotonSecundario}>
          <Link2 className="w-4 h-4" /> Copiar link del cliente
        </button>
      </div>
      <p className="text-xs text-zinc-500 mt-3">
        Al enviar por WhatsApp, una cotización en borrador pasa automáticamente a «enviada».
      </p>
    </PanelLayout>
  );
}
