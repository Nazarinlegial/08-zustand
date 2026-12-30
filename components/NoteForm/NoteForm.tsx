"use client";
import { useState, useEffect, type ChangeEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useNoteStore } from "@/lib/store/noteStore";
import { createNote } from "@/lib/api";
import { tags } from "@/types/note";
import css from "./NoteForm.module.css";
export default function NoteForm() {
  const { draft, setDraft, clearDraft } = useNoteStore();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    void Promise.resolve(useNoteStore.persist.rehydrate()).finally(() =>
      setReady(true),
    );
  }, []);
  const router = useRouter();
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: createNote,
    onSuccess: async () => {
      clearDraft();
      await client.invalidateQueries({ queryKey: ["notes"] });
      router.back();
    },
  });
  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) {
    const { name, value } = e.target;
    if (name === "title" || name === "content")
      setDraft({ ...draft, [name]: value });
    if (name === "tag") {
      const tag = tags.find((t) => t === value);
      if (tag) setDraft({ ...draft, tag });
    }
    setError("");
  }
  async function formAction(values: FormData) {
    const title = String(values.get("title") ?? "").trim();
    const content = String(values.get("content") ?? "");
    const tag = tags.find((t) => t === values.get("tag"));
    if (!tag || title.length < 3 || title.length > 50 || content.length > 500) {
      setError("Check your title, content and tag.");
      return;
    }
    try {
      await mutation.mutateAsync({ title, content, tag });
    } catch {
      setError("Could not save the note. Your draft is still available.");
    }
  }
  const locked = !ready || mutation.isPending;
  return (
    <form className={css.form} action={formAction}>
      <div className={css.formGroup}>
        <label htmlFor="title">Title</label>
        <input
          className={css.input}
          name="title"
          id="title"
          type="text"
          disabled={locked}
          minLength={3}
          maxLength={50}
          required
          value={draft.title}
          onChange={handleChange}
        />
      </div>
      <div className={css.formGroup}>
        <label htmlFor="content">Content</label>
        <textarea
          className={css.textarea}
          rows={8}
          name="content"
          id="content"
          disabled={locked}
          maxLength={500}
          value={draft.content}
          onChange={handleChange}
        />
      </div>
      <div className={css.formGroup}>
        <label htmlFor="tag">Tag</label>
        <select
          id="tag"
          name="tag"
          className={css.select}
          required
          disabled={locked}
          value={draft.tag}
          onChange={handleChange}
        >
          {tags.map((t) => (
            <option value={t} key={t}>
              {t}
            </option>
          ))}
        </select>
      </div>
      {error && (
        <p role="alert" className={css.error}>
          {error}
        </p>
      )}
      <div className={css.actions}>
        <button
          type="button"
          onClick={() => router.back()}
          disabled={mutation.isPending}
          className={css.cancelButton}
        >
          Cancel
        </button>
        <button
          className={css.submitButton}
          type="submit"
          disabled={locked}
          formAction={formAction}
        >
          Create note
        </button>
      </div>
    </form>
  );
}
