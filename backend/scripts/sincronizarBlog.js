/**
 * Articulos del blog que llegan por pull request: contenido/blog/<id>.json
 *
 * Se ejecuta al final del build de Vercel (vercel.json → buildCommand) y en
 * GitHub Actions. Lo que hace depende de donde corre:
 *
 *   · Siempre           → valida cada archivo. Si uno esta mal, falla y
 *                         el build (o la comprobacion del PR) no pasa.
 *   · Preview de Vercel → ademas genera una vista previa de cada articulo
 *                         en /borradores/<id>.html (con noindex), para revisarlo
 *                         con su diseno real antes de aprobar el PR.
 *                         NO toca la base de datos.
 *   · Produccion        → (VERCEL_ENV=production, es decir, el PR ya se
 *                         unio a master) guarda los articulos en la tabla
 *                         blogs: crea los nuevos y actualiza los que hayan
 *                         cambiado. Nunca borra.
 *
 * Unir el PR es la aprobacion: hasta entonces nada llega a la web.
 *
 * Uso manual:  node backend/scripts/sincronizarBlog.js            (solo valida)
 */

import 'dotenv/config';
import { readdirSync, readFileSync, mkdirSync, writeFileSync, existsSync } from 'fs';
import path from 'path';
import { validarArticulo } from '../utilidades/validarArticulo.js';

const RAIZ = process.cwd();
const CARPETA = path.join(RAIZ, 'contenido', 'blog');
const SALIDA_BORRADORES = path.join(RAIZ, 'frontend', 'dist', 'borradores');

function leerArticulos() {
  if (!existsSync(CARPETA)) return { articulos: [], fallos: 0 };

  // Los que empiezan por "_" son ejemplos o plantillas: no se publican.
  const archivos = readdirSync(CARPETA).filter((nombre) => nombre.endsWith('.json') && !nombre.startsWith('_'));
  const articulos = [];
  let fallos = 0;

  for (const archivo of archivos) {
    const id = archivo.replace(/\.json$/, '');
    let datos;

    try {
      datos = JSON.parse(readFileSync(path.join(CARPETA, archivo), 'utf8'));
    } catch (error) {
      console.error(`✗ contenido/blog/${archivo}: JSON invalido (${error.message})`);
      fallos += 1;
      continue;
    }

    const { articulo, errores } = validarArticulo(id, datos);
    if (errores.length) {
      console.error(`✗ contenido/blog/${archivo}:\n  - ${errores.join('\n  - ')}`);
      fallos += 1;
      continue;
    }

    console.log(`✓ contenido/blog/${archivo}`);
    articulos.push(articulo);
  }

  return { articulos, fallos };
}

async function generarVistasPrevias(articulos) {
  const { htmlArticulo } = await import('../utilidades/paginaArticulo.js');
  mkdirSync(SALIDA_BORRADORES, { recursive: true });

  for (const articulo of articulos) {
    const html = htmlArticulo({ ...articulo, creadoEn: new Date() })
      .replace('<head>', '<head>\n<meta name="robots" content="noindex, nofollow">');
    writeFileSync(path.join(SALIDA_BORRADORES, `${articulo.id}.html`), html);
    console.log(`  vista previa: /borradores/${articulo.id}.html`);
  }
}

const CAMPOS_COMPARADOS = ['idioma', 'categoria', 'titulo', 'autor', 'fecha', 'imagen', 'resumen', 'contenido'];

async function guardarEnBaseDatos(articulos) {
  const Blog = await import('../modelos/modeloBlog.js');
  const { pool } = await import('../configuracion/baseDatos.js');

  try {
    for (const articulo of articulos) {
      const actual = await Blog.buscarPorId(articulo.id);

      if (!actual) {
        await Blog.crear({ ...articulo, publicado: true });
        console.log(`  publicado: ${articulo.id}`);
        continue;
      }

      const cambio = CAMPOS_COMPARADOS.some((campo) => (actual[campo] ?? '') !== articulo[campo]);
      if (!cambio) continue;

      // "publicado" se respeta: si se oculto desde el panel, sigue oculto.
      await Blog.actualizar(articulo.id, { ...articulo, publicado: actual.publicado });
      console.log(`  actualizado: ${articulo.id}`);
    }
  } finally {
    await pool.end();
  }
}

const { articulos, fallos } = leerArticulos();

if (fallos) {
  console.error(`\n${fallos} articulo(s) con errores. Corrigelos antes de unir el PR.`);
  process.exit(1);
}

const entorno = process.env.VERCEL_ENV;

if (entorno === 'production' && articulos.length) {
  await guardarEnBaseDatos(articulos);
} else if (entorno === 'preview') {
  await generarVistasPrevias(articulos);
} else {
  console.log(`${articulos.length} articulo(s) validos. (Fuera de Vercel solo se valida.)`);
}
