// TALLER EL ARBOLITO — Socio de Skylinks
// Ruta: /nuestros-socios/el-arbolito
// Electricidad, herrería, infraestructura y construcción, con galería de trabajos.

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Building2,
  DoorOpen,
  Facebook,
  Instagram,
  Phone,
  Hammer,
  Lightbulb,
  PaintRoller,
  MapPin,
  MessageCircle,
  X,
  Zap,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import {
  CONTACTO_EL_ARBOLITO,
  FILTROS_GALERIA,
  GALERIA_EL_ARBOLITO,
  enlaceWhatsApp,
  type FotoTrabajo,
} from '../lib/socios';

const SERVICIOS = [
  {
    icono: Zap,
    titulo: 'Trabajos eléctricos',
    descripcion:
      'Instalaciones eléctricas, iluminación, tableros, contactos y corrección de fallas para casas y negocios.',
  },
  {
    icono: Lightbulb,
    titulo: 'Iluminación y luminarias',
    descripcion:
      'Instalación de luminarias para casas, negocios y naves industriales: iluminación interior y exterior, canalización y adecuación de techos altos con andamio.',
  },
  {
    icono: PaintRoller,
    titulo: 'Pintura y restauración de herrería',
    descripcion:
      'Revivimos el estado de tus puertas y de cualquier herrería con pintura: preparación de la superficie, pintura con pistola y acabado como nuevo, sin cambiar la puerta.',
  },
  {
    icono: Hammer,
    titulo: 'Herrería',
    descripcion:
      'Escaleras, barandales, rejas, portones y estructuras metálicas fabricadas e instaladas a la medida.',
  },
  {
    icono: DoorOpen,
    titulo: 'Puertas, techos e infraestructura',
    descripcion:
      'Diseño de infraestructura: puertas metálicas, techos, pérgolas, malla sombra y cubiertas para terrazas y áreas sociales.',
  },
  {
    icono: Building2,
    titulo: 'Construcción',
    descripcion:
      'Trabajos de construcción y remodelación, estructuras y adecuaciones para tu casa o negocio.',
  },
];

