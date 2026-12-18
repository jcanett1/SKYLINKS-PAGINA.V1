import type { Cotizacion, CotizacionItem } from './cotizaciones';
import { formatoFecha } from './cotizaciones';

// ============================================================
// PDF de cotización: réplica A4 de la plantilla de Skylinks
// (ejemplo folio 148). Se dibuja con jsPDF, sin html2canvas.
// El pie va FIJO con los datos de Julio en todas las cotizaciones;
// solo cambia "Preparado por" según quién la creó.
// ============================================================

const AZUL: [number, number, number] = [11, 59, 84]; // #0b3b54
const AZUL_NOTA: [number, number, number] = [14, 77, 110]; // #0e4d6e
const GRIS_BANDA: [number, number, number] = [238, 243, 247];
const GRIS_TEXTO: [number, number, number] = [70, 85, 96];
const GRIS_BORDE: [number, number, number] = [159, 178, 189];
const NEGRO: [number, number, number] = [18, 33, 43];

const MARGEN = 14;
const ANCHO_PAGINA = 210;
const ALTO_PAGINA = 297;
const ANCHO = ANCHO_PAGINA - MARGEN * 2; // 182 mm

// Marcas asociadas del pie, con sus colores aproximados
const MARCAS: { nombre: string; color: [number, number, number]; italica?: boolean }[][] = [
  [
    { nombre: 'HIKVISION', color: [215, 25, 32] },
    { nombre: 'EZVIZ', color: [0, 153, 216] },
    { nombre: 'GT', color: [215, 25, 32], italica: true },
    { nombre: 'Ubiquiti', color: [36, 86, 166] },
    { nombre: 'GRANDSTREAM', color: [90, 107, 118] },
    { nombre: 'Soft Restaurant', color: [224, 138, 0], italica: true },
    { nombre: 'tp-link', color: [0, 169, 157] },
    { nombre: 'PANDUIT', color: NEGRO },
    { nombre: 'Allied Telesis', color: [36, 86, 166] },
    { nombre: 'dahua', color: [215, 25, 32] },
    { nombre: 'SYSCOM', color: [36, 86, 166], italica: true },
  ],
  [
    { nombre: 'TVC en Línea', color: [0, 153, 216] },
    { nombre: 'Ruijie', color: [215, 25, 32], italica: true },
    { nombre: 'BAMA', color: [36, 86, 166] },
    { nombre: 'ALTAI', color: [215, 25, 32] },
  ],
];

function dinero(valor: number): string {
  return `$ ${(Number(valor) || 0).toLocaleString('es-MX', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function nombreArchivoPdf(cotizacion: Cotizacion): string {
  const cliente = (cotizacion.cliente_nombre || 'CLIENTE')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toUpperCase();
  return `Cotizacion_${cliente}_SkyLinks_${cotizacion.folio}.pdf`;
}

async function descargarImagen(url: string): Promise<string | null> {
  try {
    const control = new AbortController();
    const temporizador = setTimeout(() => control.abort(), 8000);
    const respuesta = await fetch(url, { signal: control.signal, mode: 'cors' });
    clearTimeout(temporizador);
    if (!respuesta.ok) return null;
    const blob = await respuesta.blob();
    if (!blob.type.startsWith('image/')) return null;
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let binario = '';
    const bloque = 0x8000;
    for (let i = 0; i < bytes.length; i += bloque) {
      binario += String.fromCharCode(...bytes.subarray(i, i + bloque));
    }
    return `data:${blob.type};base64,${btoa(binario)}`;
  } catch {
    return null;
  }
}

/**
 * Descarga la foto y la pasa a dataURL. Si falla, devuelve null.
 * El servidor de imágenes de Syscom no manda cabeceras CORS, así que el
 * fetch directo falla en el navegador; en ese caso se reintenta a través
 * del proxy público de imágenes weserv.nl, que sí manda CORS y convierte
 * a jpg. Solo viaja la URL pública de la foto del producto, sin
 * credenciales ni datos del cliente.
 */
async function cargarImagen(url: string): Promise<string | null> {
  if (!url) return null;
  const normalizada = url.replace(/^http:\/\//i, 'https://');
  const directa = await descargarImagen(normalizada);
  if (directa) return directa;
  const sinEsquema = normalizada.replace(/^https?:\/\//i, '');
  const proxy = `https://images.weserv.nl/?url=${encodeURIComponent(sinEsquema)}&w=400&output=jpg`;
  return descargarImagen(proxy);
}

