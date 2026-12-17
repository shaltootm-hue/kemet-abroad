import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Globe, { type GlobeMethods } from 'react-globe.gl'
import * as THREE from 'three'
import { feature } from 'topojson-client'
import countriesAtlas from 'world-atlas/countries-110m.json'
import type { Artifact, JourneyArc } from '../types/artifact'
import { buildJourneyArc, calculateMidpoint } from '../utils/geo'
import {
  createEditorialGlobeTexture,
  type CountryGeoJsonFeature,
} from '../utils/globeTexture'

export interface GlobeCanvasProps {
  artifacts: readonly Artifact[]
  selectedArtifact: Artifact | null
  onSelectArtifact: (id: string) => void
}

interface GlobeArtifactPoint {
  id: string
  lat: number
  lng: number
  name: string
  museum: string
  city: string
  artifact: Artifact
}

interface OriginRing {
  lat: number
  lng: number
  site: string
}

const COLORS = {
  alabaster: '#F7F5F0',
  surfaceWhite: '#FFFFFF',
  oceanEmissive: '#F2EFE8',
  terracotta: '#B85D3B',
  gold: '#C59B27',
} as const

const MOBILE_BREAKPOINT_PX = 768
const MOBILE_POV_LAT_OFFSET = 9
const MOBILE_POV_ALTITUDE_OFFSET = 0.2

const worldTopology = countriesAtlas as unknown as Parameters<typeof feature>[0]
const countriesObject = (
  countriesAtlas as unknown as {
    objects: { countries: Parameters<typeof feature>[1] }
  }
).objects.countries
const countriesCollection = feature(worldTopology, countriesObject)
const countryPolygons: CountryGeoJsonFeature[] =
  'features' in countriesCollection
    ? (countriesCollection.features as CountryGeoJsonFeature[])
    : []

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function isCoarsePointer(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches
  )
}

