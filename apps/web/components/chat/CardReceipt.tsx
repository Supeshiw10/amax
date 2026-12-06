"use client";

import type { ReactNode } from "react";
import type { PendingAction } from "@amax/chat";
import { openChat } from "@amax/ui";

type Props = { action: PendingAction; done: boolean; note?: string; after?: ReactNode; onNext?: (prompt: string) => void };

export function CardReceipt({ action, done, note, after, onNext }: Props) {
  const { next, again } = action.look ?? {};
  const showNext = Boolean(done && next && onNext);
  return (
    <div className={`b cc ${done ? "done" : "cancelled"}`} role="group" aria-label={`Confirm: ${action.title}`}>
      <p className="cc-receipt"><span className="cc-tick" aria-hidden="true">{done ? "✓" : "✕"}</span>{note ?? (done ? "Done:" : `Cancelled: ${action.title}`)}</p>{after}
      {(showNext || again) && (
        <div className="c-answers">
          {showNext && <button type="button" className="chip" onClick={() => onNext!(next!.prompt)}>{next!.label}</button>}
          {again && <button type="button" className="chip" onClick={() => openChat({ card: again.tool, prompt: again.prompt })}>{again.label}</button>}
        </div>
      )}
    </div>
  );
}
