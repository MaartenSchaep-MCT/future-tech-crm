export function Kaart({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <section className="card p-6">
      <h2 className="title-dash mb-4 text-xl font-medium">{titel}</h2>
      {children}
    </section>
  );
}
