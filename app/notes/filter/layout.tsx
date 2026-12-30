import type { ReactNode } from "react";
import css from "./LayoutNotes.module.css";
interface LayoutNotesProps {
  sidebar: ReactNode;
  children: ReactNode;
}
export default function LayoutNotes({ sidebar, children }: LayoutNotesProps) {
  return (
    <div className={css.container}>
      <aside className={css.sidebar}>{sidebar}</aside>
      <main className={css.notesWrapper}>{children}</main>
    </div>
  );
}
