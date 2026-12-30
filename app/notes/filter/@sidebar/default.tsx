import css from "./SidebarNotes.module.css";
import Link from "next/link";
import { tags } from "@/types/note";
export default function SidebarNotes() {
  return (
    <ul className={css.menuList}>
      <li className={css.menuItem}>
        <Link href="/notes/filter/all" className={css.menuLink}>
          All notes
        </Link>
      </li>
      {tags.map((tag) => (
        <li className={css.menuItem} key={tag}>
          <Link className={css.menuLink} href={"/notes/filter/" + tag}>
            {tag}
          </Link>
        </li>
      ))}
    </ul>
  );
}
