import {
  supabaseCotizador as supabase,
  isCotizadorConfigured as isSupabaseConfigured,
} from './supabaseCotizador';

// ============================================================
// Cotizador Skylinks: tipos, textos de plantilla y acceso a datos.
// Esquema: perfiles / clientes / cotizaciones / cotizacion_items
// (ver cotizador-supabase.sql). Los permisos reales los impone RLS:
// admin ve todo, ejecutivo solo lo suyo.
// ============================================================

export type Rol = 'admin' | 'ejecutivo';
export type EstadoCotizacion = 'borrador' | 'enviada' | 'aceptada' | 'rechazada';

export interface Perfil {
  id: string;
  nombre: string;
  correo: string;
  telefono: string;
  rol: Rol;
  activo: boolean;
  created_at?: string;
}

export interface Cliente {
  id: string;
  codigo: string;
  nombre: string;
  contacto: string;
  telefono: string;
  correo: string;
  ubicacion: string;
  creado_por?: string | null;
  created_at?: string;
}

export interface Cotizacion {
  id: string;
  folio: number;
  cliente_id: string | null;
  cliente_nombre: string;
  cliente_codigo: string;
  contacto: string;
  telefono: string;
  correo: string;
  ubicacion: string;
  titulo: string;
  nota: string;
  terminos: string;
  fecha: string; // yyyy-mm-dd
  valida_hasta: string | null;
  subtotal: number;
  iva_porcentaje: number;
  iva: number;
  envio: number;
  total: number;
  estado: EstadoCotizacion;
  preparado_por: string;
  token_publico?: string;
  creado_por?: string;
  created_at?: string;
  updated_at?: string;
  // Nombre del dueño, resuelto al listar (para que el admin sepa de quién es)
  dueno_nombre?: string;
}

export interface CotizacionItem {
  id?: string;
  cotizacion_id?: string;
  orden: number;
  cantidad: number;
  descripcion: string;
  imagen_url: string;
  precio_unitario: number;
  medida: string;
  importe: number;
}

export interface CotizacionConItems {
  cotizacion: Cotizacion;
  items: CotizacionItem[];
}

// ---------- Textos exactos de la plantilla de Julio ----------
export const NOTA_DEFAULT =
  'NOTA : En Caso de que se ocupe transeptores y cableado nuevo y corriente se cotizara y tendra costo extra, En dado caso uso de extencion se tendra costo extra. si se ocupa canalizacion para el cable tendra costo extra al igual que las cajas de conexiones para el cableado de las mismas. Esta cotización varía según el Tipo de Cambio, No incluye obra civil, herrería y/o uso de monta carga, Los equipos a configurar deben estar presentes al término de cada instalación. Toda configuración posterior a la instalación, tendrá costo extra.';

export const TERMINOS_DEFAULT =
  'MANDAR MSJ AL NUMERO O CORREO PARA PEDIR SU FACTURA\n' +
  'TÉRMINOS Y CONDICIONES. Esta cotización está diseñada bajo una vigencia establecida. Los precios están sujetos a cambios sin previo aviso. Todos los precios son en la moneda especificada.\n' +
  'En dado caso de seguir con la cotizacion se ocupa el pago de los equipos para pedirlo y el resto ya una vez entregado el proyecto. Disponibilidad y entrega de los equipos dependera de la existencia en sucursales.';

export const ESTADOS: { valor: EstadoCotizacion; etiqueta: string }[] = [
  { valor: 'borrador', etiqueta: 'Borrador' },
  { valor: 'enviada', etiqueta: 'Enviada' },
  { valor: 'aceptada', etiqueta: 'Aceptada' },
  { valor: 'rechazada', etiqueta: 'Rechazada' },
];

// ---------- Formato y fechas ----------
export function formatoMXN(valor: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
  }).format(Number(valor) || 0);
}

