import "server-only";
import { fetchNotes as list, fetchNoteById as details } from "./api";

export function fetchNotes(params: Parameters<typeof list>[0]) {
  return list(params, process.env.NOTEHUB_TOKEN);
}

export function fetchNoteById(id: string) {
  return details(id, process.env.NOTEHUB_TOKEN);
}
