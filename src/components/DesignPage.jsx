import ScrollReveal from './ScrollReveal'
import layout from '../design/canva/layout.json'

const atlases = import.meta.glob('../design/canva/page-*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})
const pages = new Map(layout.map(page => [page.page, page]))

export const coordinate = value => `${value / 10.8}cqw`
export const point = value => coordinate(value * 4 / 3)
export const position = element => ({
  position: 'absolute',
  left: point(element.left),
  top: point(element.top),
  width: point(element.width),
  height: point(element.height),
})

const mapSearch = venue => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue)}`
const links = {
  countdown: '#countdown',
  'ceremony-map': import.meta.env.VITE_CEREMONY_MAP_URL || mapSearch('San Vicente Ferrer Parish Church, Surigao City'),
  'reception-map': import.meta.env.VITE_RECEPTION_MAP_URL || mapSearch('Gateway Hotel, Surigao City'),
}
const heroNames = ['mars', 'ampersand', 'strawberry']

function atlasStyle(page, layer) {
  return {
    backgroundImage: `url(${atlases[`../design/canva/page-${page.page}.webp`]})`,
    backgroundSize: `${point(page.width)} ${point(page.height)}`,
    backgroundPosition: `${point(-layer.atlasX)} ${point(-layer.atlasY)}`,
    backgroundRepeat: 'no-repeat',
  }
}

function DesignLayer({ layer, page, active }) {
  const isMap = layer.link?.endsWith('-map')
  const Tag = layer.link ? 'a' : 'div'
  const AccessibleText = layer.heading ? 'h2' : 'span'
  const heroName = page.page === 2 && heroNames.includes(layer.name)

  return (
    <ScrollReveal
      style={{ ...position(layer), zIndex: layer.paintOrder }}
      side={layer.side}
      delay={layer.delay}
      active={active}
      animate={layer.name !== 'draped-curtains'}
    >
      <Tag
        href={links[layer.link]}
        target={isMap ? '_blank' : undefined}
        rel={isMap ? 'noreferrer' : undefined}
        aria-label={layer.link ? layer.label : undefined}
        aria-hidden={heroName || !layer.label ? true : undefined}
        id={layer.name === 'reception' ? 'reception' : undefined}
        className={layer.link ? 'relative block size-full rounded-sm after:absolute after:-inset-x-3 after:-inset-y-3 focus-visible:outline focus-visible:outline-offset-4' : 'size-full'}
        style={atlasStyle(page, layer)}
      >
        {layer.label && !layer.link && !heroName && (
          <AccessibleText className="sr-only">{layer.label}</AccessibleText>
        )}
      </Tag>
    </ScrollReveal>
  )
}

export default function DesignPage({ pageNumber, id, label, active = true, children }) {
  const page = pages.get(pageNumber)
  const layers = page.layers
    .map((layer, paintOrder) => ({ ...layer, paintOrder }))
    .filter(layer => !layer.control)
    .sort((a, b) => a.top - b.top || a.left - b.left)

  const isRsvp = pageNumber === 10
  const closingStart = 991
  const renderLayer = (layer, index) => (
    <DesignLayer
      key={layer.name}
      layer={{ ...layer, delay: (index % 4) * 0.06 }}
      page={page}
      active={active}
    />
  )

  return (
    <section id={id} aria-label={label} className={`relative isolate overflow-hidden bg-paper ${isRsvp ? '' : 'aspect-[9/16]'}`}>
      {pageNumber === 2 && <h1 className="sr-only">Mars &amp; Strawberry</h1>}
      {isRsvp ? (
        <>
          {layers.filter(layer => layer.top < closingStart).map(renderLayer)}
          <div style={{ paddingTop: point(685) }}>{children}</div>
          <div className="relative" style={{ height: point(1440 - closingStart) }}>
            {layers.filter(layer => layer.top >= closingStart).map(
              (layer, index) => renderLayer({ ...layer, top: layer.top - closingStart }, index),
            )}
          </div>
        </>
      ) : (
        <>
          {layers.map(renderLayer)}
          {children}
        </>
      )}
    </section>
  )
}
