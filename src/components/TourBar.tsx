import type { Artifact } from '../types/artifact'

export interface TourBarProps {
  selectedArtifact: Artifact | null
  selectedIndex: number
  total: number
  onPrev: () => void
  onNext: () => void
}

export function TourBar({
  selectedArtifact,
  selectedIndex,
  total,
  onPrev,
  onNext,
}: TourBarProps) {
  return (
    <nav
      aria-label="Guided artifact tour"
      className="pointer-events-none fixed bottom-4 left-1/2 z-10 w-max max-w-[calc(100vw-1.5rem)] -translate-x-1/2 md:bottom-6"
    >
      <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-hairline bg-alabaster/95 px-1.5 py-1.5 shadow-[0_8px_24px_-12px_rgba(28,25,23,0.18)] md:backdrop-blur-sm">
        <button
          type="button"
          onClick={onPrev}
          aria-label="Previous artifact"
          className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-full text-ink transition-colors hover:bg-stone/80 hover:text-terracotta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className="h-4 w-4"
          >
            <path
              d="M12.5 5L7.5 10L12.5 15"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div className="min-w-0 border-x border-hairline/70 px-3.5 py-1 sm:px-5">
          {selectedArtifact ? (
            <span className="block max-w-[14rem] truncate font-sans text-xs font-medium tracking-[0.02em] text-ink sm:max-w-[22rem] sm:text-sm">
              {`${selectedIndex + 1} / ${total} — ${selectedArtifact.name}`}
            </span>
          ) : (
            <button
              type="button"
              onClick={onNext}
              className="cursor-pointer font-sans text-xs font-medium tracking-[0.06em] text-ink uppercase transition-colors hover:text-terracotta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta sm:text-[0.8125rem]"
            >
              {`Start Tour (${total})`}
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onNext}
          aria-label="Next artifact"
          className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-full text-ink transition-colors hover:bg-stone/80 hover:text-terracotta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className="h-4 w-4"
          >
            <path
              d="M7.5 5L12.5 10L7.5 15"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      <p className="mt-1.5 hidden text-center font-sans text-[0.6875rem] tracking-[0.04em] text-ink-muted/85 md:block">
        Use ← / → to tour · Esc to close
      </p>
    </nav>
  )
}
