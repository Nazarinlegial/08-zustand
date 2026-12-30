"use client";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteNote } from "@/lib/api";
import type { Note } from "../../types/note";
import css from "./NoteList.module.css";
interface NoteListProps {
  notes: Note[];
  isPlaceholderData: boolean;
  onPageEmpty: () => void;
}
export default function NoteList({
  notes,
  isPlaceholderData,
  onPageEmpty,
}: NoteListProps) {
  const client = useQueryClient();
  const remove = useMutation({
    mutationFn: deleteNote,
    onSuccess: async (removed) => {
      if (
        !isPlaceholderData &&
        notes.length === 1 &&
        notes[0].id === removed.id
      ) {
        onPageEmpty();
      }
      await client.invalidateQueries({ queryKey: ["notes"] });
    },
  });
  return (
    <>
      {remove.isError && (
        <p role="alert">Could not delete the note. Please try again.</p>
      )}
      <ul className={css.list}>
        {notes.map((note) => (
          <li className={css.listItem} key={note.id}>
            <h2 className={css.title}>{note.title}</h2>
            <p className={css.content}>{note.content}</p>
            <div className={css.footer}>
              <span className={css.tag}>{note.tag}</span>
              <Link className={css.link} href={"/notes/" + note.id}>
                View details
              </Link>
              <button
                className={css.button}
                type="button"
                disabled={remove.isPending || isPlaceholderData}
                onClick={() => remove.mutate(note.id)}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
