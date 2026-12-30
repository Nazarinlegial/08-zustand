import type { Metadata } from "next";
import { cache } from "react";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { base } from "@/lib/metadata";
import { fetchNoteById } from "@/lib/serverApi";
import NoteDetailsClient from "./NoteDetails.client";

interface NoteDetailsProps {
  params: Promise<{ id: string }>;
}

const load = cache(fetchNoteById);

export async function generateMetadata({
  params,
}: NoteDetailsProps): Promise<Metadata> {
  const { id } = await params;
  const note = await load(id).catch(() => null);
  const title = note?.title || "Note unavailable";
  const description =
    note?.content?.slice(0, 155) || "View a saved note on NoteHub.";
  const url = new URL("/notes/" + encodeURIComponent(id), base);

  return {
    metadataBase: base,
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: "NoteHub",
      title,
      description,
      url,
      images: [
        {
          url: "https://ac.goit.global/fullstack/react/notehub-og-meta.jpg",
          alt: "NoteHub",
        },
      ],
    },
  };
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
