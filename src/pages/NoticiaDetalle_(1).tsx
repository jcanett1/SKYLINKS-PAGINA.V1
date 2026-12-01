// NOTICIA DETALLE — Skylinks v1.1 (con imagen)
// Ruta: /noticias-tecnologicas/:slug

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Clock,
  ExternalLink,
  Zap,
  Share2,
  Bot,
  Cpu,
  Shield,
  Code2,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  obtenerNoticiaPorSlug,
  obtenerNoticias,
  formatearFecha,
  type CategoriaNoticia,
  type Noticia,
} from '../lib/noticias';

const ICONO_CATEGORIA: Record<CategoriaNoticia, typeof Bot> = {
  'Inteligencia Artificial': Bot,
  Software: Code2,
  Informática: Cpu,
  Ciberseguridad: Shield,
};

export default function NoticiaDetalle() {
  const { slug } = useParams<{ slug: string }>();
  const [noticia, setNoticia] = useState<Noticia | null>(null);
  const [relacionadas, setRelacionadas] = useState<Noticia[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setCargando(true);
    Promise.all([obtenerNoticiaPorSlug(slug), obtenerNoticias()]).then(([n, todas]) => {
      setNoticia(n);
      setRelacionadas(
        todas.filter((t) => t.slug !== slug && n && t.categoria === n.categoria).slice(0, 3),
      );
      setCargando(false);
    });
  }, [slug]);

  if (cargando) {
    return (
      <div className="min-h-screen bg-ink text-paper">
        <Navbar />
        <div className="container mx-auto px-4 pt-32 pb-24 text-zinc-400">Cargando noticia…</div>
        <Footer />
      </div>
    );
  }

  if (!noticia) {
    return (
      <div className="min-h-screen bg-ink text-paper">
        <Navbar />
        <div className="container mx-auto px-4 pt-32 pb-24">
          <h1 className="font-display font-bold text-3xl text-white mb-4">Noticia no encontrada</h1>
          <Link to="/noticias-tecnologicas" className="text-cyan hover:underline">
            ← Volver a Noticias Tecnológicas
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const Icono = ICONO_CATEGORIA[noticia.categoria];
  const urlCompartir = `https://wa.me/?text=${encodeURIComponent(
    `${noticia.titulo} — Skylinks Noticias Tecnológicas: https://skylinks.com.mx/noticias-tecnologicas/${noticia.slug}`,
  )}`;

  return (
    <div className="min-h-screen bg-ink text-paper overflow-x-hidden">
      <div className="noise-overlay" />
      <Navbar />
      <main className="container mx-auto px-4 pt-28 md:pt-32 pb-24 max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <Link
            to="/noticias-tecnologicas"
            className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-cyan mb-8"
          >
            <ArrowLeft className="w-4 h-4" /> Todas las noticias
          </Link>

          <div className="flex flex-wrap items-center gap-3 mb-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan/30 bg-cyan/10 px-3 py-1 text-[11px] font-mono uppercase tracking-wider text-cyan">
              <Icono className="w-3.5 h-3.5" />
              {noticia.categoria}
            </span>
            {noticia.urgente && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-black">
                <Zap className="w-3.5 h-3.5" /> Urgente
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500 font-mono">
              <Clock className="w-3.5 h-3.5" />
              {formatearFecha(noticia.fecha_publicacion)}
            </span>
          </div>

          {noticia.imagen_url && (
            <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-white/10 bg-black mb-8">
              <img
                src={noticia.imagen_url}
                alt={noticia.titulo}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <h1 className="font-display font-black tracking-tight text-white leading-[1.05] text-3xl sm:text-4xl lg:text-5xl mb-6">
            {noticia.titulo}
          </h1>
          <p className="text-lg text-zinc-300 leading-relaxed mb-8">{noticia.resumen}</p>

          <div className="space-y-5 text-zinc-300 leading-relaxed text-base md:text-lg border-t border-white/10 pt-8">
            {noticia.contenido.split('\n').map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          <div className="mt-10 flex flex-col sm:flex-row gap-3">
            <a
              href={noticia.fuente_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-medium text-white hover:border-cyan hover:text-cyan"
            >
              Ver fuente original: {noticia.fuente_nombre}
              <ExternalLink className="w-4 h-4" />
            </a>
            <a
              href={urlCompartir}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-lime text-black px-6 py-3 text-sm font-semibold hover:opacity-90"
            >
              <Share2 className="w-4 h-4" /> Compartir por WhatsApp
            </a>
          </div>

          {relacionadas.length > 0 && (
            <section className="mt-16">
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-cyan mb-4">
                // También te puede interesar
              </p>
              <div className="space-y-3">
                {relacionadas.map((r) => (
                  <Link
                    key={r.id}
                    to={`/noticias-tecnologicas/${r.slug}`}
                    className="block rounded-2xl border border-white/10 bg-surface p-5 hover:border-cyan/40 transition-colors"
                  >
                    <span className="text-[11px] font-mono uppercase tracking-wider text-cyan">
                      {r.categoria} · {formatearFecha(r.fecha_publicacion)}
                    </span>
                    <h3 className="font-display font-bold text-white mt-2">{r.titulo}</h3>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </motion.div>
      </main>
      <Footer />
    </div>
  );
}
