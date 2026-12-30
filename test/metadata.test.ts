import { expect, it, vi } from "vitest";
import { generateMetadata } from "../app/notes/[id]/page";
import { base } from "../lib/metadata";
import { fetchNoteById } from "../lib/serverApi";

vi.mock("../lib/serverApi", () => ({ fetchNoteById: vi.fn() }));

it("uses the note and its canonical URL in the Open Graph preview", async () => {
  const id = "note 42";
  const title = "Trip plan";
  const content = "A".repeat(170);
  vi.mocked(fetchNoteById).mockResolvedValueOnce({
    id,
    title,
    content,
    tag: "Todo",
    createdAt: "2026-12-01",
    updatedAt: "2026-12-01",
  });
  const meta = await generateMetadata({ params: Promise.resolve({ id }) });
  const url = new URL("/notes/note%2042", base);
  const description = content.slice(0, 155);
  expect(fetchNoteById).toHaveBeenCalledWith(id);
  expect(meta).toMatchObject({
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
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
  });
});

it("keeps a complete preview when the note cannot be loaded", async () => {
  vi.mocked(fetchNoteById).mockRejectedValueOnce(new Error("Unavailable"));
  const meta = await generateMetadata({
    params: Promise.resolve({ id: "missing" }),
  });
  expect(meta.openGraph).toMatchObject({
    title: "Note unavailable",
    description: "View a saved note on NoteHub.",
    url: new URL("/notes/missing", base),
    images: [{ url: expect.stringMatching(/^https:\/\//) }],
  });
});
