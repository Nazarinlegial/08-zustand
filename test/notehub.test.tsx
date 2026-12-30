// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import App from "../app/notes/filter/[...slug]/Notes.client";

vi.mock("axios", () => ({
  default: { get: vi.fn(), post: vi.fn(), delete: vi.fn() },
}));
const get = vi.mocked(axios.get),
  post = vi.mocked(axios.post),
  remove = vi.mocked(axios.delete);
const url = "https://notehub-public.goit.study/api/notes";
const headers = { Authorization: "Bearer demo-only" };
const draft = { title: "Notebook", content: "New entry", tag: "Work" };
const item = {
  ...draft,
  id: "abc",
  createdAt: "2026-12-01",
  updatedAt: "2026-12-01",
};
const empty = { data: { notes: [], totalPages: 0 } };
const one = { data: { notes: [item], totalPages: 1 } };
function setup() {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity, staleTime: 300000 },
    },
  });
  const user = userEvent.setup();
  const { container } = render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>,
  );
  return { user, container };
}
beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_NOTEHUB_TOKEN", "demo-only");
  get.mockResolvedValue(empty);
});
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
  vi.unstubAllEnvs();
});
it("shows a single page without pagination and sends correct credentials", async () => {
  get.mockResolvedValue(one);
  setup();
  await screen.findByText("Notebook");
  expect(get).toHaveBeenCalledWith(
    url,
    expect.objectContaining({ params: { page: 1, perPage: 12 }, headers }),
  );
  expect(screen.queryByText("→")).toBeNull();
});
it("paginates and debounces search, switching back to the first page", async () => {
  get
    .mockResolvedValueOnce({ data: { ...one.data, totalPages: 3 } })
    .mockResolvedValueOnce({
      data: { notes: [{ ...item, title: "Next" }], totalPages: 3 },
    });
  const { user } = setup();
  await user.click(await screen.findByText("2"));
  await screen.findByText("Next");
  expect(get.mock.calls[1][1]?.params).toEqual({ page: 2, perPage: 12 });
  await user.type(screen.getByPlaceholderText("Search notes"), "find");
  expect(get).toHaveBeenCalledTimes(2);
  await screen.findByText("No notes found.");
  expect(get).toHaveBeenCalledTimes(3);
  expect(get.mock.calls[2][1]?.params).toEqual({
    page: 1,
    perPage: 12,
    search: "find",
  });
  expect(screen.queryByRole("list")).toBeNull();
});
it("removes a note and reloads", async () => {
  get.mockResolvedValueOnce(one);
  remove.mockResolvedValue({ data: item });
  const { user } = setup();
  await user.click(await screen.findByText("Delete"));
  await screen.findByText("No notes found.");
  expect(remove).toHaveBeenCalledWith(url + "/abc", { headers });
  expect(screen.queryByText("Notebook")).toBeNull();
});
it("offers recovery from a load failure", async () => {
  get.mockRejectedValueOnce(new Error("offline"));
  const { user } = setup();
  await user.click(await screen.findByText("Try again"));
  await screen.findByText("No notes found.");
  expect(get).toHaveBeenCalledTimes(2);
});
it("will not call the API without a token", async () => {
  vi.stubEnv("NEXT_PUBLIC_NOTEHUB_TOKEN", "");
  setup();
  await waitFor(() => expect(screen.getByRole("alert")).toBeTruthy());
  expect(get).not.toHaveBeenCalled();
});

import { fetchNoteById } from "@/lib/api";
it("opens the selected note using a safe path segment", async () => {
  get.mockResolvedValueOnce(one);
  setup();
  expect((await screen.findByText("View details")).getAttribute("href")).toBe(
    "/notes/abc",
  );
  get.mockResolvedValueOnce({ data: item });
  const note = await fetchNoteById("a/b");
  expect(get).toHaveBeenLastCalledWith(url + "/a%2Fb", { headers });
  expect(note.title).toBe("Notebook");
});

