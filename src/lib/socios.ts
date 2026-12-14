// NUESTROS SOCIOS — Skylinks
// Datos de los socios. Para agregar otro socio en el futuro,
// se suma una entrada a SOCIOS y su página; el directorio lo muestra solo.

export type CategoriaTrabajo =
  | 'Iluminación'
  | 'Pintura y restauración'
  | 'Herrería'
  | 'Puertas'
  | 'Techos e infraestructura'
  | 'Construcción';

export interface FotoTrabajo {
  src: string;
  titulo: string;
  descripcion: string;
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

// Contacto directo de Taller El Arbolito.
export const CONTACTO_EL_ARBOLITO = {
  telefono: '6221087705',
  telefonoVisible: '622 108 7705',
  whatsapp: '526221087705',
  facebook: 'https://www.facebook.com/javier.chayrez.luque',
  instagram: 'https://www.instagram.com/chayrezluque/',
};

export const WHATSAPP_COTIZACIONES = CONTACTO_EL_ARBOLITO.whatsapp;

export function enlaceWhatsApp(mensaje: string): string {
  return `https://wa.me/${WHATSAPP_COTIZACIONES}?text=${encodeURIComponent(mensaje)}`;
}

export const SOCIOS: Socio[] = [
  {
    slug: 'el-arbolito',
    nombre: 'Taller El Arbolito',
    giro: 'Electricidad · Herrería · Infraestructura · Construcción',
    descripcion:
      'Trabajos eléctricos y de iluminación, herrería a la medida, pintura y restauración de puertas y herrería, diseño de infraestructura y construcción para casas y negocios.',
    logo: '/socios/el-arbolito/logo-taller-el-arbolito.jpg',
    fotoPortada: '/socios/el-arbolito/terraza-techo-iluminacion.jpg',
    servicios: ['Trabajos eléctricos', 'Iluminación', 'Herrería', 'Pintura y restauración', 'Puertas y techos', 'Construcción'],
    zona: 'Guaymas y San Carlos, Sonora',
    ruta: '/nuestros-socios/el-arbolito',
  },
];

export const FILTROS_GALERIA: Array<'Todos' | CategoriaTrabajo> = [
  'Todos',
  'Iluminación',
  'Pintura y restauración',
  'Herrería',
  'Puertas',
  'Techos e infraestructura',
  'Construcción',
];

export const GALERIA_EL_ARBOLITO: FotoTrabajo[] = [
  {
    src: '/socios/el-arbolito/iluminaria.jpg',
    titulo: 'Iluminación y techo de nave industrial',
    descripcion:
      'Techo metálico de nave con estructura de acero, luminarias de alta potencia y canalización eléctrica visible en muros y techo. Un trabajo pensado para que el espacio quede bien iluminado y listo para trabajar.',
    categoria: 'Iluminación',
    alt: 'Nave industrial con techo metálico, luminarias y canalización eléctrica',
  },
  {
    src: '/socios/el-arbolito/shared%20image%20(27).jpg',
    titulo: 'Instalación de luminarias y canalización',
    descripcion:
      'Instalación en altura con andamio: luminarias y canalización eléctrica sobre techo metálico, cuidando el recorrido del cableado para que quede ordenado y seguro.',
    categoria: 'Iluminación',
    alt: 'Trabajador en andamio instalando luminarias y canalización en un techo metálico',
  },
  {
    src: '/socios/el-arbolito/restarar%20puerta.jpg',
    titulo: 'Pintura y restauración de puerta metálica',
    descripcion:
      'Restauración de puerta metálica con pintura a pistola. Se protege el área, se prepara la superficie y se aplica el acabado para revivir su estado y que se vea como nueva, sin cambiar la puerta.',
    categoria: 'Pintura y restauración',
    alt: 'Trabajador pintando con pistola una puerta metálica para revivir su estado',
  },
  {
    src: '/socios/el-arbolito/terraza-techo-iluminacion.jpg',
    titulo: 'Techo de terraza con iluminación',
    descripcion:
      'Cubierta metálica para terraza con iluminación integrada y ventiladores de techo. Sombra de día, luz de noche y un área social lista para usarse frente al mar.',
    categoria: 'Techos e infraestructura',
    alt: 'Techo metálico de terraza con iluminación y ventiladores frente al mar',
  },
  {
    src: '/socios/el-arbolito/escalera-marina-jaula.jpg',
    titulo: 'Escalera marina con jaula de seguridad',
    descripcion:
      'Escalera marina fabricada e instalada a la medida, con jaula de seguridad para subir a la azotea con mayor protección y acceso cómodo para mantenimiento.',
    categoria: 'Herrería',
    alt: 'Escalera marina metálica con jaula de seguridad instalada en una casa',
  },
  {
    src: '/socios/el-arbolito/puerta-metalica.jpg',
    titulo: 'Puerta metálica a la medida',
    descripcion:
      'Puerta metálica fabricada según la medida del vano, con acabado en negro mate. Seguridad y una vista limpia para accesos de casa o negocio.',
    categoria: 'Puertas',
    alt: 'Puerta metálica negra instalada en un pasillo',
  },
  {
    src: '/socios/el-arbolito/malla-sombra-pergola.jpg',
    titulo: 'Malla sombra y pérgola',
    descripcion:
      'Malla sombra tensada con postes metálicos y pérgola decorativa sobre área social. Protección contra el sol de Guaymas y San Carlos sin cerrar el espacio.',
    categoria: 'Techos e infraestructura',
    alt: 'Malla sombra tensada y pérgola sobre un área social exterior',
  },
  {
    src: '/socios/el-arbolito/escalera-exterior.jpg',
    titulo: 'Escalera exterior metálica',
    descripcion:
      'Escalera exterior de acero con descanso y barandal, fabricada para conectar niveles aprovechando el espacio del patio, con acabado en negro.',
    categoria: 'Herrería',
    alt: 'Escalera exterior metálica negra con barandal y descanso',
  },
  {
    src: '/socios/el-arbolito/soldadura-en-obra.jpg',
    titulo: 'Soldadura en obra',
    descripcion:
      'Trabajo de soldadura en sitio para montar y reforzar estructuras metálicas, con equipo de protección y acabado listo para pintura.',
    categoria: 'Construcción',
    alt: 'Trabajador soldando una estructura metálica en obra',
  },
  {
    src: '/socios/el-arbolito/estructura-metalica-noche.jpg',
    titulo: 'Estructura metálica en azotea',
    descripcion:
      'Montaje y soldadura de estructura metálica en azotea, base para techos y cubiertas. Trabajo nocturno para avanzar la obra sin detener el día a día del cliente.',
    categoria: 'Construcción',
    alt: 'Soldadura de estructura metálica en azotea durante la noche',
  },
  {
    src: '/socios/el-arbolito/soldadura-estructura.jpg',
    titulo: 'Detalle de soldadura',
    descripcion:
      'Detalle del cordón de soldadura en una estructura: uniones firmes y bien hechas son lo que le da fuerza y duración a cada trabajo de herrería.',
    categoria: 'Herrería',
    alt: 'Detalle de soldadura en una estructura metálica',
  },
];
