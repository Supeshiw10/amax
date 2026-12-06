"use client";

type Line = { label: string; value: string };
type Props = { title: string; lead?: string; lines: Line[]; warning?: string; busy: boolean; onEdit: () => void; onCancel: () => void; onConfirm: () => void };

export function FormReview({ title, lead, lines, warning, busy, onEdit, onCancel, onConfirm }: Props) {
  return (
    <div className="cf-review">
      {lead && <p className="cc-help">{lead}</p>}
      <h3 className="cf-review-title">{title}</h3>
      <dl className="cf-review-lines">
        {lines.map((l) => (
          <div key={l.label}><dt>{l.label}</dt><dd>{l.value}</dd></div>
        ))}
      </dl>
      {warning && <p className="cf-warn" role="alert">⚠ {warning}</p>}
      {busy ? <p className="muted">Working on it…</p> : (
        <div className="cc-acts">
          <button className="cc-quiet" type="button" onClick={onEdit}>Edit</button>
          <button className="cc-quiet" type="button" onClick={onCancel}>Cancel</button>
          <button className="btn sm primary" type="button" onClick={onConfirm}>Confirm</button>
        </div>
      )}
    </div>
  );
}
