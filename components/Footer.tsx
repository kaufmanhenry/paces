export function Footer() {
  return (
    <footer className="border-t border-border/40 mt-auto pt-8">
      <div className="max-w-screen-xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between text-sm">
          <div className="font-semibold text-foreground">
            Paces
          </div>
          <a
            href="https://kaufman.io"
            target="_blank"
            rel="noopener noreferrer"
            className="opacity-40 hover:opacity-70 transition-opacity"
            aria-label="Built by Henry Kaufman"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 128 128"
              className="w-5 h-5"
            >
              <rect width="128" height="128" rx="24" fill="currentColor" />
              <text
                x="64"
                y="88"
                fontFamily="system-ui, -apple-system, sans-serif"
                fontSize="56"
                fontWeight="700"
                textAnchor="middle"
                fill="var(--background)"
              >
                HK
              </text>
            </svg>
          </a>
        </div>
      </div>
    </footer>
  );
}
