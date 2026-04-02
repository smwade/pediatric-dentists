import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t bg-gradient-to-b from-primary/5 to-primary/10">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <h3 className="mb-3 text-sm font-bold text-foreground">
              PediatricDentists.com
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Helping families find the perfect dentist for their little ones
              since day one.
            </p>
          </div>
          <div>
            <h3 className="mb-3 text-sm font-bold text-foreground">
              Popular States
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/texas"
                  className="transition-colors hover:text-primary"
                >
                  Texas
                </Link>
              </li>
              <li>
                <Link
                  href="/california"
                  className="transition-colors hover:text-primary"
                >
                  California
                </Link>
              </li>
              <li>
                <Link
                  href="/florida"
                  className="transition-colors hover:text-primary"
                >
                  Florida
                </Link>
              </li>
              <li>
                <Link
                  href="/new-york"
                  className="transition-colors hover:text-primary"
                >
                  New York
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="mb-3 text-sm font-bold text-foreground">
              Resources
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/guides"
                  className="transition-colors hover:text-primary"
                >
                  Parent Guides
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="transition-colors hover:text-primary"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="transition-colors hover:text-primary"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="mb-3 text-sm font-bold text-foreground">
              For Dentists
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/claim-listing"
                  className="transition-colors hover:text-primary"
                >
                  Claim Your Listing
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-primary/10 pt-6 text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} PediatricDentists.com. All rights
          reserved. Made with care for tiny teeth everywhere.
        </div>
      </div>
    </footer>
  );
}