export async function generarCotizacionPdf(
  cotizacion: Cotizacion,
  items: CotizacionItem[]
): Promise<{ blob: Blob; filename: string }> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  // Fotos primero, en paralelo; las que fallen quedan como caja vacía
  const fotos = await Promise.all(items.map((item) => cargarImagen(item.imagen_url)));

  const derecha = MARGEN + ANCHO;
  let y = 16;

  // ---------- Encabezado ----------
  // Rombo Skylinks
  doc.setDrawColor(0, 132, 199);
  doc.setLineWidth(0.7);
  const cx = MARGEN + 4;
  const cy = y + 3;
  doc.lines(
    [
      [4, -4],
      [4, 4],
      [-4, 4],
      [-4, -4],
    ],
    cx - 4,
    cy,
    [1, 1],
    'S',
    true
  );
  doc.line(cx, cy - 3.4, cx, cy + 0.6);

  doc.setTextColor(...NEGRO);
  doc.setFont('times', 'bold');
  doc.setFontSize(17);
  doc.setCharSpace(2.2);
  doc.text('SKYLINKS', MARGEN + 12, y + 4);
  doc.setCharSpace(0);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setCharSpace(1.1);
  doc.text('TELECOMUNICACIONES VOZ & DATOS', MARGEN + 12, y + 8.5);
  doc.setCharSpace(0);

  doc.setFont('times', 'bold');
  doc.setFontSize(25);
  doc.text('COTIZACIÓN', derecha, y + 5, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...GRIS_TEXTO);
  doc.text('SkyLinks Telecomunicaciones', derecha, y + 10, { align: 'right' });

  y += 14;
  doc.setDrawColor(...NEGRO);
  doc.setLineWidth(0.6);
  doc.line(MARGEN, y, derecha, y);
  y += 7;

  // ---------- Datos Skylinks + cliente / folio ----------
  const yBloque = y;
  doc.setTextColor(...NEGRO);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('SKYLINKS TELECOMUNICACIONES VOZ & DATOS', MARGEN, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...GRIS_TEXTO);
  const lineasEmpresa = [
    'Guaymas, Sonora 85424',
    'TEL: 622-122-5103',
    'CORREO: skylinksonora@gmail.com',
    'WEB: www.skylinks.com.mx',
  ];
  lineasEmpresa.forEach((linea, i) => doc.text(linea, MARGEN, y + 4.5 + i * 4.2));
  y += 4.5 + lineasEmpresa.length * 4.2 + 3;

  const datosCliente: [string, string][] = [
    ['CLIENTE:', cotizacion.cliente_nombre || ''],
    ['CONTACTO:', cotizacion.contacto || ''],
    ['TEL:', cotizacion.telefono || ''],
    ['CORREO:', cotizacion.correo || 'N/A'],
    ['UBICACIÓN:', cotizacion.ubicacion || ''],
  ];
  datosCliente.forEach(([etiqueta, valor]) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...NEGRO);
    doc.text(etiqueta, MARGEN, y);
    const anchoEtiqueta = doc.getTextWidth(`${etiqueta} `);
    doc.setFont('helvetica', etiqueta === 'CLIENTE:' ? 'bold' : 'normal');
    doc.setTextColor(...GRIS_TEXTO);
    doc.text(valor, MARGEN + anchoEtiqueta, y);
    y += 4.4;
  });

  // Bloque derecho: fecha, folio, vigencia, preparado por
  let yd = yBloque;
  const datosDerecha: [string, string][] = [
    ['Fecha:', formatoFecha(cotizacion.fecha)],
    ['Cotización n.º:', String(cotizacion.folio)],
    ['Id. del cliente:', cotizacion.cliente_codigo || ''],
    ['Cotización válida hasta:', formatoFecha(cotizacion.valida_hasta)],
    ['', ''],
    ['Preparado por:', cotizacion.preparado_por || ''],
  ];
  datosDerecha.forEach(([etiqueta, valor]) => {
    if (!etiqueta) {
      yd += 2;
      return;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...NEGRO);
    const textoEtiqueta = `${etiqueta} `;
    const anchoValor = doc.getTextWidth(valor);
    doc.text(textoEtiqueta, derecha - anchoValor - 1.2, yd, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...GRIS_TEXTO);
    doc.text(valor, derecha, yd, { align: 'right' });
    yd += 4.6;
  });

  y = Math.max(y, yd) + 3;

  // ---------- Título ----------
  if (cotizacion.titulo) {
    doc.setFillColor(...GRIS_BANDA);
    doc.roundedRect(MARGEN, y, ANCHO, 10, 1.2, 1.2, 'F');
    doc.setFillColor(...NEGRO);
    doc.rect(MARGEN, y, 1.4, 10, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...NEGRO);
    doc.text(`COTIZACIÓN: ${cotizacion.titulo.toUpperCase()}`, MARGEN + 5, y + 6.6);
    y += 13.5;
  }

  // ---------- Nota ----------
  if (cotizacion.nota.trim()) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.3);
    const lineasNota = doc.splitTextToSize(cotizacion.nota.trim(), ANCHO - 8) as string[];
    const altoNota = lineasNota.length * 3.9 + 6;
    doc.setFillColor(...AZUL_NOTA);
    doc.roundedRect(MARGEN, y, ANCHO, altoNota, 1.6, 1.6, 'F');
    doc.setTextColor(255, 255, 255);
    lineasNota.forEach((linea, i) => doc.text(linea, MARGEN + 4, y + 5.4 + i * 3.9));
    y += altoNota + 5;
  }

  // ---------- Tabla de renglones ----------
  const columnas = [
    { titulo: 'CANTIDAD', ancho: 18, alinear: 'center' as const },
    { titulo: 'DESCRIPCION', ancho: 66, alinear: 'left' as const },
    { titulo: 'PRODUCTO', ancho: 22, alinear: 'center' as const },
    { titulo: 'PRECIO POR\nUNIDAD', ancho: 28, alinear: 'center' as const },
    { titulo: 'MEDIDA', ancho: 18, alinear: 'center' as const },
    { titulo: 'IMPORTE', ancho: 30, alinear: 'center' as const },
  ];
  const posicionesX: number[] = [];
  columnas.reduce((acumulado, columna) => {
    posicionesX.push(acumulado);
    return acumulado + columna.ancho;
  }, MARGEN);

  const dibujarEncabezadoTabla = () => {
    doc.setFillColor(...AZUL);
    doc.rect(MARGEN, y, ANCHO, 11, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    columnas.forEach((columna, i) => {
      const lineas = columna.titulo.split('\n');
      const xTexto =
        columna.alinear === 'left' ? posicionesX[i] + 3 : posicionesX[i] + columna.ancho / 2;
      lineas.forEach((linea, j) => {
        doc.text(linea, xTexto, y + (lineas.length === 1 ? 7 : 4.6 + j * 3.8), {
          align: columna.alinear === 'left' ? 'left' : 'center',
        });
      });
    });
    y += 11;
  };

  dibujarEncabezadoTabla();

  items.forEach((item, indice) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    const lineasDesc = doc.splitTextToSize(item.descripcion || '', columnas[1].ancho - 6) as string[];
    const foto = fotos[indice];
    const altoFila = Math.max(lineasDesc.length * 4.2 + 4, foto ? 17 : 12);

    if (y + altoFila > ALTO_PAGINA - 16) {
      doc.addPage();
      y = 16;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(...NEGRO);
      doc.text(`Cotización n.º ${cotizacion.folio} (continuación)`, MARGEN, y);
      y += 5;
      dibujarEncabezadoTabla();
    }

    // Bordes de la fila
    doc.setDrawColor(...GRIS_BORDE);
    doc.setLineWidth(0.25);
    columnas.forEach((columna, i) => {
      doc.rect(posicionesX[i], y, columna.ancho, altoFila, 'S');
    });

    const yCentro = y + altoFila / 2 + 1.2;
    doc.setTextColor(...NEGRO);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(String(item.cantidad), posicionesX[0] + columnas[0].ancho / 2, yCentro, {
      align: 'center',
    });

    doc.setFont('helvetica', 'normal');
    const yDesc = y + altoFila / 2 - ((lineasDesc.length - 1) * 4.2) / 2 + 1.2;
    lineasDesc.forEach((linea, j) => doc.text(linea, posicionesX[1] + 3, yDesc + j * 4.2));

    if (foto) {
      try {
        const props = doc.getImageProperties(foto);
        const maxAncho = columnas[2].ancho - 4;
        const maxAlto = altoFila - 3;
        const escala = Math.min(maxAncho / props.width, maxAlto / props.height);
        const anchoImg = props.width * escala;
        const altoImg = props.height * escala;
        const formato = foto.startsWith('data:image/png') ? 'PNG' : 'JPEG';
        doc.addImage(
          foto,
          formato,
          posicionesX[2] + (columnas[2].ancho - anchoImg) / 2,
          y + (altoFila - altoImg) / 2,
          anchoImg,
          altoImg
        );
      } catch {
        // Foto no válida: queda la caja vacía, el PDF no se rompe
      }
    }

    doc.text(dinero(item.precio_unitario), posicionesX[3] + columnas[3].ancho - 3, yCentro, {
      align: 'right',
    });
    doc.text(item.medida || 'PZA', posicionesX[4] + columnas[4].ancho / 2, yCentro, {
      align: 'center',
    });
    doc.text(
      dinero((Number(item.cantidad) || 0) * (Number(item.precio_unitario) || 0)),
      posicionesX[5] + columnas[5].ancho - 3,
      yCentro,
      { align: 'right' }
    );

    y += altoFila;
  });

  // ---------- Totales + términos ----------
  const ALTO_PIE = 78;
  if (y + ALTO_PIE > ALTO_PAGINA - 12) {
    doc.addPage();
    y = 16;
  }
  y += 6;
  const yTotales = y;

  // Términos (izquierda)
  const anchoTerminos = 100;
  const lineasTerminos = (cotizacion.terminos || '').split('\n');
  let yt = y;
  lineasTerminos.forEach((parrafo, indice) => {
    const esTitulo = indice === 0;
    doc.setFont('helvetica', esTitulo ? 'bold' : 'normal');
    doc.setFontSize(esTitulo ? 8.3 : 8);
    doc.setTextColor(...(esTitulo ? NEGRO : GRIS_TEXTO));
    const lineas = doc.splitTextToSize(parrafo, anchoTerminos) as string[];
    lineas.forEach((linea) => {
      doc.text(linea, MARGEN, yt + 3);
      yt += 3.8;
    });
    yt += 1.6;
  });

  // Caja de totales (derecha)
  const anchoTotales = 76;
  const xTotales = derecha - anchoTotales;
  const filasTotales: [string, string, boolean][] = [
    ['SUBTOTAL', dinero(cotizacion.subtotal), false],
    ['I.V.A', dinero(cotizacion.iva), false],
    ['ENVÍO', cotizacion.envio > 0 ? dinero(cotizacion.envio) : '-', false],
    ['TOTAL', dinero(cotizacion.total), true],
  ];
  filasTotales.forEach(([etiqueta, valor, esTotal], i) => {
    const yFila = yTotales + i * 9.5;
    if (esTotal) {
      doc.setFillColor(226, 235, 242);
      doc.rect(xTotales, yFila, anchoTotales, 9.5, 'F');
    } else {
      doc.setFillColor(...GRIS_BANDA);
      doc.rect(xTotales, yFila, 30, 9.5, 'F');
    }
    doc.setDrawColor(...GRIS_BORDE);
    doc.setLineWidth(0.25);
    doc.rect(xTotales, yFila, anchoTotales, 9.5, 'S');
    doc.line(xTotales + 30, yFila, xTotales + 30, yFila + 9.5);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...NEGRO);
    doc.text(etiqueta, xTotales + 3, yFila + 6.2);
    doc.text(valor, derecha - 3, yFila + 6.2, { align: 'right' });
  });

  y = Math.max(yt, yTotales + filasTotales.length * 9.5) + 5;

  // ---------- Pie fijo ----------
  doc.setDrawColor(...GRIS_BORDE);
  doc.setLineWidth(0.25);
  doc.line(MARGEN, y, derecha, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...GRIS_TEXTO);
  doc.text('Si tienes alguna pregunta sobre este presupuesto, ponte en contacto con:', MARGEN, y);
  doc.setFont('times', 'italic');
  doc.setFontSize(9.5);
  doc.text('Gracias por tu confianza.', derecha, y + 4.5, { align: 'right' });
  y += 4.8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...NEGRO);
  doc.text('Gracias por tu confianza. ING. JULIO CANETT', MARGEN, y);
  y += 4.4;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...GRIS_TEXTO);
  doc.text('ENCARGADO DE SKYLINKS — TEL: 622-122-5103', MARGEN, y);
  y += 7;

  doc.setDrawColor(...NEGRO);
  doc.setLineWidth(0.6);
  doc.line(MARGEN, y, derecha, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  const tituloMarcas = 'MARCAS ASOCIADAS & EQUIPAMIENTO HOMOLOGADO';
  const espacioTitulo = 1.6;
  doc.setCharSpace(espacioTitulo);
  doc.setTextColor(...GRIS_TEXTO);
  // align:'center' de jsPDF no toma en cuenta el charSpace y el título
  // quedaba pegado a la derecha; se centra calculando el ancho real.
  const anchoTitulo =
    doc.getTextWidth(tituloMarcas) + espacioTitulo * (tituloMarcas.length - 1);
  doc.text(tituloMarcas, (ANCHO_PAGINA - anchoTitulo) / 2, y);
  doc.setCharSpace(0);
  y += 6;

  MARCAS.forEach((filaMarcas) => {
    doc.setFontSize(8);
    const separacion = 3.2;
    const anchos = filaMarcas.map((marca) => {
      doc.setFont('helvetica', marca.italica ? 'bolditalic' : 'bold');
      return doc.getTextWidth(marca.nombre);
    });
    const anchoTotal = anchos.reduce((a, b) => a + b, 0) + separacion * (filaMarcas.length - 1);
    let x = (ANCHO_PAGINA - anchoTotal) / 2;
    filaMarcas.forEach((marca, i) => {
      doc.setFont('helvetica', marca.italica ? 'bolditalic' : 'bold');
      doc.setTextColor(...marca.color);
      doc.text(marca.nombre, x, y);
      x += anchos[i] + separacion;
    });
    y += 5.5;
  });

  return { blob: doc.output('blob'), filename: nombreArchivoPdf(cotizacion) };
}

