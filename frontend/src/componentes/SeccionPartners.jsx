/**
 * "Confian en nosotros": los partners B2B de ArigaTours en la portada,
 * como la destacada "Partners" de Instagram. Cada tarjeta lleva el logo,
 * el nombre y el tipo, y enlaza a la web del partner.
 *
 * Los partners viven en datos/partners.js y los textos en
 * traducciones/textos.js (partnersEntradilla, partnersTitulo, partnersTexto).
 */

import ConEnfasis from './ConEnfasis.jsx';
import { usarIdioma } from '../contexto/ContextoIdioma.jsx';
import { PARTNERS } from '../datos/partners.js';

export default function SeccionPartners() {
  const { t, idioma } = usarIdioma();
  if (!PARTNERS.length) return null;

  return (
    <section className="seccion partners" id="partners">
      <div className="cabeza-centrada revelar">
        <div className="entradilla entradilla-sola">{t.partnersEntradilla}</div>
        <h2 className="titulo-seccion"><ConEnfasis texto={t.partnersTitulo} /></h2>
        <p className="partners-texto">{t.partnersTexto}</p>
      </div>

      <ul className="partners-lista">
        {PARTNERS.map((partner) => (
          <li key={partner.id} className="revelar">
            <a className="partner" href={partner.url} target="_blank" rel="noopener noreferrer">
              <img src={partner.logo} alt={`${partner.nombre} logo`} width="120" height="120" loading="lazy" />
              <span className="partner-nombre">{partner.nombre}</span>
              <span className="partner-tipo">{partner.tipo[idioma] || partner.tipo.en}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
