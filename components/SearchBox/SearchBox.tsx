"use client";
import type { ChangeEvent } from "react";
import css from "./SearchBox.module.css";
interface SearchBoxProps {
  onSearch: (query: string) => void;
}
export default function SearchBox({ onSearch }: SearchBoxProps) {
  return (
    <input
      className={css.input}
      type="text"
      aria-label="Search notes"
      placeholder="Search notes"
      onChange={(event: ChangeEvent<HTMLInputElement>) =>
        onSearch(event.target.value)
      }
    />
  );
}
