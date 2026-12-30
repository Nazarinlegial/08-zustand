import type { Metadata } from "next";
import { base } from "@/lib/metadata";
import NoteForm from "@/components/NoteForm/NoteForm";
import css from "./CreateNote.module.css";
const title = "Create note | NoteHub";
const description = "Write and tag a new note with automatic draft saving.";
const url = new URL("/notes/action/create", base);
export const metadata: Metadata = {
  metadataBase: base,
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title,
    description,
    url,
    type: "website",
    siteName: "NoteHub",
    images: ["https://ac.goit.global/fullstack/react/notehub-og-meta.jpg"],
  },
};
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
