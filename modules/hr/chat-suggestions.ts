import type { ChatSuggestion } from "@amax/core";

const PEOPLE = ["", "e/:entity"];

export const chatSuggestions: ChatSuggestion[] = [
  { routes: PEOPLE, label: "Add a person", prompt: "Add a person", tool: "add_person", card: true },
  { routes: PEOPLE, label: "Whose probation ends this month?", prompt: "Whose probation ends this month?", tool: "people_stats", send: true },
  { routes: PEOPLE, label: "Show this quarter's joiners", prompt: "Show this quarter's joiners", tool: "list_people", send: true },
  { routes: PEOPLE, label: "Who reports to Maya?", prompt: "Who reports to Maya?", tool: "list_people", send: true },
];
