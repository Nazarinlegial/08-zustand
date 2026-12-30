const notes = "https://notehub-public.goit.study/api/notes";
const tags = ["Todo", "Work", "Shopping", "Meeting", "Personal"];
const invalid = () =>
  Response.json({ message: "Invalid request" }, { status: 400 });

export async function handle(request: Request) {
  const token = process.env.NOTEHUB_TOKEN?.trim();
  if (!token)
    return Response.json(
      { message: "Service not configured" },
      { status: 503 },
    );
  const incoming = new URL(request.url);
  const id = incoming.pathname.match(
    /^\/api\/notes\/([A-Za-z0-9_-]{1,80})$/,
  )?.[1];
  if (!id && incoming.pathname !== "/api/notes") return invalid();
  if (incoming.searchParams.has("id")) return invalid();
  const url = new URL(id ? notes + "/" + encodeURIComponent(id) : notes);
  const method = request.method;
  if (method === "DELETE" && !id) return invalid();
  if (method === "POST" && id) return invalid();
  let body: string | undefined;
  if (method === "GET" && !id) {
    const { searchParams } = incoming;
    const page = searchParams.get("page") ?? "1";
    const perPage = searchParams.get("perPage") ?? "12";
    if (!/^[1-9]\d{0,5}$/.test(page) || perPage !== "12") return invalid();
    url.searchParams.set("page", page);
    url.searchParams.set("perPage", perPage);
    const search = searchParams.get("search")?.trim();
    if (search) url.searchParams.set("search", search);
    const tag = searchParams.get("tag");
    if (tag && !tags.includes(tag)) return invalid();
    if (tag) url.searchParams.set("tag", tag);
  }
  if (method === "POST") {
    if (!request.headers.get("content-type")?.includes("application/json"))
      return invalid();
    const input = await request.json().catch(() => null);
    if (
      typeof input?.title !== "string" ||
      input.title.trim().length < 3 ||
      input.title.trim().length > 50 ||
      typeof input.content !== "string" ||
      input.content.length > 500 ||
      !tags.includes(input.tag)
    )
      return invalid();
    body = JSON.stringify({
      title: input.title.trim(),
      content: input.content,
      tag: input.tag,
    });
  }
  try {
    const result = await fetch(url, {
      method,
      body,
      headers: {
        Authorization: "Bearer " + token,
        ...(body && { "Content-Type": "application/json" }),
      },
      signal: AbortSignal.timeout(12000),
      redirect: "error",
      cache: "no-store",
    });
    if (!result.ok)
      return Response.json(
        { message: "Note service request failed" },
        { status: result.status },
      );
    return Response.json(await result.json(), {
      status: result.status,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json(
      { message: "Note service unavailable" },
      { status: 502 },
    );
  }
}
