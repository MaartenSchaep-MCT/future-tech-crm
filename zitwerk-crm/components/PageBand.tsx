/** Full-width Zitwerk-yellow band that opens every page (title + key context). */
export function PageBand({ children }: { children: React.ReactNode }) {
  return (
    <section className="bg-brand text-ink">
      <div className="mx-auto max-w-6xl px-4 py-10">{children}</div>
    </section>
  );
}
