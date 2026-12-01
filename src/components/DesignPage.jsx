import ScrollReveal from './ScrollReveal'
import layout from '../design/canva/layout.json'

const artwork = import.meta.glob('../design/canva/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

export const coordinate = value => `${value / 10.8}cqw`
export const position = ({ left, top, width, height }) => ({
  position: 'absolute',
  left: coordinate(left),
  top: coordinate(top),
  width: coordinate(width),
  height: coordinate(height),
})

const mapSearch = venue => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue)}`
const links = {
  countdown: '#countdown',
  'ceremony-map': import.meta.env.VITE_CEREMONY_MAP_URL || mapSearch('San Vicente Ferrer Parish Church, Surigao City'),
  'reception-map': import.meta.env.VITE_RECEPTION_MAP_URL || mapSearch('Gateway Hotel, Surigao City'),
}
const linkLabels = {
  'ceremony-map': 'Google Maps directions to San Vicente Ferrer Parish Church',
  'reception-map': 'Google Maps directions to Gateway Hotel',
}
const fonts = {
  copy: 'var(--font-copy)',
  script: 'var(--font-script)',
  display: 'var(--font-display)',
  names: 'var(--font-script)',
}
const rsvpClosingStart = 1361
const paper = '#fbf8f2'
const url = file => artwork[`../design/canva/${file}.webp`]

function spriteStyle(sprite, width, height) {
  const scaleX = width / sprite.width
  const scaleY = height / sprite.height
  return {
    backgroundImage: `url(${url(`page-${sprite.page}`)})`,
    backgroundSize: `${coordinate(sprite.sheetWidth * scaleX)} ${coordinate(sprite.sheetHeight * scaleY)}`,
    backgroundPosition: `${coordinate(-sprite.x * scaleX)} ${coordinate(-sprite.y * scaleY)}`,
    backgroundRepeat: 'no-repeat',
  }
}

function RsvpFrame({ layer }) {
  // Keep the corner artwork at its original scale while the sides follow the form height.
  const { sprite } = layer
  const cornerHeight = 80
  const displayCornerHeight = cornerHeight * layer.height / sprite.height
  const sideHeight = sprite.height - cornerHeight

  return (
    <ScrollReveal
      className="pointer-events-none absolute bottom-0"
      style={{ left: coordinate(layer.left), top: coordinate(layer.top), width: coordinate(layer.width) }}
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0"
        style={{
          ...spriteStyle(sprite, layer.width, layer.height),
          bottom: coordinate(displayCornerHeight),
          backgroundSize: `${sprite.sheetWidth / sprite.width * 100}% ${sprite.sheetHeight / sideHeight * 100}%`,
          backgroundPosition: `${sprite.x / (sprite.sheetWidth - sprite.width) * 100}% ${sprite.y / (sprite.sheetHeight - sideHeight) * 100}%`,
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0"
        style={{
          ...spriteStyle({ ...sprite, y: sprite.y + sideHeight, height: cornerHeight }, layer.width, displayCornerHeight),
          height: coordinate(displayCornerHeight),
        }}
      />
    </ScrollReveal>
  )
}

function TextLayer({ layer }) {
  const isMap = Boolean(linkLabels[layer.link])
  const Tag = layer.link ? 'a' : layer.heading && layer.runs.length === 1 ? `h${layer.heading}` : 'div'
  const style = {
    textTransform: layer.caps ? 'uppercase' : undefined,
    fontSize: coordinate(layer.runs[0].size),
    lineHeight: layer.lineHeight ?? (layer.name === 'names' ? 1.28 : 1.38),
  }

  return (
    <Tag
      href={links[layer.link]}
      aria-label={linkLabels[layer.link]}
      target={isMap ? '_blank' : undefined}
      rel={isMap ? 'noreferrer' : undefined}
      className={layer.link
        ? 'relative block whitespace-pre-line text-center text-ink underline decoration-1 underline-offset-4 after:absolute after:-inset-y-3 after:-inset-x-2 focus-visible:outline focus-visible:outline-offset-4'
        : 'whitespace-pre-line text-center text-ink'}
      style={style}
    >
      {layer.runs.map((run, index) => {
        const Run = index === 0 && layer.heading && layer.runs.length > 1 ? `h${layer.heading}` : 'span'
        return (
          <Run
            key={index}
            style={{
              color: run.color,
              fontFamily: fonts[run.font],
              fontSize: coordinate(run.size),
              lineHeight: 'inherit',
              letterSpacing: run.font === 'copy' ? '0.07em' : undefined,
              textDecoration: run.underline ? 'underline' : undefined,
            }}
          >
            {run.text}
          </Run>
        )
      })}
    </Tag>
  )
}

function DesignLayer({ layer, active, delay }) {
  const style = layer.sprite ? spriteStyle(layer.sprite, layer.width, layer.height) : {}
  const artStyle = {
    ...style,
    backgroundColor: layer.ink ? 'var(--color-ink)' : layer.color,
    mask: layer.ink ? `url(${url(`art-${layer.asset}`)}) center / 100% 100% no-repeat` : undefined,
    borderRadius: layer.outline ? coordinate(94) : layer.color && layer.width === layer.height ? '50%' : undefined,
    border: layer.outline ? '1px solid #66132270' : undefined,
    transform: layer.rotation ? `rotate(${layer.rotation}deg)` : undefined,
  }

  return (
    <ScrollReveal style={position(layer)} side={layer.side} delay={delay} active={active} animate={!layer.staticArt}>
      {layer.runs ? <TextLayer layer={layer} /> : layer.asset && !layer.ink ? (
        <img
          src={url(`art-${layer.asset}`)}
          alt={layer.label ?? ''}
          draggable="false"
          loading="lazy"
          decoding="async"
          className={layer.name === 'draped-curtains' ? 'block size-full invitation-curtains' : 'block size-full'}
          style={artStyle}
        />
      ) : (
        <div
          role={layer.label ? 'img' : undefined}
          aria-label={layer.label}
          aria-hidden={layer.label ? undefined : true}
          className="size-full"
          style={artStyle}
        />
      )}
    </ScrollReveal>
  )
}

export default function DesignPage({ pageNumber, id, label, active = true, children }) {
  const layers = layout[pageNumber]
  const isRsvp = pageNumber === 11
  const renderLayer = (layer, index) => (
    <DesignLayer key={layer.name} layer={layer} active={active} delay={layer.side ? index % 3 * 0.05 : 0} />
  )

  return (
    <section
      id={id}
      aria-label={label}
      className="relative isolate overflow-hidden"
      style={{
        backgroundColor: paper,
        aspectRatio: isRsvp ? undefined : `1080 / ${pageNumber === 4 ? 1740 : 2000}`,
        paddingBottom: isRsvp ? coordinate(90) : undefined,
      }}
    >
      {isRsvp ? (
        <>
          <div className="relative" style={{ paddingTop: coordinate(942), paddingBottom: coordinate(74), minHeight: coordinate(rsvpClosingStart) }}>
            {layers.filter(layer => layer.top < rsvpClosingStart).map((layer, index) =>
              layer.name === 'rsvp-frame-lower'
                ? <RsvpFrame key={layer.name} layer={layer} />
                : renderLayer(layer, index),
            )}
            {children}
          </div>
          <div className="relative" style={{ height: coordinate(2000 - rsvpClosingStart) }}>
            {layers.filter(layer => layer.top >= rsvpClosingStart).map(
              (layer, index) => renderLayer({ ...layer, top: layer.top - rsvpClosingStart }, index),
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
