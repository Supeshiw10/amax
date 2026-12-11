"use client";

import { useEffect, useRef, useState } from "react";
import type { CardForm } from "@amax/core";
import type { FieldCheck } from "@amax/chat";
import { asking } from "./ask-step";
import { Field } from "./CardForm";
import type { Values } from "./form-values";
import { summaryLines } from "./review-step";

type Props = {
  form: CardForm; values: Values; check: FieldCheck; verified: boolean; checking: boolean; busy: boolean;
  onValue: (name: string, value: string) => void; onDone: () => void; onFill: () => void; onCancel: () => void;
};

const FOCUSABLE = "input:not([type=hidden]):not([disabled]), button:not([disabled])";

export function FormQuestion({ form, values, check, verified, checking, busy, onValue, onDone, onFill, onCancel }: Props) {
  const [answered, setAnswered] = useState<string[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const now = asking(form, values, answered);
  const name = now?.field.name;
  useEffect(() => { box.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus({ preventScroll: true }); }, [name]);
  if (!now) return null;
  const wrong = check.field === now.field.name && Boolean(check.message);
  const blocked = busy || checking || wrong || !values[now.field.name]?.trim();
  const said = summaryLines(form, values).filter((l) => form.fields.some((f) => f.label === l.label && answered.includes(f.name)));
  const last = now.step === now.of;
  function next() {
    if (blocked || !now) return;
    const done = [...answered, now.field.name];
    if (asking(form, values, done)) setAnswered(done);
    else onDone();
  }
  return (
    <form className="cq" aria-label="Add person, one question at a time" onSubmit={(e) => { e.preventDefault(); next(); }}>
      {said.length > 0 && <dl className="cq-said">{said.map((l) => <div key={l.label}><dt>{l.label}</dt><dd>{l.value}</dd></div>)}</dl>}
      <p className="cq-step">{now.step} of {now.of}</p>
      <p className="cq-ask" aria-live="polite">{now.question}</p>
      {now.confirm && <p className="cc-help">Check this one before you go on.</p>}
      <div ref={box}><Field field={now.field} fields={form.fields} values={values} check={check} verified={verified} disabled={busy} onValue={onValue} /></div>
      <div className="cc-acts">
        <button className="btn sm primary" type="submit" disabled={blocked}>{last ? "Review" : "Next"}</button>
        <button className="cc-quiet" type="button" onClick={onFill}>Fill it all at once</button>
        <button className="cc-quiet" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
