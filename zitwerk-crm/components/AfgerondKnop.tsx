import { markHerinneringDone } from "@/app/actions";

export function AfgerondKnop({ id }: { id: number }) {
  return (
    <form action={markHerinneringDone}>
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="rounded border px-2 py-0.5 text-xs hover:bg-zinc-100">
        Afgerond
      </button>
    </form>
  );
}
