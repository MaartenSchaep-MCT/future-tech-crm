"use client";

import { useActionState, useEffect, useRef } from "react";
import { addHerinnering, type FormState } from "@/app/actions";

export function ReminderForm({ dealId }: { dealId: number }) {
  const [state, formAction, bezig] = useActionState<FormState, FormData>(addHerinnering, {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  const rand = (fout?: boolean) => (fout ? "border-red-500 focus:border-red-500 focus:ring-red-500/30" : "");

  return (
    <form ref={formRef} action={formAction} noValidate className="mt-4 flex flex-wrap items-end gap-2 border-t pt-4">
      <input type="hidden" name="deal_id" value={dealId} />
      <label className="flex flex-col text-sm">
        <span className="mb-1 text-muted">Datum</span>
        <input type="date" name="datum" className={`field ${rand(state.velden?.datum)}`} />
      </label>
      <label className="flex flex-1 flex-col text-sm">
        <span className="mb-1 text-muted">Notitie</span>
        <input
          type="text"
          name="notitie"
          placeholder="bv. Bellen over levertermijn"
          className={`field min-w-48 ${rand(state.velden?.notitie)}`}
        />
      </label>
      <button
        type="submit"
        disabled={bezig}
        className="btn-primary"
      >
        Herinnering toevoegen
      </button>
      {state.fout && <p className="w-full text-sm text-red-700">{state.fout}</p>}
    </form>
  );
}
