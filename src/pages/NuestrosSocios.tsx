// NUESTROS SOCIOS — Skylinks
// Ruta: /nuestros-socios
// Directorio de socios: cada socio es una tarjeta que lleva a su página.

import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, MapPin, Users } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { SOCIOS } from '../lib/socios';

export default function NuestrosSocios() {
  return (
    <div className="min-h-screen bg-ink text-paper overflow-x-hidden">
      <div className="noise-overlay" />
      <Navbar />

      <header className="relative pt-28 md:pt-32 pb-10 md:pb-14">
        <div className="container mx-auto px-4">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="inline-flex items-center gap-2 rounded-full border border-lime/30 bg-lime/10 px-3 py-1 text-[11px] font-mono uppercase tracking-wider text-lime mb-5"
          >
            <Users className="w-3.5 h-3.5" />
            Aliados de Skylinks
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display font-extrabold text-4xl md:text-6xl text-white leading-tight mb-4"
          >
            Nuestros <span className="text-lime">Socios</span>
          </motion.h1>
          <p className="text-zinc-400 text-base md:text-lg leading-relaxed max-w-2xl">
            Trabajamos con talleres y especialistas de la zona para entregar tu proyecto
            completo: Skylinks pone la tecnología y nuestros socios la obra, la
            electricidad y la herrería.
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 pb-20">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SOCIOS.map((socio) => (
            <Link
              key={socio.slug}
              to={socio.ruta}
              className="group block overflow-hidden rounded-2xl border border-white/10 bg-surface transition-all duration-300 hover:-translate-y-1 hover:border-lime/50"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-black">
                <img
                  src={socio.fotoPortada}
                  alt={socio.nombre}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <img
                  src={socio.logo}
                  alt={`Logo de ${socio.nombre}`}
                  loading="lazy"
                  className="absolute bottom-3 left-3 h-16 w-16 rounded-full border-2 border-white/80 object-cover shadow-lg"
                />
              </div>
              <div className="p-6">
                <p className="text-[11px] font-mono uppercase tracking-wider text-lime mb-2">
                  {socio.giro}
                </p>
                <h2 className="font-display font-bold text-2xl text-white mb-3 group-hover:text-lime transition-colors">
                  {socio.nombre}
                </h2>
                <p className="text-zinc-400 text-sm leading-relaxed mb-5">{socio.descripcion}</p>
                <div className="flex flex-wrap gap-2 mb-5">
                  {socio.servicios.map((servicio) => (
                    <span
                      key={servicio}
                      className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-zinc-300"
                    >
                      {servicio}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="inline-flex items-center gap-1.5 text-zinc-500">
                    <MapPin className="w-4 h-4" />
                    {socio.zona}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-zinc-200 group-hover:text-lime">
                    Ver trabajos
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
