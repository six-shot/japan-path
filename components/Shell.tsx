import type { ReactNode } from "react";
import Link from "next/link";

const links = [
  ["/", "Board"],
  ["/scholarships", "Money"],
  ["/schools", "Schools"],
  ["/contacts", "Emails"],
  ["/hunt", "Hunt"],
  ["/letters", "Letters"],
] as const;

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-black/10 bg-ink text-washi">
        <div className="mx-auto flex max-w-5xl flex-wrap items-end justify-between gap-4 px-5 py-5">
          <div>
            <p className="stamp text-persimmon">Robotics · scholarships · Japan</p>
            <h1 className="font-display text-4xl tracking-wide">Japan Path</h1>
          </div>
          <nav className="flex flex-wrap gap-x-5 gap-y-2 text-lg tracking-wide">
            {links.map(([href, label]) => (
              <Link key={href} href={href} className="hover:text-persimmon">
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-8">{children}</main>
    </div>
  );
}
