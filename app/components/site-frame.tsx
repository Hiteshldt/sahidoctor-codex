import Link from "next/link";
import type { ReactNode } from "react";

export function SiteFrame({ active, children }: { active: "care" | "appointments" | "partner"; children: ReactNode }) {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <header className="site-header">
        <div className="shell header-inner">
          <Link href="/" className="brand"><span className="brand-icon" aria-hidden="true">+</span>SahiDoctor</Link>
          <nav aria-label="Main navigation">
            <Link href="/" aria-current={active === "care" ? "page" : undefined}>Find care</Link>
            <Link href="/appointments" aria-current={active === "appointments" ? "page" : undefined}>Appointments</Link>
            <Link href="/partner" aria-current={active === "partner" ? "page" : undefined}>Partner portal</Link>
          </nav>
          <span className="demo-chip">Demo workspace</span>
        </div>
      </header>
      <main id="main-content" className="shell page">{children}</main>
      <footer className="site-footer"><div className="shell footer-inner">
        <span>SahiDoctor · Challenge demo</span>
        <span>Use sample text only. For emergencies in India, <a href="tel:112">call 112</a>.</span>
      </div></footer>
    </>
  );
}
