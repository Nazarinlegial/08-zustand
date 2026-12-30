import { afterEach, expect, it, vi } from "vitest";
import { GET, POST } from "../app/api/notes/route";
import { DELETE, GET as getOne } from "../app/api/notes/[id]/route";
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
it("restricts request parameters and keeps authorization on the server", async () => {
  vi.stubEnv("NOTEHUB_TOKEN", "test-session");
  const serve = vi.fn().mockResolvedValue(Response.json({ notes: [] }));
  vi.stubGlobal("fetch", serve);
  const result = await GET(
    new Request(
      "http://localhost/api/notes?page=1&perPage=12&url=unused&token=unused",
    ),
  );
  const [upstream, opts] = serve.mock.calls[0];
  expect(upstream.origin + upstream.pathname).toBe(
    "https://notehub-public.goit.study/api/notes",
  );
  expect(upstream.searchParams.has("url")).toBe(false);
  expect(upstream.searchParams.has("token")).toBe(false);
  expect(opts.headers.Authorization).toBe("Bearer test-session");
  expect(await result.text()).not.toContain("test-session");
});
it("does not contact upstream without credentials", async () => {
  vi.stubEnv("NOTEHUB_TOKEN", "");
  const serve = vi.fn();
  vi.stubGlobal("fetch", serve);
  expect(
    (await GET(new Request("http://localhost/api/notes?page=1&perPage=12")))
      .status,
  ).toBe(503);
  expect(serve).not.toHaveBeenCalled();
});
it("rejects an invalid page", async () => {
  vi.stubEnv("NOTEHUB_TOKEN", "test-session");
  const serve = vi.fn();
  vi.stubGlobal("fetch", serve);
  expect(
    (await GET(new Request("http://localhost/api/notes?page=0&query=x")))
      .status,
  ).toBe(400);
  expect(serve).not.toHaveBeenCalled();
});
it("allows a valid draft and limits deletion to one id", async () => {
  vi.stubEnv("NOTEHUB_TOKEN", "test-session");
  const serve = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ id: "n1" }, { status: 201 }))
    .mockResolvedValueOnce(Response.json({ id: "n1" }));
  vi.stubGlobal("fetch", serve);
  const url = "http://localhost/api/notes";
  const saved = await POST(
    new Request(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Task", content: "Demo", tag: "Work" }),
    }),
  );
  expect(saved.status).toBe(201);
  expect((await DELETE(new Request(url, { method: "DELETE" }))).status).toBe(
    400,
  );
  expect(
    (await DELETE(new Request(url + "?id=n1", { method: "DELETE" }))).status,
  ).toBe(400);
  expect(
    (await DELETE(new Request(url + "/n1", { method: "DELETE" }))).status,
  ).toBe(200);
  expect(serve.mock.calls[1][0].pathname).toBe("/api/notes/n1");
  expect(serve).toHaveBeenCalledTimes(2);
});

it("loads a single note by its path", async () => {
  vi.stubEnv("NOTEHUB_TOKEN", "test-session");
  const serve = vi.fn().mockResolvedValue(Response.json({ id: "n1" }));
  vi.stubGlobal("fetch", serve);
  const response = await getOne(new Request("http://localhost/api/notes/n1"));
  expect(response.status).toBe(200);
  expect(serve.mock.calls[0][0].pathname).toBe("/api/notes/n1");
});
