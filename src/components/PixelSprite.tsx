type PixelSpriteProps = {
  /** One string per row, one letter per pixel; '.' is an empty pixel. */
  rows: string[]
  /** Letter → colour. */
  palette: Record<string, string>
  /** Colour for 's' pixels, for sprites that are tinted per item. */
  tint?: string
  /** Leave out for decorative sprites; they are then hidden from screen readers. */
  label?: string
  className?: string
}

export default function PixelSprite({ rows, palette, tint, label, className }: PixelSpriteProps) {
  return (
    <svg
      className={className}
      viewBox={`0 0 ${rows[0].length} ${rows.length}`}
      shapeRendering="crispEdges"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {rows.flatMap((row, y) =>
        [...row].map((c, x) =>
          c === '.' ? null : (
            <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={tint && c === 's' ? tint : palette[c]} />
          ),
        ),
      )}
    </svg>
  )
}
