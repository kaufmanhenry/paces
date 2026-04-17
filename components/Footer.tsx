export function Footer() {
  return (
    <footer className="border-t border-border/40 mt-auto">
      <div className="max-w-screen-xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between text-sm">
          <div className="font-semibold text-foreground">
            Paces
          </div>
          <a
            href="https://setlist.run"
            target="_blank"
            rel="noopener noreferrer"
            className="opacity-40 hover:opacity-70 transition-opacity"
          >
            built by setlist.run
          </a>
        </div>
      </div>
    </footer>
  );
}