/** '2026-12-15' -> '15/12/2026' sin problemas de zona horaria */
export function formatoFecha(iso: string | null | undefined): string {
  if (!iso) return '';
  const [y, m, d] = iso.slice(0, 10).split('-');
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

export function hoyISO(): string {
  const ahora = new Date();
  const local = new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export function sumarDias(iso: string, dias: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const fecha = new Date(y, m - 1, d + dias);
  const mm = String(fecha.getMonth() + 1).padStart(2, '0');
  const dd = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mm}-${dd}`;
}

export function diferenciaDias(desdeISO: string, hastaISO: string): number {
  const a = new Date(`${desdeISO.slice(0, 10)}T00:00:00`).getTime();
  const b = new Date(`${hastaISO.slice(0, 10)}T00:00:00`).getTime();
  return Math.round((b - a) / 86400000);
}

// ---------- Totales ----------
const redondear = (n: number) => Math.round((Number(n) || 0) * 100) / 100;

export function calcularTotales(
  items: Pick<CotizacionItem, 'cantidad' | 'precio_unitario'>[],
  ivaPorcentaje: number,
  envio: number
): { subtotal: number; iva: number; total: number } {
  const subtotal = redondear(
    items.reduce((suma, i) => suma + (Number(i.cantidad) || 0) * (Number(i.precio_unitario) || 0), 0)
  );
  const iva = redondear(subtotal * ((Number(ivaPorcentaje) || 0) / 100));
  const total = redondear(subtotal + iva + (Number(envio) || 0));
  return { subtotal, iva, total };
}

// ---------- Normalización de filas (numeric puede venir como string) ----------
function normalizarCotizacion(row: Record<string, unknown>): Cotizacion {
  return {
    ...(row as unknown as Cotizacion),
    folio: Number(row.folio),
    subtotal: Number(row.subtotal) || 0,
    iva_porcentaje: Number(row.iva_porcentaje) || 0,
    iva: Number(row.iva) || 0,
    envio: Number(row.envio) || 0,
    total: Number(row.total) || 0,
  };
}

function normalizarItem(row: Record<string, unknown>): CotizacionItem {
  return {
    ...(row as unknown as CotizacionItem),
    orden: Number(row.orden) || 0,
    cantidad: Number(row.cantidad) || 0,
    precio_unitario: Number(row.precio_unitario) || 0,
    importe: Number(row.importe) || 0,
  };
}

function asegurarConfigurado() {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase no está configurado. Revisa las variables de entorno de la página.');
  }
}

// ---------- Cotizaciones ----------
export async function listarCotizaciones(): Promise<Cotizacion[]> {
  asegurarConfigurado();
  const { data, error } = await supabase
    .from('cotizaciones')
    .select('*')
    .order('folio', { ascending: false });
  if (error) throw new Error(error.message);
  const cotizaciones = (data || []).map((r) => normalizarCotizacion(r as Record<string, unknown>));

  // Nombre del dueño (el admin ve todas; el ejecutivo solo las suyas)
  const duenos = [...new Set(cotizaciones.map((c) => c.creado_por).filter(Boolean))] as string[];
  if (duenos.length > 0) {
    const { data: perfiles } = await supabase
      .from('perfiles')
      .select('id, nombre, correo')
      .in('id', duenos);
    const mapa = new Map((perfiles || []).map((p) => [p.id as string, (p.nombre || p.correo) as string]));
    cotizaciones.forEach((c) => {
      c.dueno_nombre = c.creado_por ? mapa.get(c.creado_por) : undefined;
    });
  }
  return cotizaciones;
}

export async function obtenerCotizacion(id: string): Promise<CotizacionConItems> {
  asegurarConfigurado();
  const { data, error } = await supabase.from('cotizaciones').select('*').eq('id', id).single();
  if (error) throw new Error(error.message);
  const { data: items, error: errorItems } = await supabase
    .from('cotizacion_items')
    .select('*')
    .eq('cotizacion_id', id)
    .order('orden', { ascending: true });
  if (errorItems) throw new Error(errorItems.message);
  return {
    cotizacion: normalizarCotizacion(data as Record<string, unknown>),
    items: (items || []).map((r) => normalizarItem(r as Record<string, unknown>)),
  };
}

export interface DatosCotizacion {
  id?: string;
  cliente_id: string | null;
  cliente_nombre: string;
  cliente_codigo: string;
  contacto: string;
  telefono: string;
  correo: string;
  ubicacion: string;
  titulo: string;
  nota: string;
  terminos: string;
  fecha: string;
  valida_hasta: string | null;
  iva_porcentaje: number;
  envio: number;
  estado: EstadoCotizacion;
  preparado_por: string;
}

/**
 * Guarda la cotización (nueva o existente) y reemplaza sus renglones.
 * El folio y el token público los genera la base de datos al insertar.
 */
export async function guardarCotizacion(
  datos: DatosCotizacion,
  items: CotizacionItem[],
  usuarioId: string
): Promise<Cotizacion> {
  asegurarConfigurado();
  const totales = calcularTotales(items, datos.iva_porcentaje, datos.envio);
  const fila = {
    cliente_id: datos.cliente_id,
    cliente_nombre: datos.cliente_nombre.trim(),
    cliente_codigo: datos.cliente_codigo.trim(),
    contacto: datos.contacto.trim(),
    telefono: datos.telefono.trim(),
    correo: datos.correo.trim(),
    ubicacion: datos.ubicacion.trim(),
    titulo: datos.titulo.trim(),
    nota: datos.nota,
    terminos: datos.terminos,
    fecha: datos.fecha,
    valida_hasta: datos.valida_hasta,
    subtotal: totales.subtotal,
    iva_porcentaje: datos.iva_porcentaje,
    iva: totales.iva,
    envio: datos.envio,
    total: totales.total,
    estado: datos.estado,
    preparado_por: datos.preparado_por,
    updated_at: new Date().toISOString(),
  };

  let guardada: Cotizacion;
  if (datos.id) {
    const { data, error } = await supabase
      .from('cotizaciones')
      .update(fila)
      .eq('id', datos.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    guardada = normalizarCotizacion(data as Record<string, unknown>);
  } else {
    const { data, error } = await supabase
      .from('cotizaciones')
      .insert({ ...fila, creado_por: usuarioId })
      .select()
      .single();
    if (error) throw new Error(error.message);
    guardada = normalizarCotizacion(data as Record<string, unknown>);
  }

  // Reemplazo completo de renglones
  const { error: errorBorrar } = await supabase
    .from('cotizacion_items')
    .delete()
    .eq('cotizacion_id', guardada.id);
  if (errorBorrar) throw new Error(errorBorrar.message);

  if (items.length > 0) {
    const filas = items.map((item, indice) => ({
      cotizacion_id: guardada.id,
      orden: indice,
      cantidad: Number(item.cantidad) || 0,
      descripcion: item.descripcion.trim(),
      imagen_url: item.imagen_url.trim(),
      precio_unitario: Number(item.precio_unitario) || 0,
      medida: item.medida.trim() || 'PZA',
    }));
    const { error: errorItems } = await supabase.from('cotizacion_items').insert(filas);
    if (errorItems) throw new Error(errorItems.message);
  }

  return guardada;
}

export async function cambiarEstado(id: string, estado: EstadoCotizacion): Promise<void> {
  asegurarConfigurado();
  const { data, error } = await supabase
    .from('cotizaciones')
    .update({ estado, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('id');
  if (error) throw new Error(error.message);
  if (!data || data.length === 0) {
    throw new Error('No se pudo cambiar el estado. Puede que no tengas permiso sobre esta cotización.');
  }
}

export async function borrarCotizacion(id: string): Promise<void> {
  asegurarConfigurado();
  const { data, error } = await supabase.from('cotizaciones').delete().eq('id', id).select('id');
  if (error) throw new Error(error.message);
  if (!data || data.length === 0) {
    throw new Error(
      'No se borró. El ejecutivo solo puede borrar sus borradores; una cotización enviada solo la borra el admin.'
    );
  }
}

// ---------- Clientes ----------
export async function buscarClientes(texto: string): Promise<Cliente[]> {
  asegurarConfigurado();
  let consulta = supabase.from('clientes').select('*').order('nombre').limit(10);
  if (texto.trim()) consulta = consulta.ilike('nombre', `%${texto.trim()}%`);
  const { data, error } = await consulta;
  if (error) throw new Error(error.message);
  return (data || []) as Cliente[];
}

export async function guardarCliente(
  cliente: Omit<Cliente, 'id' | 'created_at'> & { id?: string },
  usuarioId: string
): Promise<Cliente> {
  asegurarConfigurado();
  const fila = {
    codigo: cliente.codigo.trim(),
    nombre: cliente.nombre.trim(),
    contacto: cliente.contacto.trim(),
    telefono: cliente.telefono.trim(),
    correo: cliente.correo.trim(),
    ubicacion: cliente.ubicacion.trim(),
  };
  if (cliente.id) {
    const { data, error } = await supabase
      .from('clientes')
      .update(fila)
      .eq('id', cliente.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Cliente;
  }
  const { data, error } = await supabase
    .from('clientes')
    .insert({ ...fila, creado_por: usuarioId })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as Cliente;
}

// ---------- Perfiles (admin) ----------
export async function listarPerfiles(): Promise<Perfil[]> {
  asegurarConfigurado();
  const { data, error } = await supabase.from('perfiles').select('*').order('created_at');
  if (error) throw new Error(error.message);
  return (data || []) as Perfil[];
}

export async function actualizarPerfil(
  id: string,
  cambios: Pick<Perfil, 'nombre' | 'telefono' | 'rol' | 'activo'>
): Promise<void> {
  asegurarConfigurado();
  const { data, error } = await supabase
    .from('perfiles')
    .update(cambios)
    .eq('id', id)
    .select('id');
  if (error) throw new Error(error.message);
  if (!data || data.length === 0) throw new Error('No se pudo guardar. Solo el admin puede editar perfiles.');
}

// ---------- Link público ----------
export function linkPublico(token: string): string {
  const base = import.meta.env.BASE_URL || '/';
  return `${window.location.origin}${base}cotizacion/${token}`;
}

export async function obtenerCotizacionPublica(token: string): Promise<CotizacionConItems | null> {
  asegurarConfigurado();
  const { data, error } = await supabase.rpc('obtener_cotizacion_publica', { p_token: token });
  if (error) throw new Error(error.message);
  if (!data) return null;
  const resultado = data as { cotizacion: Record<string, unknown>; items: Record<string, unknown>[] };
  return {
    cotizacion: normalizarCotizacion(resultado.cotizacion),
    items: (resultado.items || []).map(normalizarItem),
  };
}
