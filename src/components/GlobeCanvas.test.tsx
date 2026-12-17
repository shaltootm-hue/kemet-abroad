import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { forwardRef, useImperativeHandle } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import rawArtifacts from '../data/artifacts.json'
import type { Artifact, JourneyArc } from '../types/artifact'
import { buildJourneyArc, calculateMidpoint } from '../utils/geo'
import { GlobeCanvas } from './GlobeCanvas'

interface MockGlobePoint {
  id: string
  lat: number
  lng: number
  name: string
  artifact: Artifact
}

interface MockOriginRing {
  lat: number
  lng: number
  site?: string
}

interface MockGlobeProps {
  backgroundColor?: string
  globeImageUrl?: string
  rendererConfig?: {
    antialias?: boolean
    powerPreference?: string
  }
  pointsData?: MockGlobePoint[]
  pointColor?: (point: object) => string
  pointRadius?: (point: object) => number
  pointAltitude?: (point: object) => number
  pointResolution?: number
  pointLabel?: ((point: object) => string) | undefined
  onPointClick?: (point: object) => void
  onGlobeReady?: () => void
  polygonsData?: unknown[]
  polygonAltitude?: number
  polygonCapCurvatureResolution?: number
  arcsData?: JourneyArc[]
  arcCurveResolution?: number
  ringsData?: MockOriginRing[]
}

const {
  pointOfViewMock,
  setPixelRatioMock,
  getMaxAnisotropyMock,
  mockGlobeMap,
  mockControls,
  capturedProps,
  createEditorialGlobeTextureMock,
} = vi.hoisted(() => ({
  pointOfViewMock: vi.fn(),
  setPixelRatioMock: vi.fn(),
  getMaxAnisotropyMock: vi.fn(() => 16),
  mockGlobeMap: {
    anisotropy: 1,
    needsUpdate: false,
  },
  mockControls: {
    enableDamping: false,
    dampingFactor: 0,
    rotateSpeed: 1,
  },
  capturedProps: { current: {} as MockGlobeProps },
  createEditorialGlobeTextureMock: vi.fn(
    (
      _countries: unknown,
      options?: { width?: number; height?: number },
    ) =>
      `data:image/png;base64,TEXTURE_${options?.width ?? 2048}x${options?.height ?? 1024}`,
  ),
}))

vi.mock('../utils/globeTexture', () => ({
  createEditorialGlobeTexture: createEditorialGlobeTextureMock,
}))

vi.mock('react-globe.gl', () => {
  const MockGlobe = forwardRef<
    {
      pointOfView: typeof pointOfViewMock
      renderer: () => {
        setPixelRatio: typeof setPixelRatioMock
        capabilities: { getMaxAnisotropy: typeof getMaxAnisotropyMock }
      }
      globeMaterial: () => { map: typeof mockGlobeMap }
      controls: () => typeof mockControls
    },
    MockGlobeProps
  >((props, ref) => {
    capturedProps.current = props

    useImperativeHandle(ref, () => ({
      pointOfView: pointOfViewMock,
      renderer: () => ({
        setPixelRatio: setPixelRatioMock,
        capabilities: { getMaxAnisotropy: getMaxAnisotropyMock },
      }),
      globeMaterial: () => ({ map: mockGlobeMap }),
      controls: () => mockControls,
    }))

    return (
      <div
        data-testid="mock-globe"
        data-background={props.backgroundColor}
        data-globe-image-url={props.globeImageUrl ?? ''}
        data-polygons-count={props.polygonsData?.length ?? 0}
        data-arcs-count={props.arcsData?.length ?? 0}
        data-rings-count={props.ringsData?.length ?? 0}
      >
        {(props.pointsData ?? []).map((point) => (
          <button
            key={point.id}
            type="button"
            data-testid={`globe-pin-${point.id}`}
            data-color={props.pointColor?.(point)}
            data-radius={props.pointRadius?.(point)}
            data-altitude={props.pointAltitude?.(point)}
            onClick={() => props.onPointClick?.(point)}
          >
            {point.name}
          </button>
        ))}
      </div>
    )
  })

  return { default: MockGlobe }
})

