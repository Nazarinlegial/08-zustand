import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { NewNote } from "@/types/note";
export const initialDraft: NewNote = { title: "", content: "", tag: "Todo" };
interface NoteState {
  draft: NewNote;
  setDraft: (note: NewNote) => void;
  clearDraft: () => void;
}
export const useNoteStore = create<NoteState>()(
  persist(
    (set) => ({
      draft: initialDraft,
      setDraft: (draft) => set({ draft }),
      clearDraft: () => set({ draft: initialDraft }),
    }),
    {
      name: "notehub-draft",
      partialize: (state) => ({ draft: state.draft }),
      skipHydration: true,
    },
  ),
);
