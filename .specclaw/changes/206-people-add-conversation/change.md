# People: Add person as a conversation, one question at a time with the card's own controls

**Change:** 206-people-add-conversation · **Created:** 2026-12-11 · **Review:** change

**Source:** `docs/requirements/amax_PRD_People_v1.3.md`, Part A: FR-04.3, FR-05, FR-06 (summary and Confirm) and FR-08
(no letter, "Fill it all at once", AI off). Decisions D6 and D7. Stacked on 205 (branch `specclaw/205-people-add-person`).

## Problem

205 shows every Add person field at once on one card. The Architect asked for a conversation: amax asks only for what
it doesn't have, one question at a time. Each question must use the same control and checks as the 205 card, so
nothing new has to be learned and no answer is checked differently.

## Mock Delta

What changes on screen, and where to see it: [`206-people-add-conversation`](../../mock/index.html#206-people-add-conversation)

Three chat screens on `/hr`. The People page itself doesn't change.

- **Screen 1, a question:** amax asks "Which department are they joining?" under it is 205's Department typeahead (typing
  "cul" suggests "People and Culture", the list ends with "+ Add new department"), and the chips **Fill it all at once**
  and **Cancel**. A small "2 of 7" shows progress.
- **Screen 2, a probation question:** after Probation was picked, "When does their probation end?" with 205's 3 months,
  6 months and 1 year chips counted from the start date, and a typed date.
- **Screen 3, the summary:** 205's summary card with every answer, the same-name warning above **Confirm**, and **Edit**
  (opens the 205 card), **Cancel** and **Confirm**.

## Acceptance Criteria

1. **AC-1** The **Add a person** chip and the page's **Add person** button start the question flow in the chat, with no
   model call. The flow opens with a short line from amax and asks the first question at once.
   - The opening message and the **Upload letter** / **No letter, ask me** chips of PRD FR-01.1 come with the letter
     upload change. Until then, starting an add is the "No letter, ask me" path (PRD FR-08.1): every field starts Missing.
2. **AC-2** amax asks one question at a time, in the card's field order: Name, Role, Department, Start date, Contract
   type, Probation end date (only when Probation was picked), Reporting manager, Working region. Only fields that are
   Missing or Needs confirmation are asked. The optional Company email isn't asked; it stays on the card.
3. **AC-3** Each question shows **the same control as the 205 card** for that field, built from the card's own field
   definition (`modules/hr/server/add-person-card.ts`):
   - Role and Department: typeahead matching anywhere, "Did you mean …?", "+ Add new role" / "+ Add new department".
   - Start date: Today, Next Monday and 1st of next month chips, or a typed date.
   - Contract type: Permanent / Probation. Probation end date: 3 months, 6 months (picked by default) and 1 year from the
     start date, or a typed date.
   - Reporting manager: "Name · Title" suggestions from active people.
   - Working region: Sri Lanka / Australia, only the regions the viewer may add to.
4. **AC-4** Each answer is checked with **the same checks as the 205 card** (205's `checkCardEdits`). A wrong answer shows
   205's message under the control and the flow stays on that question. The same-name warning shows under the Name
   question and doesn't block.
5. **AC-5** The flow can start from a draft whose fields carry a status (Found, Needs confirmation or Missing). Found
   fields are skipped; a Needs confirmation question shows the draft's value in the control, ready to accept. This is
   what the letter-reading change will use. A test starts the flow from such a draft.
6. **AC-6** **Fill it all at once**, shown with every question, opens the 205 card with every answer so far. From there
   205's card and summary work as today.
7. **AC-7** After the last answer, 205's summary card shows every answer, with the same-name warning above **Confirm**.
   **Edit** opens the 205 card with all values. **Cancel** ends the add. Only **Confirm** runs `add_person`. A test
   checks `add_person` runs once, on Confirm, and never on an answer, Fill it all at once, Edit or Cancel.
8. **AC-8** Asking, answering, Fill it all at once, Edit and Cancel make no model call: a test counts zero gateway calls
   through a whole add. With AI switched off or no API key, the flow works the same.
9. **AC-9** One add at a time: while a question or the card is open, the chips stay hidden (205), and asking to add a
   person again goes back to the open question instead of starting another. Focus moves to each new question's control;
   the flow is keyboard-complete and announced to screen readers.
10. **AC-10** 205's tests that expect the chip or button to open the full card are updated to expect the first question.
    Every other 205 test passes unchanged.

## Not in this change

- Uploading and reading the letter, salary removal before AI, and read-and-discard (PRD FR-01 to FR-03, FR-06.4,
  FR-09). They are the next changes.
- A typed sentence keeps 205's behaviour: it pre-fills the card.
- Start probation for an existing employee (its own change, 207).

## Tasks

<!-- Added by plan, UI first, then backend, then integration, in tasks.md's task-line
     format: checkbox, `Tn`, em dash, title; then indented Files: and optional Depends: lines. -->

- [x] `T1` — Question step on chat form cards: one field at a time with the card's own control and checks, n of 7, Fill it all at once, a draft's statuses (AC-2, AC-3, AC-4, AC-5, AC-6)
  Files: packages/core/src/module.ts, apps/web/components/chat/review-step.ts, apps/web/components/chat/FormQuestion.tsx, apps/web/components/chat/FormConfirm.tsx, apps/web/components/chat/CardForm.tsx, packages/ui/src/styles/chat.css, apps/web/tests/ask-step-206.test.ts, apps/web/tests/form-question-206.test.ts
- [x] `T2` — Add person opens as questions: the opening line, then the first question, no model call; summary and Confirm as 205; one add at a time (AC-1, AC-7, AC-8, AC-9)
  Files: packages/chat/src/engine.ts, modules/hr/server/add-person-card.ts, apps/web/tests/add-conversation-206.test.ts
  Depends: T1
- [x] `T3` — 205's tests follow the question-first add (AC-10)
  Files: apps/web/tests/hr-open-card-205.test.ts, apps/web/tests/e2e/one-card-205.spec.ts, apps/web/tests/e2e/chips-after-add.spec.ts
  Depends: T2
- [x] `T4` — A whole add by questions in the browser, keyboard only, with axe in light and dark (AC-1, AC-7, AC-9)
  Files: apps/web/tests/e2e/add-conversation-206.spec.ts, apps/web/playwright.auth.config.ts, apps/web/playwright.config.ts, apps/web/components/chat/FormQuestion.tsx
  Depends: T3

## Verify

<!-- Filled by verify: a **Verdict:** PASS|FAIL line, then one `- AC-n: pass|fail — evidence`
     line per criterion, quality before → after, preset check, and screenshot paths
     (or "compared by eye: <who>"). -->

Quality: not_run — specclaw-quality-scan stops with "jq: Argument list too long" on Windows, so the build refactor step had nothing to act on.