const artifacts: Artifact[] = rawArtifacts

function setViewportWidth(width: number) {
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    writable: true,
    value: width,
  })
}

describe('GlobeCanvas', () => {
  beforeEach(() => {
    setViewportWidth(1280)
    pointOfViewMock.mockClear()
    setPixelRatioMock.mockClear()
    getMaxAnisotropyMock.mockClear()
    createEditorialGlobeTextureMock.mockClear()
    mockGlobeMap.anisotropy = 1
    mockGlobeMap.needsUpdate = false
    mockControls.enableDamping = false
    mockControls.dampingFactor = 0
    mockControls.rotateSpeed = 1
    capturedProps.current = {}
  })

  it('passes all 12 artifact points with their currentLocation coordinates to the Globe', () => {
    render(
      <GlobeCanvas
        artifacts={artifacts}
        selectedArtifact={null}
        onSelectArtifact={vi.fn()}
      />,
    )

    expect(screen.getByTestId('mock-globe')).toHaveAttribute(
      'data-background',
      '#F7F5F0',
    )
    expect(capturedProps.current.pointsData).toHaveLength(12)

    const rosettaPoint = capturedProps.current.pointsData?.find(
      (point) => point.id === 'rosetta-stone',
    )
    expect(rosettaPoint?.lat).toBe(artifacts[0].currentLocation.lat)
    expect(rosettaPoint?.lng).toBe(artifacts[0].currentLocation.lng)
  })

  it('passes empty arcsData and ringsData when no artifact is selected', () => {
    render(
      <GlobeCanvas
        artifacts={artifacts}
        selectedArtifact={null}
        onSelectArtifact={vi.fn()}
      />,
    )

    expect(capturedProps.current.arcsData).toEqual([])
    expect(capturedProps.current.ringsData).toEqual([])
  })

  it('invokes onSelectArtifact with the artifact id when clicking a globe pin', async () => {
    const user = userEvent.setup()
    const onSelectArtifact = vi.fn()

    render(
      <GlobeCanvas
        artifacts={artifacts}
        selectedArtifact={null}
        onSelectArtifact={onSelectArtifact}
      />,
    )

    await user.click(screen.getByTestId('globe-pin-bust-of-nefertiti'))

    expect(onSelectArtifact).toHaveBeenCalledTimes(1)
    expect(onSelectArtifact).toHaveBeenCalledWith('bust-of-nefertiti')
  })

  it('highlights the selected artifact pin in muted gold (#C59B27) and others in terracotta (#B85D3B)', () => {
    const selected = artifacts[1] // Bust of Nefertiti
    render(
      <GlobeCanvas
        artifacts={artifacts}
        selectedArtifact={selected}
        onSelectArtifact={vi.fn()}
      />,
    )

    expect(screen.getByTestId('globe-pin-bust-of-nefertiti')).toHaveAttribute(
      'data-color',
      '#C59B27',
    )
    expect(screen.getByTestId('globe-pin-rosetta-stone')).toHaveAttribute(
      'data-color',
      '#B85D3B',
    )
  })

  it('passes the journey arc and pulsing origin ring when an artifact is selected', () => {
    const rosetta = artifacts[0]
    render(
      <GlobeCanvas
        artifacts={artifacts}
        selectedArtifact={rosetta}
        onSelectArtifact={vi.fn()}
      />,
    )

    expect(capturedProps.current.arcsData).toEqual([buildJourneyArc(rosetta)])
    expect(capturedProps.current.ringsData).toHaveLength(1)
    expect(capturedProps.current.ringsData?.[0]).toMatchObject({
      lat: rosetta.origin.lat,
      lng: rosetta.origin.lng,
    })
  })

  it('animates the camera pointOfView to the midpoint between museum and origin when selectedArtifact changes', () => {
    const { rerender } = render(
      <GlobeCanvas
        artifacts={artifacts}
        selectedArtifact={null}
        onSelectArtifact={vi.fn()}
      />,
    )

    pointOfViewMock.mockClear()

    const nefertiti = artifacts[1]
    const expectedMidpoint = calculateMidpoint(
      nefertiti.currentLocation.lat,
      nefertiti.currentLocation.lng,
      nefertiti.origin.lat,
      nefertiti.origin.lng,
    )

    rerender(
      <GlobeCanvas
        artifacts={artifacts}
        selectedArtifact={nefertiti}
        onSelectArtifact={vi.fn()}
      />,
    )

    expect(pointOfViewMock).toHaveBeenCalledWith(expectedMidpoint, 1000)
  })

  it('uses baked 4096x2048 globeImageUrl with anisotropic filtering, antialias, and 2x pixelRatio cap on desktop', () => {
    Object.defineProperty(window, 'devicePixelRatio', {
      configurable: true,
      writable: true,
      value: 3,
    })

    render(
      <GlobeCanvas
        artifacts={artifacts}
        selectedArtifact={null}
        onSelectArtifact={vi.fn()}
      />,
    )

    const wrapper = screen.getByTestId('globe-wrapper')
    expect(wrapper).toHaveClass('touch-none', 'overscroll-none')
    expect(setPixelRatioMock).toHaveBeenCalledWith(2)
    expect(mockControls.enableDamping).toBe(true)
    expect(mockControls.dampingFactor).toBe(0.08)
    expect(mockGlobeMap.anisotropy).toBe(8)
    expect(mockGlobeMap.needsUpdate).toBe(true)
    expect(capturedProps.current.rendererConfig).toEqual({
      antialias: true,
      powerPreference: 'high-performance',
    })
    expect(capturedProps.current.globeImageUrl).toBe(
      'data:image/png;base64,TEXTURE_4096x2048',
    )
    expect(capturedProps.current.polygonsData).toBeUndefined()
    expect(capturedProps.current.pointResolution).toBe(12)
    expect(capturedProps.current.arcCurveResolution).toBe(64)
    expect(typeof capturedProps.current.pointLabel).toBe('function')
  })

  it('uses baked 2048x1024 globeImageUrl with anisotropic filtering, antialias, 2x pixelRatio, refined pins, and disabled hover tooltips on mobile', () => {
    setViewportWidth(390)
    Object.defineProperty(window, 'devicePixelRatio', {
      configurable: true,
      writable: true,
      value: 3,
    })

    const nefertiti = artifacts[1]
    const expectedMidpoint = calculateMidpoint(
      nefertiti.currentLocation.lat,
      nefertiti.currentLocation.lng,
      nefertiti.origin.lat,
      nefertiti.origin.lng,
    )

    render(
      <GlobeCanvas
        artifacts={artifacts}
        selectedArtifact={nefertiti}
        onSelectArtifact={vi.fn()}
      />,
    )

    const selectedPin = screen.getByTestId('globe-pin-bust-of-nefertiti')
    const unselectedPin = screen.getByTestId('globe-pin-rosetta-stone')

    expect(Number(selectedPin.getAttribute('data-radius'))).toBe(1)
    expect(Number(unselectedPin.getAttribute('data-radius'))).toBe(0.75)
    expect(Number(selectedPin.getAttribute('data-altitude'))).toBe(0.045)
    expect(Number(unselectedPin.getAttribute('data-altitude'))).toBe(0.025)

    expect(setPixelRatioMock).toHaveBeenCalledWith(2)
    expect(mockGlobeMap.anisotropy).toBe(8)
    expect(mockGlobeMap.needsUpdate).toBe(true)
    expect(capturedProps.current.rendererConfig).toEqual({
      antialias: true,
      powerPreference: 'high-performance',
    })
    expect(capturedProps.current.globeImageUrl).toBe(
      'data:image/png;base64,TEXTURE_2048x1024',
    )
    expect(capturedProps.current.polygonsData).toBeUndefined()
    expect(capturedProps.current.pointResolution).toBe(8)
    expect(capturedProps.current.arcCurveResolution).toBe(32)
    expect(capturedProps.current.pointLabel).toBeUndefined()

    const lastCall = pointOfViewMock.mock.calls.at(-1)
    expect(lastCall?.[0].lat).toBeLessThan(expectedMidpoint.lat - 5)
    expect(lastCall?.[0].lng).toBe(expectedMidpoint.lng)
    expect(lastCall?.[1]).toBe(750)
  })
})

