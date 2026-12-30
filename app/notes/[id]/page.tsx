import type { Metadata } from "next";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { fetchNoteById } from "@/lib/serverApi";
import NoteDetailsClient from "./NoteDetails.client";
interface NoteDetailsProps {
  params: Promise<{ id: string }>;
}
import { cache } from "react";
import { pageMetadata } from "@/lib/metadata";
const load = cache(fetchNoteById);
export async function generateMetadata({
  params,
}: NoteDetailsProps): Promise<Metadata> {
  const { id } = await params;
  const note = await load(id).catch(() => null);
  return pageMetadata(
    note?.title || "Note unavailable",
    note?.content.slice(0, 155) || "View a saved note on NoteHub.",
    "/notes/" + encodeURIComponent(id),
  );
}
export default async function NoteDetails({ params }: NoteDetailsProps) {
  const { id } = await params;
  const client = new QueryClient();
  const key = ["note", id];
  await client.prefetchQuery({ queryKey: key, queryFn: () => load(id) });
  if (client.getQueryState(key)?.status === "error")
    throw new Error("The requested note is unavailable.");
  return (
    <HydrationBoundary state={dehydrate(client)}>
      <NoteDetailsClient />
    </HydrationBoundary>
  );
}
