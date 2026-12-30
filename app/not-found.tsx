import type { Metadata } from "next";
import { base } from "@/lib/metadata";
const title = "404 - Page not found";
const description = "This page does not exist on NoteHub.";
const url = new URL("/404", base);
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
import css from "./Home.module.css";
export default function NotFound() {
  return (
    <main className={css.main}>
      <div className={css.container}>
        <h1 className={css.title}>404 - Page not found</h1>
        <p className={css.description}>
          Sorry, the page you are looking for does not exist.
        </p>
      </div>
    </main>
  );
}
