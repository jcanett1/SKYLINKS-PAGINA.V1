// NOTICIAS TECNOLÓGICAS — Skylinks v1.1 (con imágenes)
// Ruta: /noticias-tecnologicas
// Lista con filtros por categoría, buscador, etiqueta URGENTE y detalle al tocar una tarjeta.
// Lee de Supabase (tabla noticias_tecnologicas) y si aún no hay tabla, usa la semilla local.

import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Newspaper,
  Search,
  Clock,
  ArrowUpRight,
  Zap,
  Bot,
  Cpu,
  Shield,
  Code2,
  ExternalLink,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  CATEGORIAS,
  NOTICIAS_SEMILLA,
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

function TarjetaNoticia({ noticia, destacada }: { noticia: Noticia; destacada?: boolean }) {
  const Icono = ICONO_CATEGORIA[noticia.categoria];
  return (
    <Link
      to={`/noticias-tecnologicas/${noticia.slug}`}
      className={`group block h-full overflow-hidden rounded-2xl border bg-surface transition-all duration-300 hover:-translate-y-1 ${
        destacada
          ? 'border-amber/50 hover:border-amber'
          : 'border-white/10 hover:border-cyan/40'
      }`}
    >
      {noticia.imagen_url ? (
        <div className="relative aspect-[16/9] overflow-hidden bg-black">
          <img
            src={noticia.imagen_url}
            alt={noticia.titulo}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={(e) => {
              (e.currentTarget.parentElement as HTMLElement).style.display = 'none';
            }}
          />
          {noticia.urgente && (
            <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-amber px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-black">
              <Zap className="w-3.5 h-3.5" />
              Urgente
            </span>
          )}
        </div>
      ) : (
        <div className="relative aspect-[16/9] bg-gradient-to-br from-cyan/20 via-surface to-black grid place-items-center">
          <Icono className="w-10 h-10 text-cyan/60" />
        </div>
      )}
      <div className="p-6 md:p-7">
      <div className="flex items-start justify-between gap-3 mb-4">
        <span className="inline-flex items-center gap-2 rounded-full border border-cyan/30 bg-cyan/10 px-3 py-1 text-[11px] font-mono uppercase tracking-wider text-cyan">
          <Icono className="w-3.5 h-3.5" />
          {noticia.categoria}
        </span>
        {noticia.urgente && !noticia.imagen_url && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-black">
            <Zap className="w-3.5 h-3.5" />
            Urgente
          </span>
        )}
      </div>
      <h3 className="font-display font-bold text-lg md:text-xl text-white leading-snug mb-3 group-hover:text-cyan transition-colors duration-300">
        {noticia.titulo}
      </h3>
      <p className="text-zinc-400 text-sm leading-relaxed line-clamp-3 mb-5">{noticia.resumen}</p>
      <div className="flex items-center justify-between text-xs text-zinc-500">
        <span className="inline-flex items-center gap-1.5 font-mono">
          <Clock className="w-3.5 h-3.5" />
          {formatearFecha(noticia.fecha_publicacion)}
        </span>
        <span className="inline-flex items-center gap-1 font-medium text-zinc-300 group-hover:text-cyan">
          Leer
          <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </span>
      </div>
      <p className="mt-3 text-[11px] font-mono text-zinc-600">Fuente: {noticia.fuente_nombre}</p>
      </div>
    </Link>
  );
}

