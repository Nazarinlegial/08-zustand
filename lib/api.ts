import axios from "axios";
import type { Note, NewNote, NoteTag } from "../types/note";
const hosted =
  typeof window !== "undefined" && process.env.NODE_ENV === "production";
const url = hosted
  ? "/api/notes"
  : "https://notehub-public.goit.study/api/notes";

interface FetchNotesParams {
  page: number;
  perPage: number;
  search?: string;
  tag?: NoteTag;
  signal?: AbortSignal;
}
interface FetchNotesResponse {
  notes: Note[];
  totalPages: number;
}
function headers() {
  if (hosted) return undefined;
  const token =
    (typeof window === "undefined"
      ? process.env.NOTEHUB_TOKEN
      : undefined
    )?.trim() || process.env.NEXT_PUBLIC_NOTEHUB_TOKEN?.trim();
  if (!token) throw new Error("NEXT_PUBLIC_NOTEHUB_TOKEN is missing");
  return { Authorization: `Bearer ${token}` };
}

export async function fetchNotes({
  page,
  perPage,
  search,
  tag,
  signal,
}: FetchNotesParams): Promise<FetchNotesResponse> {
  const { data } = await axios.get<FetchNotesResponse>(url, {
    params: { page, perPage, ...(search && { search }), ...(tag && { tag }) },
    headers: headers(),
    signal,
  });
  return data;
}

export async function createNote(note: NewNote): Promise<Note> {
  const { data } = await axios.post<Note>(url, note, { headers: headers() });
  return data;
}

function noteUrl(id: string) {
  return url + (hosted ? "?id=" : "/") + encodeURIComponent(id);
}
export async function deleteNote(id: Note["id"]): Promise<Note> {
  const { data } = await axios.delete<Note>(noteUrl(id), {
    headers: headers(),
  });
  return data;
}

export async function fetchNoteById(id: string): Promise<Note> {
  const { data } = await axios.get<Note>(noteUrl(id), {
    headers: headers(),
  });
  return data;
}
