"use client";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { fetchNoteById } from "@/lib/api";
import Modal from "@/components/Modal/Modal";
import css from "./NotePreview.module.css";
export default function NotePreview() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const {
    data: note,
    isLoading,
    isError,
  } = useQuery({
    refetchOnMount: false,
    queryKey: ["note", id],
    queryFn: () => fetchNoteById(id),
  });
  return (
    <Modal onClose={() => router.back()}>
      <button
        className={css.backBtn}
        type="button"
        onClick={() => router.back()}
      >
        Close
      </button>
      {isLoading ? (
        <p>Loading, please wait...</p>
      ) : isError || !note ? (
        <p>Something went wrong.</p>
      ) : (
        <div className={css.container}>
          <div className={css.item}>
            <div className={css.header}>
              <h2>{note.title}</h2>
            </div>
            <p className={css.tag}>{note.tag}</p>
            <p className={css.content}>{note.content}</p>
            <p className={css.date}>
              {new Date(note.createdAt).toISOString().slice(0, 10)}
            </p>
          </div>
        </div>
      )}
    </Modal>
  );
}
