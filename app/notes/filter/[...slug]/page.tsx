import type { Metadata } from "next";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { fetchNotes } from "@/lib/serverApi";
import NotesClient from "./Notes.client";
export const dynamic = "force-dynamic";
import { tags } from "@/types/note";
import { notFound } from "next/navigation";
interface NotesProps {
  params: Promise<{ slug: string[] }>;
}
import { pageMetadata } from "@/lib/metadata";
export async function generateMetadata({
  params,
}: NotesProps): Promise<Metadata> {
  const { slug } = await params;
  const filter = slug[0] === "all" ? "All" : slug[0];
  return pageMetadata(
    filter + " notes | NoteHub",
    "Browse " + filter.toLowerCase() + " notes and search your collection.",
    "/notes/filter/" + encodeURIComponent(slug[0]),
  );
}
export default async function Notes({ params }: NotesProps) {
  const { slug } = await params;
  const tag = tags.find((t) => t === slug[0]);
  if (slug.length !== 1 || (!tag && slug[0] !== "all")) notFound();
  const client = new QueryClient();
  const key = ["notes", tag, "", 1];
  await client.prefetchQuery({
    queryKey: key,
    queryFn: () => fetchNotes({ page: 1, perPage: 12, tag }),
  });
  if (client.getQueryState(key)?.status === "error")
    throw new Error("Unable to load notes.");
  return (
    <HydrationBoundary state={dehydrate(client)}>
      <NotesClient key={slug[0]} tag={tag} />
    </HydrationBoundary>
  );
}
