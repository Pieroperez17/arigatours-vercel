/**
 * Modelo Momento — fotos de la tira "Con nuestros viajeros" de Quienes somos.
 *
 * Solo habla con la base de datos; no valida ni responde peticiones HTTP.
 */

import { consultar } from '../configuracion/baseDatos.js';

const CAMPOS = `id, imagen, ciudad_es AS "ciudadEs", ciudad_en AS "ciudadEn",
  ciudad_ja AS "ciudadJa", lugar, texto_alt AS "textoAlt", encuadre,
  orden, activo, creado_en AS "creadoEn"`;

/** Lista los momentos en el orden en que se muestran. */
export async function listar({ soloActivos = true } = {}) {
  const donde = soloActivos ? 'WHERE activo = TRUE' : '';

  const { rows } = await consultar(
    `SELECT ${CAMPOS} FROM momentos ${donde} ORDER BY orden ASC, id ASC`
  );
  return rows;
}

/** Comprueba si ya hay un momento con esa misma imagen. */
export async function existe(imagen) {
  const { rows } = await consultar('SELECT 1 FROM momentos WHERE imagen = $1 LIMIT 1', [imagen]);
  return rows.length > 0;
}

/**
 * Anade un momento al final. El orden lo calcula este modelo y no quien
 * llama, para que no haya huecos ni repeticiones.
 */
export async function crear({ imagen, ciudadEs = '', ciudadEn = '', ciudadJa = '', lugar = '', textoAlt = '', encuadre = '' }) {
  const { rows } = await consultar(
    `INSERT INTO momentos (imagen, ciudad_es, ciudad_en, ciudad_ja, lugar, texto_alt, encuadre, orden)
     VALUES ($1, $2, $3, $4, $5, $6, $7, COALESCE((SELECT MAX(orden) + 1 FROM momentos), 0))
     RETURNING ${CAMPOS}`,
    [imagen, ciudadEs, ciudadEn, ciudadJa, lugar, textoAlt, encuadre]
  );
  return rows[0];
}

/**
 * Actualiza los textos de un momento. Solo toca los campos que llegan:
 * un campo ausente (undefined) conserva su valor.
 */
export async function actualizar(id, { ciudadEs, ciudadEn, ciudadJa, lugar, activo }) {
  const { rows } = await consultar(
    `UPDATE momentos SET
       ciudad_es = COALESCE($2, ciudad_es),
       ciudad_en = COALESCE($3, ciudad_en),
       ciudad_ja = COALESCE($4, ciudad_ja),
       lugar     = COALESCE($5, lugar),
       activo    = COALESCE($6, activo)
     WHERE id = $1
     RETURNING ${CAMPOS}`,
    [id, ciudadEs ?? null, ciudadEn ?? null, ciudadJa ?? null, lugar ?? null, activo ?? null]
  );
  return rows[0] || null;
}

/**
 * Intercambia el orden con la foto vecina (hacia arriba o hacia abajo).
 * Si ya esta en el extremo no hace nada. Devuelve true si hubo cambio.
 */
export async function mover(id, direccion) {
  const sube = direccion === 'arriba';
  const comparador = sube ? '<' : '>';
  const sentido = sube ? 'DESC' : 'ASC';

  const { rowCount } = await consultar(
    `WITH actual AS (SELECT id, orden FROM momentos WHERE id = $1),
          vecino AS (
            SELECT id, orden FROM momentos
            WHERE orden ${comparador} (SELECT orden FROM actual)
            ORDER BY orden ${sentido}, id ${sentido}
            LIMIT 1
          )
     UPDATE momentos m
     SET orden = CASE WHEN m.id = (SELECT id FROM actual)
                      THEN (SELECT orden FROM vecino)
                      ELSE (SELECT orden FROM actual) END
     WHERE EXISTS (SELECT 1 FROM vecino)
       AND m.id IN ((SELECT id FROM actual), (SELECT id FROM vecino))`,
    [id]
  );
  return rowCount > 0;
}

/** Borra un momento. Devuelve la fila borrada, o null si no existia. */
export async function eliminar(id) {
  const { rows } = await consultar(
    `DELETE FROM momentos WHERE id = $1 RETURNING ${CAMPOS}`,
    [id]
  );
  return rows[0] || null;
}

/** Cuantos momentos activos hay. */
export async function contarActivos() {
  const { rows } = await consultar('SELECT COUNT(*)::int AS total FROM momentos WHERE activo = TRUE');
  return rows[0].total;
}
