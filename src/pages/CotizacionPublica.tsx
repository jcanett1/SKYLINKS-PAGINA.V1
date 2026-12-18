import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Download, MessageCircle } from 'lucide-react';
import {
  CotizacionConItems,
  obtenerCotizacionPublica,
  formatoMXN,
  formatoFecha,
} from '../lib/cotizaciones';
import { descargarCotizacionPdf } from '../lib/cotizacionPdf';
import LogoImage from '../components/LogoImage';

// Vista del cliente: se abre con el link privado, sin cuenta.
// Solo muestra la cotización de ese token (RPC en Supabase).
export default function CotizacionPublica() {
  const { token } = useParams();
  const [datos, setDatos] = useState<CotizacionConItems | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [descargando, setDescargando] = useState(false);

  useEffect(() => {
    (async () => {
      if (!token) {
        setError('Este link no es válido. Pide a Skylinks que te lo reenvíe.');
        setCargando(false);
        return;
      }
      try {
        const resultado = await obtenerCotizacionPublica(token);
        if (!resultado) {
          setError('Esta cotización no existe o el link ya no es válido. Pide a Skylinks que te lo reenvíe.');
        } else {
          setDatos(resultado);
        }
      } catch {
        setError('No se pudo cargar la cotización. Revisa tu conexión e intenta de nuevo.');
      } finally {
        setCargando(false);
      }
    })();
  }, [token]);

  if (cargando) {
    return (
      <div className="min-h-screen bg-ink text-paper flex items-center justify-center">
        <p className="text-muted text-sm font-mono uppercase tracking-wider">Cargando cotización…</p>
      </div>
    );
  }

  if (error || !datos) {
    return (
      <div className="min-h-screen bg-ink text-paper flex items-center justify-center px-4">
        <div className="max-w-md text-center">
          <LogoImage src="/image.png" className="w-12 h-12 object-contain mx-auto mb-4" />
          <h1 className="font-display text-2xl font-bold mb-3">Cotización no disponible</h1>
          <p className="text-muted text-sm">{error}</p>
          <Link to="/" className="inline-block mt-6 text-cyan text-sm hover:underline">
            Ir a skylinks.com.mx
          </Link>
        </div>
      </div>
    );
  }

  const { cotizacion, items } = datos;
  const lineasTerminos = (cotizacion.terminos || '').split('\n');

  const descargar = async () => {
    setDescargando(true);
    try {
      await descargarCotizacionPdf(cotizacion, items);
    } finally {
      setDescargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink text-paper px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex flex-wrap gap-2 mb-5">
          <button
            onClick={descargar}
            disabled={descargando}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-cyan text-black text-sm font-semibold hover:opacity-90 disabled:opacity-50"
          >
            <Download className="w-4 h-4" /> {descargando ? 'Generando…' : 'Descargar PDF'}
          </button>
          <a
            href={`https://wa.me/526221225103?text=${encodeURIComponent(
              `Hola Skylinks, tengo una pregunta sobre mi cotización n.º ${cotizacion.folio}.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/15 text-sm text-zinc-200 hover:border-lime/60 hover:text-lime"
          >
            <MessageCircle className="w-4 h-4" /> Preguntar por WhatsApp
          </a>
        </div>

        {/* Hoja tipo plantilla */}
        <article className="bg-white text-[#12212b] rounded-2xl p-5 sm:p-8 shadow-2xl">
          <header className="flex flex-wrap justify-between gap-4 border-b-2 border-[#12212b] pb-4">
            <div>
              <p className="font-display font-extrabold tracking-[0.25em] text-lg">SKYLINKS</p>
              <p className="text-[10px] tracking-[0.2em] text-zinc-500">
                TELECOMUNICACIONES VOZ &amp; DATOS
              </p>
            </div>
            <div className="text-right">
              <p className="font-display font-extrabold text-3xl">COTIZACIÓN</p>
              <p className="text-xs text-zinc-500">SkyLinks Telecomunicaciones</p>
            </div>
          </header>

          <div className="flex flex-wrap justify-between gap-4 mt-5 text-sm">
            <div className="leading-relaxed">
              <p className="font-bold">SKYLINKS TELECOMUNICACIONES VOZ &amp; DATOS</p>
              <p className="text-zinc-600">
                Guaymas, Sonora 85424
                <br />
                TEL: 622-122-5103
                <br />
                CORREO: skylinksonora@gmail.com
                <br />
                WEB: www.skylinks.com.mx
              </p>
              <p className="mt-3 leading-relaxed">
                <strong>CLIENTE: {cotizacion.cliente_nombre}</strong>
                {cotizacion.contacto && (
                  <>
                    <br />
                    <strong>CONTACTO:</strong> {cotizacion.contacto}
                  </>
                )}
                {cotizacion.telefono && (
                  <>
                    <br />
                    <strong>TEL:</strong> {cotizacion.telefono}
                  </>
                )}
                <br />
                <strong>CORREO:</strong> {cotizacion.correo || 'N/A'}
                {cotizacion.ubicacion && (
                  <>
                    <br />
                    <strong>UBICACIÓN:</strong> {cotizacion.ubicacion}
                  </>
                )}
              </p>
            </div>
            <div className="text-right leading-relaxed">
              <p>
                <strong>Fecha:</strong> {formatoFecha(cotizacion.fecha)}
              </p>
              <p>
                <strong>Cotización n.º:</strong> {cotizacion.folio}
              </p>
              {cotizacion.cliente_codigo && (
                <p>
                  <strong>Id. del cliente:</strong> {cotizacion.cliente_codigo}
                </p>
              )}
              {cotizacion.valida_hasta && (
                <p>
                  <strong>Cotización válida hasta:</strong> {formatoFecha(cotizacion.valida_hasta)}
                </p>
              )}
              {cotizacion.preparado_por && (
                <p className="mt-2">
                  <strong>Preparado por:</strong> {cotizacion.preparado_por}
                </p>
              )}
            </div>
          </div>

          {cotizacion.titulo && (
            <p className="mt-5 rounded-lg bg-[#eef3f7] border-l-4 border-[#12212b] px-4 py-3 font-bold text-sm">
              COTIZACIÓN: {cotizacion.titulo.toUpperCase()}
            </p>
          )}

          {cotizacion.nota.trim() && (
            <p className="mt-4 rounded-xl bg-[#0e4d6e] text-white px-4 py-3 text-xs leading-relaxed font-semibold">
              {cotizacion.nota}
            </p>
          )}

          <div className="overflow-x-auto mt-5">
            <table className="w-full text-sm border-collapse min-w-[560px]">
              <thead>
                <tr className="bg-[#0b3b54] text-white text-xs">
                  <th className="px-3 py-2.5 text-center font-bold">CANTIDAD</th>
                  <th className="px-3 py-2.5 text-left font-bold">DESCRIPCION</th>
                  <th className="px-3 py-2.5 text-center font-bold">PRODUCTO</th>
                  <th className="px-3 py-2.5 text-center font-bold">PRECIO POR UNIDAD</th>
                  <th className="px-3 py-2.5 text-center font-bold">MEDIDA</th>
                  <th className="px-3 py-2.5 text-center font-bold">IMPORTE</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, indice) => (
                  <tr key={item.id || indice} className="border-b border-zinc-200">
                    <td className="px-3 py-3 text-center font-bold">{item.cantidad}</td>
                    <td className="px-3 py-3">{item.descripcion}</td>
                    <td className="px-3 py-3 text-center">
                      {item.imagen_url ? (
                        <img
                          src={item.imagen_url}
                          alt=""
                          className="w-12 h-12 object-contain mx-auto"
                        />
                      ) : (
                        <span className="text-zinc-300">—</span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-right">{formatoMXN(item.precio_unitario)}</td>
                    <td className="px-3 py-3 text-center">{item.medida}</td>
                    <td className="px-3 py-3 text-right">
                      {formatoMXN(item.cantidad * item.precio_unitario)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap gap-6 mt-6">
            <div className="flex-1 min-w-[240px] text-xs leading-relaxed text-zinc-600">
              {lineasTerminos.map((linea, i) => (
                <p key={i} className={i === 0 ? 'font-bold text-[#12212b] mb-1' : 'mb-2'}>
                  {linea}
                </p>
              ))}
            </div>
            <dl className="w-64 text-sm border border-zinc-300">
              <div className="flex justify-between px-3 py-2.5 border-b border-zinc-200">
                <dt className="font-bold bg-[#eef3f7] -mx-3 -my-2.5 px-3 py-2.5 w-24">SUBTOTAL</dt>
                <dd>{formatoMXN(cotizacion.subtotal)}</dd>
              </div>
              <div className="flex justify-between px-3 py-2.5 border-b border-zinc-200">
                <dt className="font-bold bg-[#eef3f7] -mx-3 -my-2.5 px-3 py-2.5 w-24">I.V.A</dt>
                <dd>{formatoMXN(cotizacion.iva)}</dd>
              </div>
              <div className="flex justify-between px-3 py-2.5 border-b border-zinc-200">
                <dt className="font-bold bg-[#eef3f7] -mx-3 -my-2.5 px-3 py-2.5 w-24">ENVÍO</dt>
                <dd>{cotizacion.envio > 0 ? formatoMXN(cotizacion.envio) : '-'}</dd>
              </div>
              <div className="flex justify-between px-3 py-2.5 bg-[#e2ebf2] font-bold">
                <dt>TOTAL</dt>
                <dd>{formatoMXN(cotizacion.total)}</dd>
              </div>
            </dl>
          </div>

          {/* Pie fijo */}
          <footer className="mt-8 border-t border-zinc-200 pt-5 text-sm">
            <div className="flex flex-wrap justify-between gap-3">
              <div className="leading-relaxed">
                <p className="text-zinc-600">
                  Si tienes alguna pregunta sobre este presupuesto, ponte en contacto con:
                </p>
                <p className="font-bold">Gracias por tu confianza. ING. JULIO CANETT</p>
                <p className="text-zinc-600">ENCARGADO DE SKYLINKS — TEL: 622-122-5103</p>
              </div>
              <p className="italic text-zinc-500">Gracias por tu confianza.</p>
            </div>
            <div className="border-t-2 border-[#12212b] mt-5 pt-4 text-center">
              <p className="text-[10px] tracking-[0.3em] text-zinc-500 mb-2">
                MARCAS ASOCIADAS &amp; EQUIPAMIENTO HOMOLOGADO
              </p>
              <p className="font-bold text-[13px] leading-7">
                <span className="text-[#d71920] mx-1.5">HIKVISION</span>
                <span className="text-[#0099d8] mx-1.5">EZVIZ</span>
                <span className="text-[#d71920] italic mx-1.5">GT</span>
                <span className="text-[#2456a6] mx-1.5">Ubiquiti</span>
                <span className="text-zinc-500 mx-1.5">GRANDSTREAM</span>
                <span className="text-[#e08a00] italic mx-1.5">Soft Restaurant</span>
                <span className="text-[#00a99d] mx-1.5">tp-link</span>
                <span className="mx-1.5">PANDUIT</span>
                <span className="text-[#2456a6] mx-1.5">Allied Telesis</span>
                <span className="text-[#d71920] mx-1.5">dahua</span>
                <span className="text-[#2456a6] italic mx-1.5">SYSCOM</span>
                <br />
                <span className="text-[#0099d8] mx-1.5">TVC en Línea</span>
                <span className="text-[#d71920] italic mx-1.5">Ruijie</span>
                <span className="text-[#2456a6] mx-1.5">BAMA</span>
                <span className="text-[#d71920] mx-1.5">ALTAI</span>
              </p>
            </div>
          </footer>
        </article>

        <p className="text-center text-sm text-muted mt-6">
          <Link to="/" className="hover:text-cyan">
            skylinks.com.mx
          </Link>{' '}
          · Guaymas y San Carlos, Sonora
        </p>
      </div>
    </div>
  );
}
