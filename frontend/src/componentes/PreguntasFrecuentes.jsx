/**
 * Preguntas frecuentes. Cada respuesta se despliega al tocar la pregunta
 * (<details>, sin JavaScript).
 *
 * - En la portada salen las primeras (limite) con un enlace a la pagina
 *   completa /preguntas-frecuentes.
 * - En /preguntas-frecuentes salen todas y se publican como datos
 *   estructurados FAQPage para Google y los buscadores con IA. Van solo en
 *   esa pagina, para no repetir el mismo FAQPage en dos direcciones.
 *
 * Las preguntas viven en traducciones/textos.js (preguntasFrecuentes).
 */

import { Link } from 'react-router-dom';

import ConEnfasis from './ConEnfasis.jsx';
import { IconoFlecha } from './Iconos.jsx';
import { usarIdioma } from '../contexto/ContextoIdioma.jsx';

export default function PreguntasFrecuentes({ limite, completa = false }) {
  const { t } = usarIdioma();
  const todas = t.preguntasFrecuentes || [];
  if (!todas.length) return null;

  const preguntas = limite && !completa ? todas.slice(0, limite) : todas;
  const hayMas = preguntas.length < todas.length;

  const datosEstructurados = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: todas.map(({ pregunta, respuesta }) => ({
      '@type': 'Question',
      name: pregunta,
      acceptedAnswer: { '@type': 'Answer', text: respuesta },
    })),
  };

  return (
    <section className="seccion preguntas" id="preguntas-frecuentes">
      {!completa && (
        <div className="cabeza-centrada revelar">
          <div className="entradilla entradilla-sola">{t.preguntasEntradilla}</div>
          <h2 className="titulo-seccion"><ConEnfasis texto={t.preguntasTitulo} /></h2>
        </div>
      )}

      <div className="preguntas-lista">
        {preguntas.map(({ pregunta, respuesta }) => (
          <details key={pregunta} className="pregunta">
            <summary>{completa ? <h2 className="pregunta-titulo">{pregunta}</h2> : pregunta}</summary>
            <p>{respuesta}</p>
          </details>
        ))}
      </div>

      {hayMas && (
        <div className="centrado preguntas-mas">
          <Link to="/preguntas-frecuentes" className="enlace-flecha">
            {t.preguntasVerTodas} <IconoFlecha tamano={16} />
          </Link>
        </div>
      )}

      {completa && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datosEstructurados) }} />
      )}
    </section>
  );
}
