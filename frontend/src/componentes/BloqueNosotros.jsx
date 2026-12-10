/**
 * "Vivimos aqui": presentacion corta del equipo en la portada, con foto real
 * y enlace a la pagina completa de Quienes somos.
 */

import { Link } from 'react-router-dom';

import ConEnfasis from './ConEnfasis.jsx';
import { IconoFlecha } from './Iconos.jsx';
import { usarIdioma } from '../contexto/ContextoIdioma.jsx';

export default function BloqueNosotros() {
  const { t } = usarIdioma();

  return (
    <section className="seccion nosotros">
      <figure className="nosotros-foto revelar">
        <img src="/recursos/quienes-grupo-torii.webp" alt={t.nosotrosFotoAlt} loading="lazy" />
      </figure>
      <div className="nosotros-texto revelar">
        <div className="entradilla">{t.nosotrosEntradilla}</div>
        <h2 className="titulo-seccion"><ConEnfasis texto={t.nosotrosTitulo} /></h2>
        <p>{t.nosotrosTexto}</p>
        <p className="nosotros-idiomas">{t.nosotrosIdiomas}</p>
        <Link to="/quienes-somos" className="enlace-flecha">
          {t.nosotrosEnlace} <IconoFlecha tamano={16} />
        </Link>
      </div>
    </section>
  );
}