export function GlobeCanvas({
  artifacts,
  selectedArtifact,
  onSelectArtifact,
}: GlobeCanvasProps) {
  const globeRef = useRef<GlobeMethods | undefined>(undefined)
  const [dimensions, setDimensions] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 720,
  }))

  const isMobileViewport = dimensions.width < MOBILE_BREAKPOINT_PX
  const isTouchOrMobile = isMobileViewport || isCoarsePointer()

  const globeTextureUrl = useMemo(
    () =>
      createEditorialGlobeTexture(
        countryPolygons,
        isMobileViewport
          ? { width: 2048, height: 1024 }
          : { width: 4096, height: 2048 },
      ),
    [isMobileViewport],
  )

  const globeMaterial = useMemo(
    () =>
      new THREE.MeshPhongMaterial({
        color: COLORS.surfaceWhite,
        emissive: COLORS.oceanEmissive,
        emissiveIntensity: 0.12,
        shininess: 4,
      }),
    [],
  )

  useEffect(() => {
    return () => {
      globeMaterial.dispose()
    }
  }, [globeMaterial])

  useEffect(() => {
    const handleResize = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      })
    }

    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  const rendererConfig = useMemo(
    () => ({
      antialias: true,
      powerPreference: 'high-performance' as const,
    }),
    [],
  )

  const applyTextureAnisotropy = useCallback((): boolean => {
    const globe = globeRef.current as
      | (GlobeMethods & { globeMaterial?: () => THREE.Material })
      | undefined
    if (!globe) {
      return false
    }

    const renderer = globe.renderer?.()
    const maxAnisotropy = renderer?.capabilities?.getMaxAnisotropy?.()
    const material = globe.globeMaterial?.() as
      | THREE.MeshPhongMaterial
      | undefined
    const map = material?.map

    if (!map || typeof maxAnisotropy !== 'number') {
      return false
    }

    map.anisotropy = Math.min(maxAnisotropy, 8)
    map.needsUpdate = true
    return true
  }, [])

  const configureGlobePerformanceAndControls = useCallback(() => {
    const globe = globeRef.current
    if (!globe) {
      return
    }

    const renderer = globe.renderer?.()
    if (renderer && typeof window !== 'undefined') {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    }

    const controls = globe.controls?.()
    if (controls) {
      controls.enableDamping = true
      controls.dampingFactor = 0.08
      controls.rotateSpeed = isTouchOrMobile ? 0.65 : 0.85
    }

    applyTextureAnisotropy()
  }, [applyTextureAnisotropy, isTouchOrMobile])

  useEffect(() => {
    configureGlobePerformanceAndControls()
  }, [configureGlobePerformanceAndControls])

  useEffect(() => {
    if (!globeTextureUrl || applyTextureAnisotropy()) {
      return
    }

    let frameId = 0
    let attempts = 0
    const maxAttempts = 60

    const pollForLoadedMap = () => {
      attempts += 1
      if (applyTextureAnisotropy() || attempts >= maxAttempts) {
        return
      }
      frameId = window.requestAnimationFrame(pollForLoadedMap)
    }

    frameId = window.requestAnimationFrame(pollForLoadedMap)
    return () => {
      window.cancelAnimationFrame(frameId)
    }
  }, [globeTextureUrl, applyTextureAnisotropy])

  useEffect(() => {
    globeRef.current?.pointOfView(
      {
        lat: isMobileViewport ? 30 : 36,
        lng: 18,
        altitude: isMobileViewport ? 2.35 : 2.1,
      },
      0,
    )
  }, [isMobileViewport])

  useEffect(() => {
    if (!selectedArtifact) {
      return
    }
    const midpoint = calculateMidpoint(
      selectedArtifact.currentLocation.lat,
      selectedArtifact.currentLocation.lng,
      selectedArtifact.origin.lat,
      selectedArtifact.origin.lng,
    )
    const targetView = isMobileViewport
      ? {
          lat: Math.max(-85, midpoint.lat - MOBILE_POV_LAT_OFFSET),
          lng: midpoint.lng,
          altitude: Math.min(2.8, midpoint.altitude + MOBILE_POV_ALTITUDE_OFFSET),
        }
      : midpoint

    globeRef.current?.pointOfView(targetView, isMobileViewport ? 750 : 1000)
  }, [selectedArtifact, isMobileViewport])

  const pointsData = useMemo<GlobeArtifactPoint[]>(
    () =>
      artifacts.map((artifact) => ({
        id: artifact.id,
        lat: artifact.currentLocation.lat,
        lng: artifact.currentLocation.lng,
        name: artifact.name,
        museum: artifact.currentLocation.museum,
        city: artifact.currentLocation.city,
        artifact,
      })),
    [artifacts],
  )

  const arcsData = useMemo<JourneyArc[]>(
    () => (selectedArtifact ? [buildJourneyArc(selectedArtifact)] : []),
    [selectedArtifact],
  )

  const ringsData = useMemo<OriginRing[]>(
    () =>
      selectedArtifact
        ? [
            {
              lat: selectedArtifact.origin.lat,
              lng: selectedArtifact.origin.lng,
              site: selectedArtifact.origin.site,
            },
          ]
        : [],
    [selectedArtifact],
  )

  return (
    <div
      data-testid="globe-wrapper"
      className="globe-canvas-wrapper relative z-0 h-full w-full touch-none overscroll-none bg-alabaster"
    >
      <Globe
        ref={globeRef}
        onGlobeReady={configureGlobePerformanceAndControls}
        rendererConfig={rendererConfig}
        width={dimensions.width}
        height={dimensions.height}
        backgroundColor={COLORS.alabaster}
        globeImageUrl={globeTextureUrl}
        globeMaterial={globeMaterial}
        showAtmosphere={false}
        pointsData={pointsData}
        pointLat={(point) => (point as GlobeArtifactPoint).lat}
        pointLng={(point) => (point as GlobeArtifactPoint).lng}
        pointColor={(point) =>
          (point as GlobeArtifactPoint).id === selectedArtifact?.id
            ? COLORS.gold
            : COLORS.terracotta
        }
        pointRadius={(point) => {
          const isSelected =
            (point as GlobeArtifactPoint).id === selectedArtifact?.id
          if (isTouchOrMobile) {
            return isSelected ? 1.0 : 0.75
          }
          return isSelected ? 0.58 : 0.4
        }}
        pointAltitude={(point) =>
          (point as GlobeArtifactPoint).id === selectedArtifact?.id
            ? 0.045
            : 0.025
        }
        pointResolution={isMobileViewport ? 8 : 12}
        pointLabel={
          isTouchOrMobile
            ? undefined
            : (point) => {
                const item = point as GlobeArtifactPoint
                return `<div style="background:#F7F5F0;color:#1C1917;border:1px solid #C8C2B4;border-radius:8px;padding:6px 10px;font-family:Inter,sans-serif;box-shadow:0 8px 20px -10px rgba(28,25,23,0.22);"><div style="font-family:Newsreader,Georgia,serif;font-size:13px;font-weight:500;line-height:1.25;">${escapeHtml(item.name)}</div><div style="font-size:11px;color:#57534E;margin-top:2px;">${escapeHtml(item.museum)} &middot; ${escapeHtml(item.city)}</div></div>`
              }
        }
        onPointClick={(point) => {
          onSelectArtifact((point as GlobeArtifactPoint).id)
        }}
        arcsData={arcsData}
        arcStartLat={(arc) => (arc as JourneyArc).startLat}
        arcStartLng={(arc) => (arc as JourneyArc).startLng}
        arcEndLat={(arc) => (arc as JourneyArc).endLat}
        arcEndLng={(arc) => (arc as JourneyArc).endLng}
        arcColor={() => [COLORS.terracotta, COLORS.gold]}
        arcDashLength={0.45}
        arcDashGap={0.2}
        arcDashAnimateTime={1800}
        arcStroke={0.6}
        arcAltitudeAutoScale={0.35}
        arcCurveResolution={isMobileViewport ? 32 : 64}
        arcLabel={(arc) => {
          const item = arc as JourneyArc
          return `<div style="background:#F7F5F0;color:#1C1917;border:1px solid #C8C2B4;border-radius:8px;padding:6px 10px;font-family:Inter,sans-serif;font-size:11px;box-shadow:0 8px 20px -10px rgba(28,25,23,0.22);">${escapeHtml(item.label)}</div>`
        }}
        ringsData={ringsData}
        ringLat={(ring) => (ring as OriginRing).lat}
        ringLng={(ring) => (ring as OriginRing).lng}
        ringColor={() => (t: number) =>
          `rgba(184, 93, 59, ${Math.max(0, 1 - t).toFixed(3)})`
        }
        ringMaxRadius={3.5}
        ringPropagationSpeed={1.8}
        ringRepeatPeriod={1200}
      />
    </div>
  )
}
