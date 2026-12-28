/**
 * Servicios (tours y experiencias) que llegan por pull request:
 * contenido/servicios/<id>.json
 *
 * Igual que sincronizarBlog.js, se ejecuta al final del build de Vercel
 * (vercel.json → buildCommand) y en GitHub Actions:
 *
 *   · Siempre           → valida cada archivo. Si uno esta mal, falla y el
 *                         build (o la comprobacion del PR) no pasa.
 *   · Produccion        → (VERCEL_ENV=production, el PR ya se unio a master)
 *                         CREA en la tabla tours los servicios que aun no
 *                         existen. Los que ya existen NO se tocan: desde ese
 *                         momento se editan, ocultan o borran en el panel,
 *                         y un nuevo despliegue nunca pisa esos cambios.
 *   · Resto             → solo valida.
 *
 * Unir el PR es la aprobacion: hasta entonces nada llega a la web.
 *
 * Uso manual:  node backend/scripts/sincronizarServicios.js        (solo valida)
 */

import 'dotenv/config';
import { readdirSync, readFileSync, existsSync } from 'fs';
import path from 'path';
import { validarServicio } from '../utilidades/validarServicio.js';

const RAIZ = process.cwd();
const CARPETA = path.join(RAIZ, 'contenido', 'servicios');
const CARPETA_IMAGENES = path.join(RAIZ, 'frontend', 'public');

function leerServicios() {
  if (!existsSync(CARPETA)) return { servicios: [], fallos: 0 };

  // Los que empiezan por "_" son ejemplos o plantillas: no se publican.
  const archivos = readdirSync(CARPETA).filter((nombre) => nombre.endsWith('.json') && !nombre.startsWith('_'));
  const servicios = [];
  let fallos = 0;

  for (const archivo of archivos) {
    const id = archivo.replace(/\.json$/, '');
    let datos;

    try {
      datos = JSON.parse(readFileSync(path.join(CARPETA, archivo), 'utf8'));
    } catch (error) {
      console.error(`✗ contenido/servicios/${archivo}: JSON invalido (${error.message})`);
      fallos += 1;
      continue;
    }

    const { servicio, errores } = validarServicio(id, datos);

    // Las fotos del propio sitio tienen que existir en frontend/public.
    if (servicio) {
      for (const foto of [servicio.imagen, ...servicio.galeria]) {
        if (foto.startsWith('/') && !existsSync(path.join(CARPETA_IMAGENES, foto))) {
          errores.push(`La foto ${foto} no esta en frontend/public${foto}.`);
        }
      }
    }

    if (errores.length) {
      console.error(`✗ contenido/servicios/${archivo}:\n  - ${errores.join('\n  - ')}`);
      fallos += 1;
      continue;
    }

    console.log(`✓ contenido/servicios/${archivo}`);
    servicios.push(servicio);
  }

  return { servicios, fallos };
}

async function crearNuevos(servicios) {
  const Tour = await import('../modelos/modeloTour.js');
  const { pool } = await import('../configuracion/baseDatos.js');

  try {
    for (const servicio of servicios) {
      if (await Tour.existe(servicio.id)) continue;
      await Tour.crear(servicio);
      console.log(`  publicado: ${servicio.id}`);
    }
  } finally {
    await pool.end();
  }
}

const { servicios, fallos } = leerServicios();

if (fallos) {
  console.error(`\n${fallos} servicio(s) con errores. Corrigelos antes de unir el PR.`);
  process.exit(1);
}

if (process.env.VERCEL_ENV === 'production' && servicios.length) {
  await crearNuevos(servicios);
} else {
  console.log(`${servicios.length} servicio(s) validos. (Fuera de produccion solo se valida.)`);
}
