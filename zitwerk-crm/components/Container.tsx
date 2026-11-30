/** Page content below the yellow band. */
export function Container({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">{children}</div>;
}
