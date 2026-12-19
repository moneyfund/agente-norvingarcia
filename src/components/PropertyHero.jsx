import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, Gem, House, Map, MapPin,
  Search, SlidersHorizontal, Tag, Wallet, X,
} from 'lucide-react';

// Category photography under the Unsplash License (https://unsplash.com/license).
// Alef Morais — https://unsplash.com/photos/xtFFdRfyK4I
// Dhan Sugui — https://unsplash.com/photos/AgPj0maIEEs
// Mario von Rotz — https://unsplash.com/photos/MCVismTQfm0
const scenes = [
  { photo: 'residencia', name: 'Casas', path: '/propiedades?tipo=casa' },
  { photo: 'finca', name: 'Fincas', path: '/propiedades?categoria=terrenos-fincas' },
  { photo: 'terreno', name: 'Terrenos', path: '/propiedades?tipo=terreno' },
];
const types = ['casa', 'apartamento', 'terreno', 'finca', 'quinta', 'lote', 'bodega', 'hotel', 'propiedad comercial', 'edificio'];

function SearchFields() {
  return (
    <>
      <label className="ng-find-field">
        <MapPin aria-hidden="true" />
        <span>Ubicación</span>
        <input name="ubicacion" type="search" placeholder="Ciudad o zona" />
      </label>
      <label className="ng-find-field">
        <House aria-hidden="true" />
        <span>Tipo de propiedad</span>
        <select name="tipo">
          <option value="">Todos los tipos</option>
          <option value="terrenos-fincas">Terrenos y fincas</option>
          {types.map(type => <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>)}
        </select>
        <ChevronDown aria-hidden="true" />
      </label>
      <label className="ng-find-field">
        <Tag aria-hidden="true" />
        <span>Operación</span>
        <select name="operacion">
          <option value="">Venta y alquiler</option>
          <option value="venta">Venta</option>
          <option value="alquiler">Alquiler</option>
        </select>
        <ChevronDown aria-hidden="true" />
      </label>
      <label className="ng-find-field">
        <Wallet aria-hidden="true" />
        <span>Precio máximo</span>
        <input name="precio" type="number" min="0" step="any" inputMode="decimal" placeholder="Sin límite (US$)" />
      </label>
      <button className="ng-find-submit" type="submit"><Search size={20} aria-hidden="true" /> Buscar</button>
    </>
  );
}

function CoverSearch() {
  const dialog = useRef(null);
  const navigate = useNavigate();
  function search(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(event.currentTarget)) {
      if (!value.trim()) continue;
      if (key === 'tipo' && value === 'terrenos-fincas') params.set('categoria', value);
      else params.set(key, value.trim());
    }
    if (dialog.current.open) dialog.current.close();
    navigate({ pathname: '/propiedades', search: params.toString() });
  }

  return (
    <div id="buscar-propiedad">
      <form className="ng-find-bar" role="search" aria-label="Buscar propiedades" onSubmit={search}>
        <SearchFields />
      </form>
      <button className="ng-find-open" type="button" aria-haspopup="dialog" onClick={() => dialog.current.showModal()}>
        <Search size={20} aria-hidden="true" /> Buscar propiedades
        <SlidersHorizontal size={19} aria-hidden="true" />
      </button>
      <dialog ref={dialog} className="ng-find-sheet" aria-labelledby="ng-find-title"
        onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
        <form role="search" onSubmit={search}>
          <div className="ng-find-header">
            <h2 id="ng-find-title">Buscar propiedades</h2>
            <button type="button" aria-label="Cerrar búsqueda" onClick={() => dialog.current.close()}><X size={21} /></button>
          </div>
          <SearchFields />
        </form>
      </dialog>
    </div>
  );
}

export default function PropertyHero() {
  const [index, setIndex] = useState(0);
  const swipe = useRef(null);
  const scene = scenes[index];
  function move(direction) {
    setIndex(current => (current + direction + scenes.length) % scenes.length);
  }
  function startSwipe(event) {
    swipe.current = event.touches.length === 1 && !event.target.closest('button, a') ? event.touches[0] : null;
  }
  function endSwipe(event) {
    if (!swipe.current) return;
    const dx = event.changedTouches[0].clientX - swipe.current.clientX;
    const dy = event.changedTouches[0].clientY - swipe.current.clientY;
    swipe.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1);
  }

  return (
    <section className="ng-cover" aria-labelledby="ng-cover-title">
      <div className="ng-cover-photos" aria-hidden="true">
        {scenes.map(({ photo }, position) => (
          <picture key={photo}>
            <source media="(max-width: 680px)" srcSet={`/brand/portada/${photo}-1080.webp`} />
            <img className={position === index ? 'is-current' : ''} src={`/brand/portada/${photo}.webp`}
              alt="" width="2048" height={photo === 'terreno' ? 1365 : 1152}
              fetchpriority={position === index ? 'high' : 'low'} />
          </picture>
        ))}
      </div>
      <div className="ng-wrap ng-cover-inner">
        <div className="ng-cover-stage" onTouchStart={startSwipe} onTouchEnd={endSwipe}>
          <div className="ng-cover-copy">
            <p className="ng-cover-byline"><Gem size={18} strokeWidth={1.4} aria-hidden="true" /> Diamantes Realty Group</p>
            <h1 id="ng-cover-title">Bienes raíces en <em>Nicaragua</em></h1>
            <p className="ng-cover-summary">Soy <Link to="/contacto" aria-label="Contactar a Norvin García">Norvin García</Link>. Te acompaño a comprar o vender casas, terrenos y fincas.</p>
            <div className="ng-cover-actions">
              <Link to="/propiedades"><span>Explorar propiedades</span> <ArrowUpRight size={19} aria-hidden="true" /></Link>
              <Link to="/mapa"><Map size={18} aria-hidden="true" /> Ver mapa</Link>
            </div>
          </div>
          <div className="ng-cover-nav" role="group" aria-label="Vistas por tipo de propiedad">
            <div className="ng-cover-caption" aria-live="polite" aria-atomic="true">
              <span aria-hidden="true">0{index + 1}<span /></span>
              <Link to={scene.path} aria-label={`Ver ${scene.name.toLowerCase()}`}>{scene.name} <ArrowUpRight size={15} aria-hidden="true" /></Link>
            </div>
            <button type="button" aria-label="Vista anterior" onClick={() => move(-1)}><ArrowLeft size={21} /></button>
            <button type="button" aria-label="Vista siguiente" onClick={() => move(1)}><ArrowRight size={21} /></button>
          </div>
        </div>
        <CoverSearch />
      </div>
    </section>
  );
}
