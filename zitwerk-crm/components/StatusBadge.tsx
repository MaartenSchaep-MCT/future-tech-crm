import { STATUS_KLEUR, STATUS_LABEL, type Status } from "@/lib/types";

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_KLEUR[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}
