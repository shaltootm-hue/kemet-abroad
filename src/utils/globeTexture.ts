export interface CountryGeoJsonGeometry {
  type: 'Polygon' | 'MultiPolygon' | string
  coordinates: unknown
}

export interface CountryGeoJsonFeature {
  type: 'Feature' | string
  geometry?: CountryGeoJsonGeometry | null
}

export interface GlobeTextureOptions {
  width?: number
  height?: number
}

const OCEAN_COLOR = '#EDEAE2'
const LAND_COLOR = '#E5E0D5'
const BORDER_COLOR = '#C8C2B4'
const BORDER_LINE_WIDTH = 0.75

type Position = [number, number]
type LinearRing = Position[]
type PolygonCoords = LinearRing[]

function projectEquirectangular(
  lng: number,
  lat: number,
  width: number,
  height: number,
): [number, number] {
  const x = ((lng + 180) / 360) * width
  const y = ((90 - lat) / 180) * height
  return [x, y]
}

function drawPolygon(
  ctx: CanvasRenderingContext2D,
  rings: PolygonCoords,
  width: number,
  height: number,
): void {
  ctx.beginPath()

  for (const ring of rings) {
    if (!Array.isArray(ring) || ring.length === 0) {
      continue
    }

    const [startLng, startLat] = ring[0]
    const [startX, startY] = projectEquirectangular(
      startLng,
      startLat,
      width,
      height,
    )
    ctx.moveTo(startX, startY)

    for (let i = 1; i < ring.length; i += 1) {
      const [lng, lat] = ring[i]
      const [x, y] = projectEquirectangular(lng, lat, width, height)
      ctx.lineTo(x, y)
    }

    ctx.closePath()
  }

  ctx.fill('evenodd')
  ctx.stroke()
}

export function createEditorialGlobeTexture(
  countriesGeoJson: readonly CountryGeoJsonFeature[],
  options: GlobeTextureOptions = {},
): string {
  if (typeof document === 'undefined') {
    return ''
  }

  const width = options.width ?? 2048
  const height = options.height ?? 1024

  try {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height

    const ctx = canvas.getContext('2d')
    if (!ctx) {
      return ''
    }

    ctx.fillStyle = OCEAN_COLOR
    ctx.fillRect(0, 0, width, height)

    ctx.fillStyle = LAND_COLOR
    ctx.strokeStyle = BORDER_COLOR
    ctx.lineWidth = Math.max(BORDER_LINE_WIDTH, (width / 2048) * 1.1)

    for (const feature of countriesGeoJson) {
      const geometry = feature.geometry
      if (!geometry) {
        continue
      }

      if (geometry.type === 'Polygon') {
        drawPolygon(ctx, geometry.coordinates as PolygonCoords, width, height)
      } else if (geometry.type === 'MultiPolygon') {
        const polygons = geometry.coordinates as PolygonCoords[]
        for (const polygon of polygons) {
          drawPolygon(ctx, polygon, width, height)
        }
      }
    }

    return canvas.toDataURL('image/png')
  } catch {
    return ''
  }
}