import SidebarNotes from "@/app/notes/filter/@sidebar/default";
import NotePreview from "@/app/@modal/(.)notes/[id]/NotePreview.client";
import NotePreviewPage from "@/app/@modal/(.)notes/[id]/page";
import FilterError from "@/app/notes/filter/[...slug]/error";
import { fetchNotes } from "@/lib/api";
const back = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({
  useRouter: () => ({ back }),
  useParams: () => ({ id: "abc" }),
}));
it("uses the tag only for a filtered collection", async () => {
  await fetchNotes({ page: 1, perPage: 12 });
  await fetchNotes({ page: 2, perPage: 12, tag: "Work", search: "memo" });
  expect(get.mock.calls[0][1]?.params).not.toHaveProperty("tag");
  expect(get.mock.calls[1][1]?.params).toEqual({
    tag: "Work",
    search: "memo",
    page: 2,
    perPage: 12,
  });
});
it("links the six filters", () => {
  render(<SidebarNotes />);
  expect(screen.getAllByRole("link")).toHaveLength(6);
  expect(screen.getByText("All notes").getAttribute("href")).toBe(
    "/notes/filter/all",
  );
  expect(screen.getByText("Work").getAttribute("href")).toBe(
    "/notes/filter/Work",
  );
});
it("shows a note in a portal and returns to the previous route on Escape", async () => {
  get.mockResolvedValue({ data: item });
  const { container } = render(
    <QueryClientProvider client={new QueryClient()}>
      <NotePreview />
    </QueryClientProvider>,
  );
  await screen.findByText("Notebook");
  expect(container.contains(screen.getByRole("dialog"))).toBe(false);
  await userEvent.setup().keyboard("{Escape}");
  expect(back).toHaveBeenCalledTimes(1);
});
import NoteForm from "@/components/NoteForm/NoteForm";
import { useNoteStore, initialDraft } from "@/lib/store/noteStore";
function openForm() {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <NoteForm />
    </QueryClientProvider>,
  );
}
beforeEach(() => {
  useNoteStore.getState().clearDraft();
});
it("retains the draft after cancel, restores it and clears it after success", async () => {
  const user = userEvent.setup();
  const view = openForm();
  await waitFor(() =>
    expect((screen.getByLabelText("Title") as HTMLInputElement).disabled).toBe(
      false,
    ),
  );
  await user.type(screen.getByLabelText("Title"), draft.title);
  await user.type(screen.getByLabelText("Content"), draft.content);
  await user.selectOptions(screen.getByLabelText("Tag"), draft.tag);
  await user.click(screen.getByText("Cancel"));
  expect(back).toHaveBeenCalledTimes(1);
  expect(useNoteStore.getState().draft).toEqual(draft);
  view.unmount();
  const saved = localStorage.getItem("notehub-draft");
  expect(saved).toBeTruthy();
  useNoteStore.getState().clearDraft();
  localStorage.setItem("notehub-draft", saved!);
  openForm();
  await screen.findByDisplayValue("Notebook");
  post.mockResolvedValueOnce({ data: item });
  await user.click(screen.getByText("Create note"));
  await waitFor(() => expect(back).toHaveBeenCalledTimes(2));
  expect(post).toHaveBeenCalledWith(url, draft, { headers });
  expect(useNoteStore.getState().draft).toEqual(initialDraft);
});
it("preserves data if the server fails", async () => {
  post.mockRejectedValueOnce(new Error("failure"));
  useNoteStore.getState().setDraft({ ...initialDraft, title: "Save me" });
  openForm();
  await waitFor(() =>
    expect(
      (screen.getByText("Create note") as HTMLButtonElement).disabled,
    ).toBe(false),
  );
  await userEvent.setup().click(screen.getByText("Create note"));
  await screen.findByRole("alert");
  expect(useNoteStore.getState().draft.title).toBe("Save me");
  expect(back).not.toHaveBeenCalled();
});

import Notes from "@/app/notes/filter/[...slug]/page";
import Details from "@/app/notes/[id]/page";
it("prefetches the initial collection for hydration", async () => {
  get.mockResolvedValueOnce(one);
  const result = await Notes({ params: Promise.resolve({ slug: ["all"] }) });
  expect(get.mock.calls[0][1]?.params).toEqual({ page: 1, perPage: 12 });
  expect(result.props.state.queries[0].state.data.notes[0].title).toBe(
    item.title,
  );
});
it("prefetches the selected note for hydration", async () => {
  get.mockResolvedValueOnce({ data: item });
  const result = await Details({ params: Promise.resolve({ id: "abc" }) });
  expect(get.mock.calls[0][0]).toBe(url + "/abc");
  expect(result.props.state.queries[0].state.data.id).toBe("abc");
});
it("hydrates a filtered page with the selected tag", async () => {
  get.mockResolvedValueOnce(one);
  const result = await Notes({ params: Promise.resolve({ slug: ["Work"] }) });
  expect(get.mock.calls[0][1]?.params).toEqual({
    tag: "Work",
    page: 1,
    perPage: 12,
  });
  expect(result.props.state.queries[0].queryKey).toEqual([
    "notes",
    "Work",
    "",
    1,
  ]);
});

it("hydrates the intercepted note without fetching twice", async () => {
  get.mockResolvedValue({ data: item });
  const preview = await NotePreviewPage({
    params: Promise.resolve({ id: item.id }),
  });
  expect(preview.props.state.queries[0].queryKey).toEqual(["note", item.id]);
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: 60000 } },
  });
  render(<QueryClientProvider client={client}>{preview}</QueryClientProvider>);
  expect(await screen.findByText(item.title)).toBeTruthy();
  expect(get).toHaveBeenCalledTimes(1);
  expect(get).toHaveBeenCalledWith(url + "/abc", { headers });
});

it("shows the list error inside the selected filter", () => {
  render(<FilterError error={new Error("Unavailable")} />);
  expect(screen.getByRole("alert").textContent).toBe(
    "Could not fetch the list of notes. Unavailable",
  );
});
