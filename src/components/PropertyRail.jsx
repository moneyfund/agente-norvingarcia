import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import useEmblaCarousel from 'embla-carousel-react';
import AutoScroll from 'embla-carousel-auto-scroll';
import { useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Bath, BedDouble, MapPin, Pause, Play, Ruler } from 'lucide-react';
import {
  applyImageFallback, formatUSD, isPositiveNumber, operationLabel, pricePerArea, propertyCover, propertyUnit,
} from '../utils/propertyPresentation';

// Center the complete visible cards while letting the adjacent photos peek in.
function alignCards(width, slide) {
  return (width - slide * Math.floor(width / slide + 0.01)) / 2;
}

// Preserve authored mixed case, but make the all-caps legacy headlines easier to scan.
function listingTitle(text) {
  if (text !== text.toUpperCase()) return text;
  return text.toLowerCase().replace(/\s*–\s*/g, ' – ').replace(/\p{L}+/gu, (word, index) => {
    if (index && /^(a|de|del|el|en|la|las|los|y|con)$/.test(word)) return word;
    return word[0].toUpperCase() + word.slice(1);
  });
}

function FeaturedCard({ property }) {
  const unit = propertyUnit(property.unidadMedida);
  const perArea = pricePerArea(property);
  const area = isPositiveNumber(property.area) ? property.area : property.areaConstruida;
  const specs = [
    { value: area, label: unit.short, Icon: Ruler },
    { value: property.habitaciones, label: 'hab.', Icon: BedDouble },
    { value: property.banos, label: Number(property.banos) === 1 ? 'baño' : 'baños', Icon: Bath },
  ].filter(({ value }) => isPositiveNumber(value));

  return (
    <article className="ng-reel-slide">
      <Link className="ng-listing" to={`/propiedad/${property.id}`} state={{ property }} draggable={false}>
        <div className="ng-listing-photo">
          <img src={propertyCover(property)} alt="" loading="lazy" decoding="async" draggable={false} onError={applyImageFallback} />
          <span className="ng-listing-status">{property.tipo && `${listingTitle(property.tipo)} · `}{operationLabel(property)}</span>
          <div className="ng-listing-prices">
            <strong>{formatUSD(property.precio)}</strong>
            {perArea !== null && <span>{formatUSD(perArea)} / {unit.short}</span>}
          </div>
        </div>
        <div className="ng-listing-info">
          <div className="ng-listing-heading">
            <div>
              <h3>{listingTitle(property.titulo || property.title || 'Propiedad')}</h3>
              {property.ubicacion && <p><MapPin size={15} aria-hidden="true" /><span>{property.ubicacion}</span></p>}
            </div>
            <span className="ng-listing-open" aria-hidden="true"><ArrowUpRight size={19} /></span>
          </div>
          {specs.length > 0 && (
            <div className="ng-listing-specs">
              {specs.map(({ value, label, Icon }) => (
                <span key={label}><Icon size={17} aria-hidden="true" />{value} {label}</span>
              ))}
            </div>
          )}
        </div>
      </Link>
    </article>
  );
}

export default function PropertyRail({ properties, recent, loading, tabs, children }) {
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(Boolean(reduced));
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [scrollable, setScrollable] = useState(false);
  const plugins = useMemo(() => [AutoScroll({
    speed: 0.65, playOnInit: false, stopOnFocusIn: false, stopOnInteraction: true,
  })], []);
  const [rail, api] = useEmblaCarousel({ loop: true, align: alignCards, duration: reduced ? 0 : 23 }, plugins);
  const running = !paused && !hovered && !focused;

  useEffect(() => {
    if (!api) return;
    const root = api.rootNode();
    let visible = false;
    let dragging = false;
    function update(delay = 0) {
      const auto = api.plugins().autoScroll;
      const canScroll = api.scrollSnapList().length > 1;
      setScrollable(canScroll);
      if (canScroll && running && visible && !document.hidden && !dragging) auto.play(delay);
      else auto.stop();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update(700);
    });
    const refresh = () => update();
    const down = () => { dragging = true; update(); };
    const up = () => { dragging = false; update(1600); };
    observer.observe(root);
    api.on('reInit', refresh).on('pointerDown', down).on('pointerUp', up);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      observer.disconnect();
      api.off('reInit', refresh).off('pointerDown', down).off('pointerUp', up);
      document.removeEventListener('visibilitychange', refresh);
      api.plugins()?.autoScroll?.stop();
    };
  }, [api, running]);

  function step(direction) {
    if (!api) return;
    const auto = api.plugins().autoScroll;
    auto.stop();
    if (direction > 0) api.scrollNext();
    else api.scrollPrev();
    if (running) auto.play(1800);
  }

  return (
    <>
      <div className="ng-reel-heading">
        <h2>Propiedades <em>{recent ? 'recientes' : 'destacadas'}</em></h2>
        {scrollable && (
          <div className="ng-reel-controls">
            <button type="button" aria-label={paused ? 'Reproducir carrusel' : 'Pausar carrusel'} onClick={() => setPaused(value => !value)}>
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>
            <button type="button" aria-label="Propiedad anterior" onClick={() => step(-1)}><ArrowLeft size={20} /></button>
            <button type="button" aria-label="Propiedad siguiente" onClick={() => step(1)}><ArrowRight size={20} /></button>
          </div>
        )}
      </div>
      {tabs}
      {children}
      <div className="ng-reel" ref={rail} role="region" aria-roledescription="carrusel" aria-label="Propiedades" aria-busy={loading}
        onPointerMove={event => { if (event.pointerType === 'mouse' && !event.buttons) setHovered(true); }}
        onPointerLeave={() => setHovered(false)}
        onFocus={event => setFocused(event.target.matches(':focus-visible'))}
        onBlur={() => setFocused(false)}
        onKeyDown={event => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          step(event.key === 'ArrowRight' ? 1 : -1);
        }}>
        <div className="ng-reel-track">
          {loading && [0, 1, 2].map(id => <div key={id} className="ng-reel-slide" aria-hidden="true"><div className="ng-listing-placeholder" /></div>)}
          {!loading && properties.map(property => <FeaturedCard key={property.id} property={property} />)}
        </div>
      </div>
    </>
  );
}
