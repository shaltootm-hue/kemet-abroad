export function App() {
  return (
    <div className="relative h-screen w-screen overflow-hidden bg-alabaster text-ink selection:bg-terracotta/15 selection:text-ink">
      <header className="pointer-events-none absolute top-6 left-6 z-10 max-w-md sm:top-8 sm:left-8">
        <div className="pointer-events-auto border-l-2 border-terracotta pl-4">
          <h1 className="font-serif text-[clamp(1.75rem,1.25rem+1.8vw,2.5rem)] leading-[1.1] font-medium tracking-[-0.02em] text-ink text-balance">
            Kemet Abroad
          </h1>
          <p className="mt-1.5 font-sans text-xs font-medium tracking-[0.14em] text-ink-muted uppercase sm:text-[0.8125rem]">
            Egyptian Masterpieces Around the World
          </p>
        </div>
      </header>

      <main
        aria-label="Interactive 3D globe canvas"
        className="h-full w-full bg-alabaster"
      />
    </div>
  )
}

export default App
