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

function RsvpFrame({ layer, page, active }) {
  // Stretch the sides to the form height while keeping the bottom corners at their original scale.
  const cornerHeight = 80
  const sideHeight = layer.height - cornerHeight
  const corners = { ...layer, atlasY: layer.atlasY + sideHeight }
  const art = atlasStyle(page, layer)

  return (
    <ScrollReveal
      className="pointer-events-none absolute bottom-0"
      style={{ left: point(layer.left), top: point(layer.top), width: point(layer.width), zIndex: layer.paintOrder }}
      active={active}
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0"
        style={{
          ...art,
          bottom: point(cornerHeight),
          backgroundSize: `${page.width / layer.width * 100}% ${page.height / sideHeight * 100}%`,
          backgroundPosition: `${layer.atlasX / (page.width - layer.width) * 100}% ${layer.atlasY / (page.height - sideHeight) * 100}%`,
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0"
        style={{ ...atlasStyle(page, corners), height: point(cornerHeight) }}
      />
    </ScrollReveal>
  )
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
          <div className="relative" style={{ paddingTop: point(685), paddingBottom: point(55), minHeight: point(closingStart) }}>
            {layers.filter(layer => layer.top < closingStart).map((layer, index) =>
              layer.name === 'rsvp-frame-lower'
                ? <RsvpFrame key={layer.name} layer={layer} page={page} active={active} />
                : renderLayer(layer, index),
            )}
            {children}
          </div>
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
