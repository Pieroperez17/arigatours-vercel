/**
 * Direcciones de la pagina propia de cada tour, una por idioma:
 *   /tour/<id>     → español
 *   /en/tour/<id>  → inglés
 *   /ja/tour/<id>  → japonés
 *
 * Deben coincidir con backend/utilidades/paginaTour.js, que sirve esas
 * mismas direcciones con el texto ya en el HTML.
 */

export function rutaTour(id, idioma = 'es') {
  const prefijo = idioma === 'es' ? '' : `/${idioma}`;
  return `${prefijo}/tour/${encodeURIComponent(id)}`;
}

/** Idioma que indica la direccion de un tour. */
export function idiomaDeRutaTour(pathname) {
  const coincidencia = pathname.match(/^\/(en|ja)\/tour\//);
  return coincidencia ? coincidencia[1] : 'es';
}
