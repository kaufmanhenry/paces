// Suite bar — the one cross-suite element, at the foot of every app in the
// setlist.run family (SUITE.md in the setlist repo, "Cross-suite nav").
//
// Self-contained inline styles and a fixed warm-dark palette: the bar is
// chrome belonging to setlist.run, not to Paces, so it stays identical across
// the suite whatever theme this page is in. Mirror any change across the repos.

const MONO = "var(--font-mono), ui-monospace, SFMono-Regular, Menlo, monospace";

const SIBLINGS = [
  { name: "Setlist", url: "https://setlist.run" },
  { name: "Training Load", url: "https://training.setlist.run" },
  { name: "Run Weather", url: "https://weather.setlist.run" },
  { name: "Gradient", url: "https://gradient.setlist.run" },
  { name: "Lit Miles", url: "https://lit.setlist.run" },
];

export function SuiteFooter() {
  return (
    <footer
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        flexWrap: "wrap",
        marginTop: 48,
        padding: "9px 20px",
        background: "#16140f",
        borderTop: "1px solid rgba(241,237,226,0.13)",
        fontFamily: MONO,
        fontSize: 11,
        lineHeight: 1.4,
      }}
    >
      <a href="https://setlist.run" style={{ color: "#9a9384", textDecoration: "none", letterSpacing: "0.06em", whiteSpace: "nowrap" }}>
        <span style={{ color: "#f1ede2" }}>setlist.run</span>
        <span style={{ marginLeft: 8, opacity: 0.6 }}>suite</span>
      </a>
      <nav style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
        {SIBLINGS.map((t) => (
          <a key={t.name} href={t.url} style={{ color: "#9a9384", textDecoration: "none", whiteSpace: "nowrap" }}>
            {t.name}
          </a>
        ))}
      </nav>
    </footer>
  );
}
