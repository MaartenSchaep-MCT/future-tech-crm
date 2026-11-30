import { markHerinneringDone } from "@/app/actions";

export function AfgerondKnop({ id }: { id: number }) {
  return (
    <form action={markHerinneringDone}>
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="btn-secondary btn-sm">
        Afgerond
      </button>
    </form>
  );
}
