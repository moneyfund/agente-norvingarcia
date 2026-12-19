import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import PropertyCard, { PropertySkeleton } from './PropertyCard';

const SPEED = 36; // CSS pixels per second, independent of monitor refresh rate.

export default function PropertyRail({ properties, title, loading = false, lead = false, autoplay = false, children }) {
  const rail = useRef(null);
  const [overflow, setOverflow] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [paused, setPaused] = useState(false);
  const hovered = useRef(false);
  const interacting = useRef(false);
  const resumeAt = useRef(0);
  const visible = useRef(true);
  const key = properties.map(property => property.id).join('|');
  const looping = autoplay && overflow && !reducedMotion;

  function cycleWidth() {
    const el = rail.current;
    const first = el?.children[0];
    const repeat = el?.children[properties.length];
    return first && repeat ? repeat.offsetLeft - first.offsetLeft : 0;
  }

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    el.scrollLeft = 0;
    setPaused(false);
    resumeAt.current = 0;

    const measure = () => {
      const first = el.children[0];
      const last = el.children[properties.length - 1];
      const width = first && last ? last.offsetLeft + last.offsetWidth - first.offsetLeft : 0;
      setOverflow(!loading && properties.length > 1 && width > el.clientWidth + 3);
    };
    measure();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    observer?.observe(el);
    window.addEventListener('resize', measure);
    return () => { observer?.disconnect(); window.removeEventListener('resize', measure); };
  }, [key, loading, properties.length]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const el = rail.current;
    if (!el || !looping) return;
    let frame = 0;
    let previous = 0;
    let remainder = 0;

    const observer = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
    }, { threshold: 0.08 }) : null;
    observer?.observe(el);

    function tick(time) {
      const elapsed = previous ? Math.min(time - previous, 80) : 0;
      previous = time;
      const cycle = cycleWidth();
      if (cycle > 0 && !paused && !hovered.current && !interacting.current && time >= resumeAt.current &&
          visible.current && !document.hidden && !el.contains(document.activeElement)) {
        remainder += SPEED * elapsed / 1000;
        const pixels = Math.floor(remainder);
        remainder -= pixels;
        if (pixels) {
          const next = el.scrollLeft + pixels;
          el.scrollLeft = next >= cycle ? next % cycle : next;
        }
      } else {
        remainder = 0;
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); observer?.disconnect(); };
  }, [looping, paused, key, properties.length]);

  function defer() { resumeAt.current = performance.now() + 2400; }

  function scroll(direction) {
    const el = rail.current;
    if (!el) return;
    defer();
    const cycle = looping ? cycleWidth() : 0;
    const step = el.clientWidth * .85;
    if (cycle && direction < 0 && el.scrollLeft < step) el.scrollLeft += cycle;
    if (cycle && direction > 0 && el.scrollLeft + step >= 2 * cycle) el.scrollLeft %= cycle;
    el.scrollBy({ left: step * direction, behavior: reducedMotion ? 'instant' : 'smooth' });
  }

  const repeats = looping ? [0, 1, 2] : [0];

  return (
    <>
      <div className="ng-section-heading">
        <h2 className="ng-display">{title}</h2>
        {overflow && <div className="ng-rail-buttons">
          {looping && <button type="button" className="ng-icon-button ng-rail-play" aria-label={paused ? 'Reanudar carrusel' : 'Pausar carrusel'} onClick={() => setPaused(value => !value)}>{paused ? <Play size={16} /> : <Pause size={16} />}</button>}
          <button type="button" aria-label={`Anterior · ${title}`} className="ng-icon-button" onClick={() => scroll(-1)}><ChevronLeft size={20} /></button>
          <button type="button" aria-label={`Siguiente · ${title}`} className="ng-icon-button" onClick={() => scroll(1)}><ChevronRight size={20} /></button>
        </div>}
      </div>
      {children}
      <div
        ref={rail}
        className={`ng-property-rail${lead ? ' ng-property-rail--lead' : ''}${autoplay ? ' ng-property-rail--auto' : ''}${looping ? ' ng-property-rail--loop' : ''}`}
        role="region" aria-label={title} aria-busy={loading}
        tabIndex={overflow ? 0 : undefined}
        onPointerEnter={event => { if (event.pointerType === 'mouse') hovered.current = true; }}
        onPointerLeave={() => { hovered.current = false; interacting.current = false; defer(); }}
        onPointerDown={() => { interacting.current = true; defer(); }}
        onPointerUp={() => { interacting.current = false; defer(); }}
        onPointerCancel={() => { interacting.current = false; defer(); }}
        onWheel={defer}
        onKeyDown={event => {
          if (event.target !== event.currentTarget || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
          event.preventDefault();
          scroll(event.key === 'ArrowRight' ? 1 : -1);
        }}
      >
        {loading && Array.from({ length: 3 }, (_, index) => <PropertySkeleton key={index} />)}
        {!loading && repeats.flatMap(copy => properties.map((property, index) => (
          <PropertyCard key={`${copy}-${property.id}`} property={property} duplicate={copy !== 0} variant={lead && index === 0 ? 'lead' : 'standard'} />
        )))}
      </div>
    </>
  );
}