export async function descargarCotizacionPdf(
  cotizacion: Cotizacion,
  items: CotizacionItem[]
): Promise<void> {
  const { blob, filename } = await generarCotizacionPdf(cotizacion, items);
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = filename;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/**
 * Envía por WhatsApp: en celular comparte el PDF como archivo si el
 * navegador lo permite; si no, descarga el PDF y abre WhatsApp con el
 * mensaje y el link público para que se adjunte el archivo descargado.
 */
export async function compartirCotizacionWhatsApp(
  cotizacion: Cotizacion,
  items: CotizacionItem[],
  linkCliente: string
): Promise<'compartido' | 'descargado'> {
  const { blob, filename } = await generarCotizacionPdf(cotizacion, items);
  const mensaje =
    `Hola ${cotizacion.contacto || cotizacion.cliente_nombre}, te comparto tu cotización ` +
    `n.º ${cotizacion.folio} de Skylinks${cotizacion.titulo ? ` (${cotizacion.titulo})` : ''}. ` +
    `Total: ${dinero(cotizacion.total)}. Puedes verla aquí: ${linkCliente}`;

  const archivo = new File([blob], filename, { type: 'application/pdf' });
  const nav = navigator as Navigator & {
    canShare?: (datos: { files: File[] }) => boolean;
    share?: (datos: { files: File[]; text: string; title: string }) => Promise<void>;
  };
  if (nav.canShare && nav.share && nav.canShare({ files: [archivo] })) {
    await nav.share({ files: [archivo], text: mensaje, title: `Cotización ${cotizacion.folio}` });
    return 'compartido';
  }

  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = filename;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);

  const telefono = (cotizacion.telefono || '').replace(/\D/g, '');
  const numero = telefono.length === 10 ? `52${telefono}` : telefono;
  const destino = numero
    ? `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`
    : `https://wa.me/?text=${encodeURIComponent(mensaje)}`;
  window.open(destino, '_blank', 'noopener,noreferrer');
  return 'descargado';
}
