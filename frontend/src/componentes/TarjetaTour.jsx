/**
 * Tarjeta de un tour: la foto en vertical a sangre, con la ciudad y el
 * titulo encima. Al pasar el raton (o al enfocarla con el teclado) sube un
 * panel con la duracion y el precio; en pantallas tactiles, donde no hay
 * hover, ese panel se ve siempre.
 *
 * Con "destino" es un Link; con "alElegir", un enlace real a la pagina del
 * tour (/tour/<id>) que, con un clic normal, abre la ficha en el cajon como
 * siempre. Con Ctrl o Cmd, o con el boton central, abre la pagina propia en
 * otra pestana. El enlace es lo que siguen Google y los asistentes de IA.
 */

import { Link } from 'react-router-dom';
import { IconoReloj, IconoFlecha } from './Iconos.jsx';
import { usarIdioma } from '../contexto/ContextoIdioma.jsx';
import { rutaTour } from '../configuracion/rutasTour.js';

export default function TarjetaTour({ tour, etiqueta, destino, alElegir, seleccionada = false }) {
  const { t, idioma } = usarIdioma();

  const contenido = (
    <>
      {/* Sin foto todavia (p. ej. una experiencia recien cargada) queda el fondo, sin icono roto. */}
      {(tour.galeria?.[0] || tour.imagen) && (
        <img src={tour.galeria?.[0] || tour.imagen} alt="" loading="lazy" draggable="false" />
      )}
      <span className="tarjeta-velo" aria-hidden="true" />

      <div className="tarjeta-texto">
        {etiqueta && <span className="tarjeta-etiqueta">{etiqueta}</span>}
        <h3>{tour.titulo}</h3>

        <div className="tarjeta-panel">
          {tour.duracion && (
            <span className="tarjeta-duracion"><IconoReloj tamano={15} /> {tour.duracion}</span>
          )}
          {tour.precio && <span className="tarjeta-precio">{tour.precio}</span>}
          <span className="tarjeta-mas">{t.verDetalles} <IconoFlecha tamano={16} /></span>
        </div>
      </div>
    </>
  );

  const clase = `tarjeta revelar${seleccionada ? ' seleccionada' : ''}`;

  if (destino) {
    return <Link to={destino} className={clase}>{contenido}</Link>;
  }

  return (
    <a
      href={rutaTour(tour.id, idioma)}
      className={clase}
      onClick={(evento) => {
        if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.button !== 0) return;
        evento.preventDefault();
        alElegir(tour);
      }}
    >
      {contenido}
    </a>
  );
}
