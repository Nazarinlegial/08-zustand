import { pageMetadata } from "@/lib/metadata";
import NoteForm from "@/components/NoteForm/NoteForm";
import css from "./CreateNote.module.css";
export const metadata = pageMetadata(
  "Create note | NoteHub",
  "Write and tag a new note with automatic draft saving.",
  "/notes/action/create",
);
export default function CreateNote() {
  return (
    <main className={css.main}>
      <div className={css.container}>
        <h1 className={css.title}>Create note</h1>
        <NoteForm />
      </div>
    </main>
  );
}
