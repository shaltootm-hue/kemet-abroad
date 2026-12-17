import { useCallback, useMemo, useState } from 'react'
import type { Artifact } from '../types/artifact'

export interface UseArtifactSelectionResult {
  selectedArtifact: Artifact | null
  selectedIndex: number
  selectArtifact: (id: string) => void
  clearSelection: () => void
  nextArtifact: () => void
  prevArtifact: () => void
}

export function useArtifactSelection(
  artifacts: readonly Artifact[],
): UseArtifactSelectionResult {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const selectedIndex = useMemo(() => {
    if (selectedId === null) {
      return -1
    }
    return artifacts.findIndex((artifact) => artifact.id === selectedId)
  }, [artifacts, selectedId])

  const selectedArtifact =
    selectedIndex >= 0 ? artifacts[selectedIndex] : null

  const selectArtifact = useCallback(
    (id: string) => {
      const exists = artifacts.some((artifact) => artifact.id === id)
      setSelectedId(exists ? id : null)
    },
    [artifacts],
  )

  const clearSelection = useCallback(() => {
    setSelectedId(null)
  }, [])

  const nextArtifact = useCallback(() => {
    if (artifacts.length === 0) {
      return
    }
    setSelectedId((currentId) => {
      if (currentId === null) {
        return artifacts[0].id
      }
      const currentIndex = artifacts.findIndex(
        (artifact) => artifact.id === currentId,
      )
      if (currentIndex === -1) {
        return artifacts[0].id
      }
      return artifacts[(currentIndex + 1) % artifacts.length].id
    })
  }, [artifacts])

  const prevArtifact = useCallback(() => {
    if (artifacts.length === 0) {
      return
    }
    setSelectedId((currentId) => {
      if (currentId === null) {
        return artifacts[artifacts.length - 1].id
      }
      const currentIndex = artifacts.findIndex(
        (artifact) => artifact.id === currentId,
      )
      if (currentIndex === -1) {
        return artifacts[artifacts.length - 1].id
      }
      return artifacts[(currentIndex - 1 + artifacts.length) % artifacts.length]
        .id
    })
  }, [artifacts])

  return {
    selectedArtifact,
    selectedIndex,
    selectArtifact,
    clearSelection,
    nextArtifact,
    prevArtifact,
  }
}
