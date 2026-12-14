// NUESTROS SOCIOS — Skylinks
// Datos de los socios. Para agregar otro socio en el futuro,
// se suma una entrada a SOCIOS y su página; el directorio lo muestra solo.

export type CategoriaTrabajo =
  | 'Herrería'
  | 'Puertas'
  | 'Techos e infraestructura'
  | 'Construcción';

export interface FotoTrabajo {
  src: string;
  titulo: string;
  categoria: CategoriaTrabajo;
  alt: string;
}

export interface Socio {
  slug: string;
  nombre: string;
  giro: string;
  descripcion: string;
  logo: string;
  fotoPortada: string;
  servicios: string[];
  zona: string;
  ruta: string;
}

// Las cotizaciones llegan por ahora al WhatsApp de Skylinks y de ahí
// se canalizan al socio. Cambiar este número si el socio atiende directo.
export const WHATSAPP_COTIZACIONES = '526221225103';

export function enlaceWhatsApp(mensaje: string): string {
  return `https://wa.me/${WHATSAPP_COTIZACIONES}?text=${encodeURIComponent(mensaje)}`;
}

export const SOCIOS: Socio[] = [
  {
    slug: 'el-arbolito',
    nombre: 'Taller El Arbolito',
    giro: 'Electricidad · Herrería · Infraestructura · Construcción',
    descripcion:
      'Trabajos eléctricos, herrería a la medida, diseño de infraestructura y construcción para casas y negocios: puertas, techos, pérgolas, escaleras y estructuras metálicas.',
    logo: '/socios/el-arbolito/logo-taller-el-arbolito.jpg',
    fotoPortada: '/socios/el-arbolito/terraza-techo-iluminacion.jpg',
    servicios: ['Trabajos eléctricos', 'Herrería', 'Puertas y techos', 'Construcción'],
    zona: 'Guaymas y San Carlos, Sonora',
    ruta: '/nuestros-socios/el-arbolito',
  },
];

export const FILTROS_GALERIA: Array<'Todos' | CategoriaTrabajo> = [
  'Todos',
  'Herrería',
  'Puertas',
  'Techos e infraestructura',
  'Construcción',
];

export const GALERIA_EL_ARBOLITO: FotoTrabajo[] = [
  {
    src: '/socios/el-arbolito/terraza-techo-iluminacion.jpg',
    titulo: 'Techo de terraza con iluminación',
    categoria: 'Techos e infraestructura',
    alt: 'Techo metálico de terraza con iluminación y ventiladores frente al mar',
  },
  {
    src: '/socios/el-arbolito/escalera-marina-jaula.jpg',
    titulo: 'Escalera marina con jaula de seguridad',
    categoria: 'Herrería',
    alt: 'Escalera marina metálica con jaula de seguridad instalada en una casa',
  },
  {
    src: '/socios/el-arbolito/puerta-metalica.jpg',
    titulo: 'Puerta metálica a la medida',
    categoria: 'Puertas',
    alt: 'Puerta metálica negra instalada en un pasillo',
  },
  {
    src: '/socios/el-arbolito/malla-sombra-pergola.jpg',
    titulo: 'Malla sombra y pérgola',
    categoria: 'Techos e infraestructura',
    alt: 'Malla sombra tensada y pérgola sobre un área social exterior',
  },
  {
    src: '/socios/el-arbolito/escalera-exterior.jpg',
    titulo: 'Escalera exterior metálica',
    categoria: 'Herrería',
    alt: 'Escalera exterior metálica negra con barandal y descanso',
  },
  {
    src: '/socios/el-arbolito/soldadura-en-obra.jpg',
    titulo: 'Soldadura en obra',
    categoria: 'Construcción',
    alt: 'Trabajador soldando una estructura metálica en obra',
  },
  {
    src: '/socios/el-arbolito/estructura-metalica-noche.jpg',
    titulo: 'Estructura metálica en azotea',
    categoria: 'Construcción',
    alt: 'Soldadura de estructura metálica en azotea durante la noche',
  },
  {
    src: '/socios/el-arbolito/soldadura-estructura.jpg',
    titulo: 'Detalle de soldadura',
    categoria: 'Herrería',
    alt: 'Detalle de soldadura en una estructura metálica',
  },
];