export default function NoticiasTecnologicas() {
  const [noticias, setNoticias] = useState<Noticia[]>(NOTICIAS_SEMILLA);
  const [categoria, setCategoria] = useState<(typeof CATEGORIAS)[number]>('Todos');
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    obtenerNoticias().then(setNoticias);
  }, []);

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return noticias.filter((n) => {
      const okCat = categoria === 'Todos' || n.categoria === categoria;
      const okQ =
        !q ||
        n.titulo.toLowerCase().includes(q) ||
        n.resumen.toLowerCase().includes(q) ||
        n.contenido.toLowerCase().includes(q);
      return okCat && okQ;
    });
  }, [noticias, categoria, busqueda]);

  const urgentes = filtradas.filter((n) => n.urgente);
  const resto = filtradas.filter((n) => !n.urgente);

  return (
    <div className="min-h-screen bg-ink text-paper overflow-x-hidden">
      <div className="noise-overlay" />
      <Navbar />

      <header className="relative pt-28 md:pt-32 pb-10 md:pb-14">
        <div className="container mx-auto px-4">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="font-mono text-[11px] md:text-xs uppercase tracking-[0.25em] text-cyan mb-4 flex items-center gap-3"
          >
            <span className="inline-block w-2 h-2 rounded-full bg-cyan animate-pulse" />
            Skylinks · Noticias Tecnológicas · Guaymas y San Carlos
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-display font-black tracking-tight text-white leading-[0.98] text-4xl sm:text-5xl lg:text-6xl max-w-3xl"
          >
            Noticias Tecnológicas
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-5 max-w-2xl text-base md:text-lg text-zinc-300 leading-relaxed"
          >
            Informática, inteligencia artificial y software, explicado en español y con su
            fuente. Lo urgente sale arriba. Se actualiza todos los días.
          </motion.p>

          <div className="mt-8 flex flex-col md:flex-row gap-3 md:items-center">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar: IA, ciberseguridad, software…"
                className="w-full bg-black border border-white/15 rounded-full pl-11 pr-4 py-3 text-sm text-white placeholder:text-zinc-600 outline-none focus:border-cyan transition-colors"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIAS.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategoria(c)}
                  className={`rounded-full px-4 py-2 text-xs font-medium border transition-colors duration-200 ${
                    categoria === c
                      ? 'bg-cyan text-black border-cyan font-semibold'
                      : 'border-white/15 text-zinc-300 hover:border-cyan hover:text-cyan'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 pb-24">
        {filtradas.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-surface p-10 text-center">
            <Newspaper className="w-8 h-8 text-cyan mx-auto mb-4" />
            <p className="text-white font-display font-bold text-xl mb-2">No hay noticias con ese filtro</p>
            <p className="text-zinc-400 text-sm">Prueba otra categoría o borra la búsqueda.</p>
            <button
              onClick={() => {
                setCategoria('Todos');
                setBusqueda('');
              }}
              className="mt-5 rounded-full bg-cyan text-black font-semibold text-sm px-5 py-2.5"
            >
              Ver todas
            </button>
          </div>
        ) : (
          <>
            {urgentes.length > 0 && (
              <section className="mb-10">
                <p className="font-mono text-xs uppercase tracking-[0.25em] text-amber mb-4 flex items-center gap-2">
                  <Zap className="w-4 h-4" /> Urgente / En vivo
                </p>
                <div className="grid md:grid-cols-2 gap-4 md:gap-5">
                  {urgentes.map((n) => (
                    <TarjetaNoticia key={n.id} noticia={n} destacada />
                  ))}
                </div>
              </section>
            )}
            <section>
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-cyan mb-4">
                // Todas las noticias
              </p>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
                {resto.map((n) => (
                  <TarjetaNoticia key={n.id} noticia={n} />
                ))}
              </div>
            </section>
          </>
        )}

        <div className="mt-14 rounded-2xl border border-white/10 bg-surface p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-5 justify-between">
          <div>
            <h2 className="font-display font-bold text-xl text-white mb-2">
              ¿Te llegó una noticia urgente?
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed max-w-xl">
              Mándanos el enlace por WhatsApp y la revisamos antes de publicarla. Solo
              publicamos noticias con fuente verificada.
            </p>
          </div>
          <a
            href="https://wa.me/526221225103?text=Hola%20Skylinks%2C%20te%20paso%20una%20noticia%20tecnol%C3%B3gica%20urgente"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 bg-lime text-black font-semibold rounded-full px-6 py-3 text-sm whitespace-nowrap hover:opacity-90"
          >
            Enviar por WhatsApp <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </main>

      <Footer />
    </div>
  );
}
