import Link from "next/link";

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/50 bg-white/80 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="text-lg font-extrabold tracking-tight text-foreground">
            Pediatric<span className="text-primary">Dentists</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          <Link
            href="/guides"
            className="rounded-full px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-primary/5 hover:text-primary"
          >
            Parent Guides
          </Link>
          <Link
            href="/about"
            className="rounded-full px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-primary/5 hover:text-primary"
          >
            About
          </Link>
          <Link
            href="/contact"
            className="ml-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Contact
          </Link>
        </nav>
      </div>
    </header>
  );
}
