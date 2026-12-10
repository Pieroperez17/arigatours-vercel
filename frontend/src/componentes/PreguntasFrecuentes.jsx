/**
 * Preguntas frecuentes de la portada. Cada respuesta se despliega al tocar
 * la pregunta (<details>, sin JavaScript). Tambien se publican como datos
 * estructurados FAQPage para Google y los buscadores con IA.
 *
 * Las preguntas viven en traducciones/textos.js (preguntasFrecuentes).
 */

import ConEnfasis from './ConEnfasis.jsx';
import { usarIdioma } from '../contexto/ContextoIdioma.jsx';

export default function PreguntasFrecuentes() {
  const { t } = usarIdioma();
  const preguntas = t.preguntasFrecuentes || [];
  if (!preguntas.length) return null;

  const datosEstructurados = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: preguntas.map(({ pregunta, respuesta }) => ({
      '@type': 'Question',
      name: pregunta,
      acceptedAnswer: { '@type': 'Answer', text: respuesta },
    })),
  };

  return (
    <section className="seccion preguntas" id="preguntas-frecuentes">
      <div className="cabeza-centrada revelar">
        <div className="entradilla entradilla-sola">{t.preguntasEntradilla}</div>
        <h2 className="titulo-seccion"><ConEnfasis texto={t.preguntasTitulo} /></h2>
      </div>

      <div className="preguntas-lista">
        {preguntas.map(({ pregunta, respuesta }) => (
          <details key={pregunta} className="pregunta">
            <summary>{pregunta}</summary>
            <p>{respuesta}</p>
          </details>
        ))}
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datosEstructurados) }} />
    </section>
  );
}
