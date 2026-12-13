"use client";

import type { CardAsk } from "@amax/core";
import { OptionCards } from "./OptionCards";

type Props = { start: NonNullable<CardAsk["start"]>; onPick: (value: string) => void; onCancel: () => void };

export function FormStart({ start, onPick, onCancel }: Props) {
  return (
    <div className="cs-flow">
      <div className="cs-hero">
        <h3 className="cs-hero-q">{start.question}</h3>
        {start.lead && <p>{start.lead}</p>}
      </div>
      <OptionCards legend={start.question} options={start.options} value="" onChange={onPick} />
      <div className="cs-acts"><button className="cc-quiet" type="button" onClick={onCancel}>Cancel</button></div>
    </div>
  );
}
