"use client";

import { useId } from "react";
import type { CardField } from "@amax/core";
import { dateError, monthsKey } from "./form-dates";

type DateField = Extract<CardField, { kind: "date" }>;
type Chip = DateField["chips"][number];
type Props = { field: DateField; values: Record<string, string>; fromLabel?: string; error?: string; disabled: boolean; onValue: (name: string, value: string) => void };

const isOn = (chip: Chip, field: DateField, values: Props["values"]) =>
  chip.months ? values[monthsKey(field.name)] === String(chip.months) : !values[monthsKey(field.name)] && chip.value === values[field.name];

export function FormDate({ field, values, fromLabel, error, disabled, onValue }: Props) {
  const id = useId();
  const message = error ?? dateError(field, values, fromLabel);
  const choose = (chip: Chip) => (chip.months ? onValue(monthsKey(field.name), String(chip.months)) : onValue(field.name, chip.value ?? ""));
  return (
    <div className="cf-field">
      <label htmlFor={id}>{field.label}</label>
      <input id={id} type="date" className="cf-text cf-date" value={values[field.name] ?? ""} disabled={disabled} aria-invalid={Boolean(message)}
        aria-describedby={`${id}-note`} onChange={(e) => onValue(field.name, e.target.value)} />
      <div className="cf-chips" role="group" aria-label={`${field.label}: quick picks`}>
        {field.chips.map((c) => (
          <button key={c.label} type="button" className={isOn(c, field, values) ? "chip on" : "chip"} aria-pressed={isOn(c, field, values)} disabled={disabled}
            onClick={() => choose(c)}>{c.label}</button>
        ))}
      </div>
      <p id={`${id}-note`} className={message ? "err" : "cf-hint"} aria-live="polite">{message ?? ""}</p>
    </div>
  );
}
