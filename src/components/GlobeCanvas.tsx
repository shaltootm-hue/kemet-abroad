import { useEffect, useMemo, useRef, useState } from 'react'
import Globe, { type GlobeMethods } from 'react-globe.gl'
import * as THREE from 'three'
import { feature } from 'topojson-client'
import countriesAtlas from 'world-atlas/countries-110m.json'
import type { Artifact } from '../types/artifact'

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

const COLORS = {
  alabaster: '#F7F5F0',
  ocean: '#EDEAE2',
  oceanEmissive: '#E7E3D8',
  stone: '#E5E0D5',
  stoneSide: '#DCD7CA',
  hairline: '#C8C2B4',
  terracotta: '#B85D3B',
  gold: '#C59B27',
} as const

const worldTopology = countriesAtlas as unknown as Parameters<typeof feature>[0]
const countriesObject = (
  countriesAtlas as unknown as {
    objects: { countries: Parameters<typeof feature>[1] }
  }
).objects.countries
const countriesCollection = feature(worldTopology, countriesObject)
const countryPolygons: object[] =
  'features' in countriesCollection ? countriesCollection.features : []

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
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

  const globeMaterial = useMemo(
    () =>
      new THREE.MeshPhongMaterial({
        color: COLORS.ocean,
        emissive: COLORS.oceanEmissive,
        emissiveIntensity: 0.16,
        shininess: 6,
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

  useEffect(() => {
    globeRef.current?.pointOfView({ lat: 36, lng: 18, altitude: 2.1 }, 0)
  }, [])

  useEffect(() => {
    if (!selectedArtifact) {
      return
    }
    globeRef.current?.pointOfView(
      {
        lat: selectedArtifact.currentLocation.lat,
        lng: selectedArtifact.currentLocation.lng,
        altitude: 1.8,
      },
      1000,
    )
  }, [selectedArtifact])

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

  return (
    <div className="relative z-0 h-full w-full bg-alabaster">
      <Globe
        ref={globeRef}
        width={dimensions.width}
        height={dimensions.height}
        backgroundColor={COLORS.alabaster}
        globeMaterial={globeMaterial}
        showAtmosphere={false}
        polygonsData={countryPolygons}
        polygonCapColor={() => COLORS.stone}
        polygonSideColor={() => COLORS.stoneSide}
        polygonStrokeColor={() => COLORS.hairline}
        polygonAltitude={0.006}
        pointsData={pointsData}
        pointLat={(point) => (point as GlobeArtifactPoint).lat}
        pointLng={(point) => (point as GlobeArtifactPoint).lng}
        pointColor={(point) =>
          (point as GlobeArtifactPoint).id === selectedArtifact?.id
            ? COLORS.gold
            : COLORS.terracotta
        }
        pointRadius={(point) =>
          (point as GlobeArtifactPoint).id === selectedArtifact?.id ? 0.58 : 0.4
        }
        pointAltitude={(point) =>
          (point as GlobeArtifactPoint).id === selectedArtifact?.id
            ? 0.045
            : 0.025
        }
        pointResolution={16}
        pointLabel={(point) => {
          const item = point as GlobeArtifactPoint
          return `<div style="background:#F7F5F0;color:#1C1917;border:1px solid #C8C2B4;border-radius:8px;padding:6px 10px;font-family:Inter,sans-serif;box-shadow:0 8px 20px -10px rgba(28,25,23,0.22);"><div style="font-family:Newsreader,Georgia,serif;font-size:13px;font-weight:500;line-height:1.25;">${escapeHtml(item.name)}</div><div style="font-size:11px;color:#57534E;margin-top:2px;">${escapeHtml(item.museum)} &middot; ${escapeHtml(item.city)}</div></div>`
        }}
        onPointClick={(point) => {
          onSelectArtifact((point as GlobeArtifactPoint).id)
        }}
      />
    </div>
  )
}
