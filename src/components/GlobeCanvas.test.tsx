import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { forwardRef, useImperativeHandle } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import rawArtifacts from '../data/artifacts.json'
import type { Artifact } from '../types/artifact'
import { GlobeCanvas } from './GlobeCanvas'

interface MockGlobePoint {
  id: string
  lat: number
  lng: number
  name: string
  artifact: Artifact
}

interface MockGlobeProps {
  backgroundColor?: string
  pointsData?: MockGlobePoint[]
  pointColor?: (point: object) => string
  pointRadius?: (point: object) => number
  pointAltitude?: (point: object) => number
  onPointClick?: (point: object) => void
  polygonsData?: unknown[]
}

const { pointOfViewMock, capturedProps } = vi.hoisted(() => ({
  pointOfViewMock: vi.fn(),
  capturedProps: { current: {} as MockGlobeProps },
}))

vi.mock('react-globe.gl', () => {
  const MockGlobe = forwardRef<
    { pointOfView: typeof pointOfViewMock },
    MockGlobeProps
  >((props, ref) => {
    capturedProps.current = props

    useImperativeHandle(ref, () => ({
      pointOfView: pointOfViewMock,
    }))

    return (
      <div
        data-testid="mock-globe"
        data-background={props.backgroundColor}
        data-polygons-count={props.polygonsData?.length ?? 0}
      >
        {(props.pointsData ?? []).map((point) => (
          <button
            key={point.id}
            type="button"
            data-testid={`globe-pin-${point.id}`}
            data-color={props.pointColor?.(point)}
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

describe('GlobeCanvas', () => {
  beforeEach(() => {
    pointOfViewMock.mockClear()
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

  it('animates the camera pointOfView toward the selected artifact when selectedArtifact changes', () => {
    const { rerender } = render(
      <GlobeCanvas
        artifacts={artifacts}
        selectedArtifact={null}
        onSelectArtifact={vi.fn()}
      />,
    )

    pointOfViewMock.mockClear()

    const nefertiti = artifacts[1]
    rerender(
      <GlobeCanvas
        artifacts={artifacts}
        selectedArtifact={nefertiti}
        onSelectArtifact={vi.fn()}
      />,
    )

    expect(pointOfViewMock).toHaveBeenCalledWith(
      expect.objectContaining({
        lat: nefertiti.currentLocation.lat,
        lng: nefertiti.currentLocation.lng,
      }),
      1000,
    )
  })
})
