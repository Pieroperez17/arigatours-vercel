/**
 * Pagina propia de un tour: /tour/<id>, /en/tour/<id> y /ja/tour/<id>.
 *
 * Es la misma ficha que se abre en el cajon de /tours, pero en su propia
 * direccion, para que se pueda compartir y para que Google y los asistentes
 * de IA la encuentren (el servidor ya la entrega con el texto en el HTML).
 *
 * El idioma lo manda la direccion: al llegar a /en/tour/x la web se pone en
 * ingles, y al cambiar de idioma con el selector se pasa a la direccion de
 * ese idioma.
 */

import { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';

import DetalleTour from '../componentes/DetalleTour.jsx';
import LlamadaFinal from '../componentes/LlamadaFinal.jsx';
import { Cargando, ErrorCarga } from '../componentes/Estado.jsx';
import PaginaNoEncontrada from './PaginaNoEncontrada.jsx';
import { usarIdioma } from '../contexto/ContextoIdioma.jsx';
import { usarPeticion } from '../ganchos/usarPeticion.js';
import { apiTours } from '../servicios/clienteApi.js';
import { idiomaDeRutaTour, rutaTour } from '../configuracion/rutasTour.js';

/** Texto plano corto para la descripcion de la pestana. */
function resumen(html = '') {
  const texto = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return texto.length > 158 ? `${texto.slice(0, 157).replace(/\s+\S*$/, '')}…` : texto;
}

export default function PaginaTour() {
  const { id } = useParams();
  const { pathname, search } = useLocation();
  const navegar = useNavigate();
  const { idioma, cambiarIdioma, t } = usarIdioma();
  const idiomaUrl = idiomaDeRutaTour(pathname);

  // Direccion → idioma de la web.
  useEffect(() => {
    if (idioma !== idiomaUrl) cambiarIdioma(idiomaUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idiomaUrl]);

  // Idioma elegido con el selector → direccion de ese idioma.
  const idiomaPrevio = useRef(idioma);
  useEffect(() => {
    if (idiomaPrevio.current === idioma) return;
    idiomaPrevio.current = idioma;
    if (idioma !== idiomaUrl) navegar(`${rutaTour(id, idioma)}${search}`);
  }, [idioma, idiomaUrl, id, search, navegar]);

  const { datos: tour, cargando, error, recargar } = usarPeticion(
    () => apiTours.obtener(id, idiomaUrl).catch((fallo) => {
      if (/no encontrado/i.test(fallo.message)) return null;
      throw fallo;
    }),
    [id, idiomaUrl]
  );

  useEffect(() => {
    if (!tour) return;
    document.title = `${tour.titulo} | ArigaTours`;
    const descripcion = document.querySelector('meta[name="description"]');
    if (descripcion) descripcion.setAttribute('content', resumen(tour.descripcion));
  }, [tour]);

  if (cargando) return <div className="pagina-tour"><Cargando mensaje={t.cargandoTours} /></div>;
  if (error) return <div className="pagina-tour"><ErrorCarga mensaje={t.errorTours} alReintentar={recargar} /></div>;
  if (!tour || !tour.activo) return <PaginaNoEncontrada />;

  const esExperiencia = tour.tipo === 'experiencia';
  const fechaConsulta = new URLSearchParams(search).get('fecha');

  return (
    <>
      <div className="pagina-tour">
        <nav className="pagina-tour-volver" aria-label={t.navDestinos}>
          <Link to={esExperiencia ? '/experiencias' : '/tours'}>
            ← {esExperiencia ? t.volverExperiencias : t.volverTours}
          </Link>
        </nav>
        <DetalleTour tour={tour} fechaConsulta={fechaConsulta} comoPagina />
      </div>

      <LlamadaFinal />
    </>
  );
}
