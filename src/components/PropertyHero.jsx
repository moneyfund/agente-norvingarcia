import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';

const categories = [
  { to: '/propiedades?tipo=casa', label: 'Casas y residencias', image: '/img/esteli-patio.webp', alt: 'Patio interior de una residencia del portafolio' },
  { to: '/propiedades?categoria=terrenos-fincas', label: 'Terrenos y fincas', image: '/img/properties/MmYdZv6.webp', alt: 'Paisaje de una finca en Nicaragua' },
];

export default function PropertyHero() {
  function goToSearch() {
    const target = document.getElementById('buscar-propiedad');
    target?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
    target?.querySelector('button')?.focus({ preventScroll: true });
  }

  return (
    <section className="ng-commercial-hero" aria-labelledby="ng-hero-title">
      <div className="ng-wrap ng-commercial-grid">
        <div className="ng-commercial-copy">
          <p className="ng-commercial-kicker"><MapPin size={16} aria-hidden="true" /> Bienes raíces en Nicaragua</p>
          <h1 id="ng-hero-title">Tu próxima propiedad <span>empieza aquí.</span></h1>
          <p className="ng-commercial-description">Encontrá casas, terrenos y fincas con asesoría personal de Norvin García. Comprá o vendé con confianza.</p>
          <div className="ng-commercial-actions">
            <Link to="/propiedades" className="ng-button ng-button--wine">Explorar propiedades <ArrowUpRight size={19} aria-hidden="true" /></Link>
            <Link to="/contacto" className="ng-commercial-contact">Contactar al agente <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
          <div className="ng-commercial-credit">
            <div className="ng-commercial-agent"><strong>Norvin García</strong><span>Agente de Diamantes Realty Group</span></div>
            <button type="button" className="ng-icon-button" onClick={goToSearch} aria-label="Ir al buscador de propiedades"><ArrowDown size={20} aria-hidden="true" /></button>
          </div>
        </div>
        <div className="ng-commercial-media" aria-label="Explorar por tipo de propiedad">
          {categories.map(({ to, label, image, alt }, index) => (
            <Link to={to} key={to} className={'ng-commercial-tile ng-commercial-tile--' + (index === 0 ? 'home' : 'land')}>
              <img src={image} alt={alt} fetchPriority={index === 0 ? 'high' : 'auto'} decoding="async" width="1000" height="750" />
              <div className="ng-commercial-tile-label">
                <span>{label}</span><ArrowUpRight size={20} aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