export default function ElArbolito() {
  const [filtro, setFiltro] = useState<(typeof FILTROS_GALERIA)[number]>('Todos');
  const [fotoAbierta, setFotoAbierta] = useState<FotoTrabajo | null>(null);

  const fotos = useMemo(
    () =>
      filtro === 'Todos'
        ? GALERIA_EL_ARBOLITO
        : GALERIA_EL_ARBOLITO.filter((f) => f.categoria === filtro),
    [filtro],
  );

  const cotizar = enlaceWhatsApp(
    'Hola, quiero cotizar un trabajo con Taller El Arbolito, socio de Skylinks.',
  );

  return (
    <div className="min-h-screen bg-ink text-paper overflow-x-hidden">
      <div className="noise-overlay" />
      <Navbar />

      <header className="relative pt-24 md:pt-28">
        <div className="container mx-auto px-4">
          <Link
            to="/nuestros-socios"
            className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-lime transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Nuestros Socios
          </Link>

          <div className="grid items-center gap-8 lg:grid-cols-2 pb-12 md:pb-16">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center gap-4 mb-5">
                <img
                  src="/socios/el-arbolito/logo-taller-el-arbolito.jpg"
                  alt="Logo de Taller El Arbolito"
                  className="h-20 w-20 md:h-24 md:w-24 rounded-full border-2 border-lime/60 object-cover"
                />
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-wider text-lime mb-1">
                    Socio de Skylinks
                  </p>
                  <h1 className="font-display font-extrabold text-4xl md:text-5xl text-white leading-tight">
                    Taller <span className="text-lime">El Arbolito</span>
                  </h1>
                </div>
              </div>
              <p className="text-zinc-400 text-base md:text-lg leading-relaxed mb-6">
                Electricidad, iluminación, herrería, diseño de infraestructura y
                construcción. Puertas, techos, pérgolas, escaleras y estructuras
                metálicas a la medida, y pintura para revivir tus puertas y tu
                herrería.
              </p>
              <p className="text-zinc-400 leading-relaxed mb-6">
                Cada trabajo se hace a la medida del lugar: se mide en sitio, se
                fabrica la estructura o la puerta, se instala y se deja con su
                acabado. Y si tu puerta o tu herrería ya se ve cansada, también la
                revivimos con pintura para que vuelva a verse como nueva.
              </p>
              <p className="inline-flex items-center gap-1.5 text-sm text-zinc-500 mb-8">
                <MapPin className="w-4 h-4" />
                Guaymas y San Carlos, Sonora
              </p>
              <div>
                <a
                  href={cotizar}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-lime px-6 py-3 font-semibold text-black transition-transform hover:-translate-y-0.5"
                >
                  <MessageCircle className="w-5 h-5" />
                  Cotizar por WhatsApp
                </a>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="overflow-hidden rounded-3xl border border-white/10"
            >
              <img
                src="/socios/el-arbolito/terraza-techo-iluminacion.jpg"
                alt="Techo de terraza con iluminación instalado por Taller El Arbolito"
                className="aspect-[4/3] w-full object-cover"
              />
            </motion.div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 pb-20">
        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 mb-16">
          {SERVICIOS.map((servicio) => (
            <article
              key={servicio.titulo}
              className="rounded-2xl border border-white/10 bg-surface p-6 transition-colors hover:border-lime/40"
            >
              <servicio.icono className="w-8 h-8 text-lime mb-4" />
              <h2 className="font-display font-bold text-lg text-white mb-2">{servicio.titulo}</h2>
              <p className="text-zinc-400 text-sm leading-relaxed">{servicio.descripcion}</p>
            </article>
          ))}
        </section>

        <section className="mb-16">
          <h2 className="font-display font-extrabold text-3xl md:text-4xl text-white mb-3">
            Trabajos <span className="text-lime">realizados</span>
          </h2>
          <p className="text-zinc-400 mb-6">Toca una foto para verla en grande.</p>

          <div className="flex flex-wrap gap-2 mb-8">
            {FILTROS_GALERIA.map((opcion) => (
              <button
                key={opcion}
                type="button"
                onClick={() => setFiltro(opcion)}
                className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                  filtro === opcion
                    ? 'border-lime bg-lime font-semibold text-black'
                    : 'border-white/10 bg-white/5 text-zinc-300 hover:border-lime/50 hover:text-lime'
                }`}
              >
                {opcion}
              </button>
            ))}
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {fotos.map((foto) => (
              <button
                key={foto.src}
                type="button"
                onClick={() => setFotoAbierta(foto)}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-surface text-left transition-all duration-300 hover:-translate-y-1 hover:border-lime/50"
              >
                <span className="block aspect-[4/3] overflow-hidden bg-black">
                  <img
                    src={foto.src}
                    alt={foto.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </span>
                <span className="block p-5">
                  <span className="block text-[11px] font-mono uppercase tracking-wider text-lime mb-1.5">
                    {foto.categoria}
                  </span>
                  <span className="block font-display font-bold text-white mb-2">{foto.titulo}</span>
                  <span className="block text-sm leading-relaxed text-zinc-400">
                    {foto.descripcion}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="mb-8 rounded-3xl border border-white/10 bg-surface p-7 md:p-10">
          <div className="flex flex-col gap-7 md:flex-row md:items-center">
            <img
              src="/socios/el-arbolito/logo-taller-el-arbolito.jpg"
              alt="Logo de Taller El Arbolito"
              className="h-28 w-28 shrink-0 rounded-full border-2 border-lime/60 object-cover"
            />
            <div className="flex-1">
              <p className="text-[11px] font-mono uppercase tracking-wider text-lime mb-2">
                Contáctanos
              </p>
              <h2 className="font-display font-extrabold text-2xl md:text-3xl text-white mb-2">
                Taller El Arbolito
              </h2>
              <p className="text-zinc-400 leading-relaxed mb-6">
                Cuéntanos qué necesitas —una puerta, un techo, luminarias o revivir
                tu herrería con pintura— y te cotizamos. Atendemos en Guaymas y
                San Carlos, Sonora.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={`tel:+52${CONTACTO_EL_ARBOLITO.telefono}`}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-lime/60 hover:text-lime"
                >
                  <Phone className="w-4 h-4" />
                  {CONTACTO_EL_ARBOLITO.telefonoVisible}
                </a>
                <a
                  href={cotizar}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-lime px-5 py-2.5 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp
                </a>
                <a
                  href={CONTACTO_EL_ARBOLITO.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-lime/60 hover:text-lime"
                >
                  <Facebook className="w-4 h-4" />
                  Facebook
                </a>
                <a
                  href={CONTACTO_EL_ARBOLITO.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-lime/60 hover:text-lime"
                >
                  <Instagram className="w-4 h-4" />
                  Instagram
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-lime/30 bg-lime/5 p-7 md:p-10">
          <h2 className="font-display font-extrabold text-2xl md:text-3xl text-white mb-3">
            Skylinks + Taller El Arbolito
          </h2>
          <p className="text-zinc-400 leading-relaxed max-w-3xl mb-7">
            Un solo proyecto, dos especialistas: El Arbolito se encarga de la
            electricidad, la herrería y la construcción, y Skylinks de las cámaras,
            las redes y la tecnología. Ideal para casas, restaurantes y negocios que
            quieren todo resuelto sin andar buscando a cada proveedor por separado.
          </p>
          <a
            href={cotizar}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-lime px-6 py-3 font-semibold text-black transition-transform hover:-translate-y-0.5"
          >
            <MessageCircle className="w-5 h-5" />
            Pedir cotización
          </a>
        </section>
      </main>

      {fotoAbierta && (
        <div
          className="fixed inset-0 z-[60] grid place-items-center bg-black/90 p-4"
          onClick={() => setFotoAbierta(null)}
          role="dialog"
          aria-label={fotoAbierta.titulo}
        >
          <button
            type="button"
            aria-label="Cerrar foto"
            className="absolute right-4 top-4 rounded-full border border-white/20 bg-white/10 p-2 text-white"
            onClick={() => setFotoAbierta(null)}
          >
            <X className="w-6 h-6" />
          </button>
          <figure className="max-h-full" onClick={(e) => e.stopPropagation()}>
            <img
              src={fotoAbierta.src}
              alt={fotoAbierta.alt}
              className="max-h-[82vh] w-auto rounded-2xl object-contain"
            />
            <figcaption className="mt-4 max-w-2xl text-center">
              <span className="block font-display font-bold text-white">
                {fotoAbierta.titulo} · {fotoAbierta.categoria}
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-zinc-300">
                {fotoAbierta.descripcion}
              </span>
            </figcaption>
          </figure>
        </div>
      )}

      <Footer />
    </div>
  );
}
