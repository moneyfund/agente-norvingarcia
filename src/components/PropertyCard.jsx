import { ArrowUpRight, Bath, BedDouble, Heart, MapPin, Ruler } from 'lucide-react';
import { Link } from 'react-router-dom';
import { applyImageFallback, formatUSD, isPositiveNumber, operationLabel, pricePerArea, propertyCover, propertyUnit } from '../utils/propertyPresentation';

export function PropertySkeleton() {
  return (
    <div className="ng-card-skeleton" aria-hidden="true">
      <div />
      <span />
      <span />
    </div>
  );
}

function PropertyCard({ property, variant = 'standard', duplicate = false }) {
  const title = property.titulo || property.title || 'Propiedad';
  const unit = propertyUnit(property.unidadMedida);
  const perArea = pricePerArea(property);
  const area = isPositiveNumber(property.area) ? property.area : property.areaConstruida;

  return (
    <article className={`ng-property-card ng-property-card--${variant}`} aria-hidden={duplicate || undefined}>
      <Link to={`/propiedad/${property.id}`} state={{ property }} className="ng-card-link" tabIndex={duplicate ? -1 : undefined}>
        <div className="ng-card-media">
          <img
            src={propertyCover(property)}
            alt=""
            loading="lazy"
            decoding="async"
            onError={applyImageFallback}
          />
          <div className="ng-card-badges">
            <span>{operationLabel(property)}</span>
            {property.premium && <span>Destacada</span>}
          </div>
        </div>
        <div className="ng-card-body">
          {property.tipo && <p className="ng-card-type">{property.tipo}</p>}
          <h3>{title}</h3>
          <div className="ng-card-summary">
            <p className="ng-card-price">{formatUSD(property.precio)}</p>
            {property.ubicacion && <p className="ng-card-location"><MapPin size={14} aria-hidden="true" />{property.ubicacion}</p>}
          </div>
          <div className="ng-card-specs">
            {isPositiveNumber(area) && <span><Ruler size={15} aria-hidden="true" />{area} {unit.short}</span>}
            {isPositiveNumber(property.habitaciones) && <span><BedDouble size={16} aria-hidden="true" />{property.habitaciones} hab.</span>}
            {isPositiveNumber(property.banos) && <span><Bath size={15} aria-hidden="true" />{property.banos} baños</span>}
            {Boolean(property.likes?.length) && <span className="ng-card-likes" aria-label={`${property.likes.length} me gusta`}><Heart size={14} aria-hidden="true" />{property.likes.length}</span>}
          </div>
          <div className="ng-card-action-row">
            {perArea !== null && <p className="ng-card-unit">{formatUSD(perArea)} / {unit.long}</p>}
            <span className="ng-card-view" aria-hidden="true">Ver propiedad <ArrowUpRight size={16} /></span>
          </div>
        </div>
      </Link>
    </article>
  );
}

export default PropertyCard;
