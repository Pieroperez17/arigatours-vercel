/**
 * Controlador de momentos — la tira de fotos de la pagina Quienes somos.
 */

import * as Momento from '../modelos/modeloMomento.js';
import { rutaPublica } from '../intermedios/subirImagenes.js';

const LIMITE_TEXTO = 80;

/** GET /api/momentos — solo los activos, para la web publica. */
export async function listar(_req, res, siguiente) {
  try {
    res.json(await Momento.listar());
  } catch (error) {
    siguiente(error);
  }
}

/** GET /api/momentos/admin/todos — incluye los ocultos. */
export async function listarTodosAdmin(_req, res, siguiente) {
  try {
    res.json(await Momento.listar({ soloActivos: false }));
  } catch (error) {
    siguiente(error);
  }
}

/** Texto recortado, o undefined si el campo no vino (para no pisar el valor). */
function texto(valor) {
  if (valor === undefined || valor === null) return undefined;
  return String(valor).trim().slice(0, LIMITE_TEXTO);
}

// Misma comprobacion que en portadas: ruta interna o direccion completa.
function esImagenValida(valor) {
  return /^\/[^\s]+$/.test(valor) || /^https?:\/\/[^\s]+$/i.test(valor);
}

/** POST /api/momentos — sube un archivo (o pega una direccion) con sus textos. */
export async function crear(req, res, siguiente) {
  try {
    const subida = req.file ? rutaPublica(req.file) : '';
    const imagen = subida || String(req.body?.imagen || '').trim();
    const ciudadEs = texto(req.body?.ciudadEs) || '';

    if (!imagen) {
      return res.status(400).json({ error: 'Sube una imagen para el momento.' });
    }

    if (!esImagenValida(imagen)) {
      return res.status(400).json({ error: 'La direccion debe empezar por "/" o por "http".' });
    }

    if (!ciudadEs) {
      return res.status(400).json({ error: 'Escribe la ciudad (en español).' });
    }

    if (await Momento.existe(imagen)) {
      return res.status(409).json({ error: 'Esa imagen ya esta en la lista.' });
    }

    const lugar = texto(req.body?.lugar) || '';
    const ciudadEn = texto(req.body?.ciudadEn) || '';
    const ciudadJa = texto(req.body?.ciudadJa) || '';

    const creado = await Momento.crear({
      imagen,
      ciudadEs,
      ciudadEn,
      ciudadJa,
      lugar,
      textoAlt: `Viajeros de ArigaTours en ${[lugar, ciudadEs].filter(Boolean).join(', ')}`,
    });

    res.status(201).json({ mensaje: 'Foto añadida correctamente.', momento: creado });
  } catch (error) {
    siguiente(error);
  }
}

/*
 * Si no queda ningun momento activo la web recurre a las fotos de respaldo
 * del codigo, asi que quitar la ultima parecería "no hacer nada". Se impide
 * para que lo que se ve en la web coincida siempre con lo que dice el panel.
 */
async function esElUltimoActivo(id) {
  if ((await Momento.contarActivos()) > 1) return false;

  const todos = await Momento.listar({ soloActivos: false });
  return Boolean(todos.find((m) => m.id === Number(id))?.activo);
}

/** PATCH /api/momentos/:id — edita textos y/o activa o desactiva. */
export async function actualizar(req, res, siguiente) {
  try {
    const cuerpo = req.body || {};
    const activo = cuerpo.activo === undefined ? undefined : cuerpo.activo === true || cuerpo.activo === 'true';
    const ciudadEs = texto(cuerpo.ciudadEs);

    if (ciudadEs === '') {
      return res.status(400).json({ error: 'La ciudad en español no puede quedar vacia.' });
    }

    if (activo === false && (await esElUltimoActivo(req.params.id))) {
      return res.status(409).json({
        error: 'Es la unica foto activa. Activa otra antes de ocultar esta.',
      });
    }

    const momento = await Momento.actualizar(req.params.id, {
      ciudadEs,
      ciudadEn: texto(cuerpo.ciudadEn),
      ciudadJa: texto(cuerpo.ciudadJa),
      lugar: texto(cuerpo.lugar),
      activo,
    });

    if (!momento) {
      return res.status(404).json({ error: 'Foto no encontrada.' });
    }

    res.json({ mensaje: 'Foto actualizada.', momento });
  } catch (error) {
    siguiente(error);
  }
}

/** POST /api/momentos/:id/mover — { direccion: 'arriba' | 'abajo' } */
export async function mover(req, res, siguiente) {
  try {
    const direccion = req.body?.direccion;

    if (direccion !== 'arriba' && direccion !== 'abajo') {
      return res.status(400).json({ error: 'La direccion debe ser "arriba" o "abajo".' });
    }

    await Momento.mover(req.params.id, direccion);
    res.json({ mensaje: 'Orden actualizado.' });
  } catch (error) {
    siguiente(error);
  }
}

/** DELETE /api/momentos/:id — solo borra la fila, nunca el archivo. */
export async function eliminar(req, res, siguiente) {
  try {
    if (await esElUltimoActivo(req.params.id)) {
      return res.status(409).json({
        error: 'Es la unica foto activa. Añade otra antes de borrar esta.',
      });
    }

    const borrado = await Momento.eliminar(req.params.id);

    if (!borrado) {
      return res.status(404).json({ error: 'Foto no encontrada.' });
    }

    res.json({ mensaje: 'Foto eliminada de la lista.' });
  } catch (error) {
    siguiente(error);
  }
}
