import { GlobeCanvas } from './components/GlobeCanvas'
import { SearchBar } from './components/SearchBar'
import { StoryCard } from './components/StoryCard'
import { TourBar } from './components/TourBar'
import rawArtifacts from './data/artifacts.json'
import { useArtifactSelection } from './hooks/useArtifactSelection'
import type { Artifact } from './types/artifact'

const artifacts: Artifact[] = rawArtifacts

export function App() {
  const {
    selectedArtifact,
    selectedIndex,
    selectArtifact,
    clearSelection,
    nextArtifact,
    prevArtifact,
  } = useArtifactSelection(artifacts)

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

      <header className="pointer-events-none absolute top-6 left-6 z-10 max-w-md sm:top-8 sm:left-8">
        <div className="pointer-events-auto border-l-2 border-terracotta pl-4">
          <h1 className="font-serif text-[clamp(1.75rem,1.25rem+1.8vw,2.5rem)] leading-[1.1] font-medium tracking-[-0.02em] text-ink text-balance">
            Kemet Abroad
          </h1>
          <p className="mt-1.5 font-sans text-xs font-medium tracking-[0.14em] text-ink-muted uppercase sm:text-[0.8125rem]">
            Egyptian Masterpieces Around the World
          </p>
          <p className="mt-3 inline-flex items-center gap-2 border border-hairline bg-stone/60 px-2.5 py-1 font-sans text-[0.6875rem] font-medium tracking-[0.08em] text-ink-muted uppercase">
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
