import { useEffect } from 'react'
import { GlobeCanvas } from './components/GlobeCanvas'
import { SearchBar } from './components/SearchBar'
import { StoryCard } from './components/StoryCard'
import { TourBar } from './components/TourBar'
import rawArtifacts from './data/artifacts.json'
import { useArtifactSelection } from './hooks/useArtifactSelection'
import type { Artifact } from './types/artifact'

const artifacts: Artifact[] = rawArtifacts

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false
  }
  const tagName = target.tagName
  return (
    tagName === 'INPUT' ||
    tagName === 'TEXTAREA' ||
    target.isContentEditable ||
    target.closest('[contenteditable="true"]') !== null
  )
}

export function App() {
  const {
    selectedArtifact,
    selectedIndex,
    selectArtifact,
    clearSelection,
    nextArtifact,
    prevArtifact,
  } = useArtifactSelection(artifacts)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        if (event.repeat || isEditableElement(event.target)) {
          return
        }
        event.preventDefault()
        nextArtifact()
        return
      }

      if (event.key === 'ArrowLeft') {
        if (event.repeat || isEditableElement(event.target)) {
          return
        }
        event.preventDefault()
        prevArtifact()
        return
      }

      if (
        event.key === 'Escape' &&
        selectedArtifact !== null &&
        !event.defaultPrevented
      ) {
        clearSelection()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [clearSelection, nextArtifact, prevArtifact, selectedArtifact])

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-alabaster text-ink selection:bg-terracotta/15 selection:text-ink">
      <main
        aria-label="Interactive 3D globe canvas"
        className="relative z-0 h-full w-full bg-alabaster"
      >
        <GlobeCanvas
          artifacts={artifacts}
          selectedArtifact={selectedArtifact}
          onSelectArtifact={selectArtifact}
        />
      </main>

      <header className="pointer-events-none absolute top-4 right-4 left-4 z-10 sm:top-6 sm:right-6 sm:left-6 md:top-8 md:right-auto md:left-8 md:max-w-md">
        <div className="pointer-events-auto border-l-2 border-terracotta pl-3.5 sm:pl-4">
          <h1 className="font-serif text-[clamp(1.5rem,1.1rem+1.6vw,2.4rem)] leading-[1.1] font-medium tracking-[-0.02em] text-ink text-balance">
            Kemet Abroad
          </h1>
          <p className="mt-1 font-sans text-[0.6875rem] font-medium tracking-[0.13em] text-ink-muted uppercase sm:mt-1.5 sm:text-[0.8125rem]">
            Egyptian Masterpieces Around the World
          </p>
          <p className="mt-2 inline-flex items-center gap-2 border border-hairline bg-stone/60 px-2.5 py-0.5 font-sans text-[0.625rem] font-medium tracking-[0.08em] text-ink-muted uppercase sm:mt-3 sm:py-1 sm:text-[0.6875rem]">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-terracotta"
            />
            <span>{artifacts.length} Masterpieces Mapped</span>
          </p>
        </div>
      </header>

      <SearchBar artifacts={artifacts} onSelect={selectArtifact} />

      <StoryCard artifact={selectedArtifact} onClose={clearSelection} />

      <TourBar
        selectedArtifact={selectedArtifact}
        selectedIndex={selectedIndex}
        total={artifacts.length}
        onPrev={prevArtifact}
        onNext={nextArtifact}
      />
    </div>
  )
}

export default App
