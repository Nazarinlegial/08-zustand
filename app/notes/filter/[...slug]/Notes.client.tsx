"use client";
import Link from "next/link";
import type { NoteTag } from "@/types/note";
interface NotesClientProps {
  tag?: NoteTag;
}
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDebouncedCallback } from "use-debounce";
import { deleteNote, fetchNotes } from "@/lib/api";
import SearchBox from "@/components/SearchBox/SearchBox";
import Pagination from "@/components/Pagination/Pagination";
import NoteList from "@/components/NoteList/NoteList";
import css from "./NotesPage.module.css";

export default function NotesClient({ tag }: NotesClientProps) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const client = useQueryClient();
  const handleSearch = useDebouncedCallback((value: string) => {
    setSearch(value.trim());
    setPage(1);
  }, 350);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["notes", tag, search, page],
    queryFn: ({ signal }) =>
      fetchNotes({ page, perPage: 12, tag, search, signal }),
  });
  const remove = useMutation({
    mutationFn: deleteNote,
    onSuccess: async (removed) => {
      if (
        data?.notes.length === 1 &&
        data.notes[0].id === removed.id &&
        page > 1
      ) {
        setPage(page - 1);
      }
      await client.invalidateQueries({ queryKey: ["notes"] });
    },
  });
  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox onSearch={handleSearch} />
        {data && data.totalPages > 1 && (
          <Pagination
            totalPages={data.totalPages}
            page={page}
            onChange={setPage}
          />
        )}
        <Link className={css.button} href="/notes/action/create">
          Create note +
        </Link>
      </header>
      {isLoading && <p role="status">Loading notes…</p>}
      {isError && (
        <p role="alert">
          Could not load notes.{" "}
          <button type="button" onClick={() => void refetch()}>
            Try again
          </button>
        </p>
      )}
      {remove.isError && (
        <p role="alert">Could not delete the note. Please try again.</p>
      )}
      {data && data.notes.length > 0 && (
        <NoteList
          notes={data.notes}
          onDelete={(id: string) => remove.mutate(id)}
          deleting={remove.isPending}
        />
      )}
      {data?.notes.length === 0 && !isError && (
        <p role="status">No notes found.</p>
      )}
    </div>
  );
}
