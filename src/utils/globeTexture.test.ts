import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  createEditorialGlobeTexture,
  type CountryGeoJsonFeature,
} from './globeTexture'

const sampleFeatures: CountryGeoJsonFeature[] = [
  {
    type: 'Feature',
    geometry: {
      type: 'Polygon',
      coordinates: [
        [
          [0, 0],
          [90, 0],
          [90, 45],
          [0, 45],
          [0, 0],
        ],
      ],
    },
  },
  {
    type: 'Feature',
    geometry: {
      type: 'MultiPolygon',
      coordinates: [
        [
          [
            [-180, 90],
            [-90, 90],
            [-90, 0],
            [-180, 0],
            [-180, 90],
          ],
        ],
      ],
    },
  },
]

describe('createEditorialGlobeTexture', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('returns an empty string safely when 2D canvas context is unavailable', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)

    expect(createEditorialGlobeTexture(sampleFeatures)).toBe('')
  })

  it('renders ocean, equirectangular country polygons, and hairline borders onto an offscreen canvas', () => {
    const fillRect = vi.fn()
    const beginPath = vi.fn()
    const moveTo = vi.fn()
    const lineTo = vi.fn()
    const closePath = vi.fn()
    const fill = vi.fn()
    const stroke = vi.fn()

    const mockCtx = {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 0,
      fillRect,
      beginPath,
      moveTo,
      lineTo,
      closePath,
      fill,
      stroke,
    } as unknown as CanvasRenderingContext2D

    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(mockCtx)
    const toDataUrlSpy = vi
      .spyOn(HTMLCanvasElement.prototype, 'toDataURL')
      .mockReturnValue('data:image/png;base64,MOCK_TEXTURE')

    const result = createEditorialGlobeTexture(sampleFeatures, {
      width: 1024,
      height: 512,
    })

    expect(result).toBe('data:image/png;base64,MOCK_TEXTURE')
    expect(toDataUrlSpy).toHaveBeenCalledWith('image/png')
    expect(fillRect).toHaveBeenCalledWith(0, 0, 1024, 512)
    expect(mockCtx.fillStyle).toBe('#E5E0D5')
    expect(mockCtx.strokeStyle).toBe('#C8C2B4')
    expect(mockCtx.lineWidth).toBe(0.75)

    // (lng=0, lat=0) -> x = (180/360)*1024 = 512, y = (90/180)*512 = 256
    expect(moveTo).toHaveBeenCalledWith(512, 256)
    // (lng=90, lat=45) -> x = (270/360)*1024 = 768, y = (45/180)*512 = 128
    expect(lineTo).toHaveBeenCalledWith(768, 128)
    // MultiPolygon (-180, 90) -> (0, 0)
    expect(moveTo).toHaveBeenCalledWith(0, 0)
    expect(fill).toHaveBeenCalled()
    expect(stroke).toHaveBeenCalled()
  })

  it('scales border lineWidth proportionally for higher texture resolutions', () => {
    const mockCtx = {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 0,
      fillRect: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      closePath: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
    } as unknown as CanvasRenderingContext2D

    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(mockCtx)
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(
      'data:image/png;base64,MOCK',
    )

    createEditorialGlobeTexture(sampleFeatures, { width: 2048, height: 1024 })
    expect(mockCtx.lineWidth).toBeCloseTo(1.1, 5)

    createEditorialGlobeTexture(sampleFeatures, { width: 4096, height: 2048 })
    expect(mockCtx.lineWidth).toBeCloseTo(2.2, 5)
  })
})

