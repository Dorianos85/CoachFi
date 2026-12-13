import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { POST, maxDuration } from "@/app/api/chat/route";
import { chatErrorMessage } from "@/lib/chat-errors";
import { createChatResponse } from "@/lib/chat-provider";
import { readCoachReply } from "@/lib/mila/coachChat";
import { getMilaSystemPrompt } from "@/lib/mila/systemPrompt";
import { __resetMemoryLimiter } from "@/lib/ratelimit";

vi.mock("server-only", () => ({}));

const origin = "https://coachfiai.com";
const endpoint = origin + "/api/chat";
const cerebras = "https://api.cerebras.ai/v1/chat/completions";
const groq = "https://api.groq.com/openai/v1/chat/completions";
const messages = [{ role: "user" as const, content: "PRIVATE_FINANCES" }];
const encoder = new TextEncoder();
const logs: Record<string, unknown>[] = [];
const upstream = vi.fn<typeof fetch>();

function request(payload: unknown = { message: "Hello" }, headers: Record<string, string> = {}) {
  return new Request(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin, "X-CoachFI-Consent": "ai-coach", ...headers },
    body: JSON.stringify(payload),
  });
}

function event(data: unknown) {
  return `data: ${JSON.stringify(data)}\n\n`;
}

function delta(content: string) {
  return event({ choices: [{ delta: { content } }] });
}

function stream(body: string | ReadableStream<Uint8Array>) {
  return new Response(body, { headers: { "Content-Type": "text/event-stream" } });
}

function success(text = "PRIVATE_OUTPUT") {
  return stream(delta(text) + "data: [DONE]\n\n");
}

function run(options: { firstTokenMs?: number; totalMs?: number } = {}) {
  return createChatResponse(request(), messages, "pl", { fetch: upstream, ...options });
}

function sent(index: number) {
  return JSON.parse(upstream.mock.calls[index][1]!.body as string);
}

beforeEach(() => {
  __resetMemoryLimiter();
  vi.stubEnv("CEREBRAS_API_KEY", "secret-primary");
  vi.stubEnv("GROQ_API_KEY", "secret-backup");
  for (const name of ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "COACHFI_AI_DISABLED", "CHAT_MAX_COMPLETION_TOKENS"]) {
    vi.stubEnv(name, "");
  }
  logs.length = 0;
  vi.spyOn(console, "info").mockImplementation(line => { logs.push(JSON.parse(line)); });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  upstream.mockReset();
  // Only provider calls are simulated. The actual browser helper, route and guards run together.
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    if (url !== "/api/chat") return upstream(url, init);
    const headers = new Headers(init?.headers);
    headers.set("Origin", origin);
    return POST(new Request(endpoint, { ...init, headers }));
  });
});

afterEach(() => {
  const logged = [console.info, console.warn, console.error].flatMap(fn => vi.mocked(fn).mock.calls);
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  expect(JSON.stringify(logged)).not.toMatch(/PRIVATE_|secret-|authorization|bearer/i);
});

describe("Cerebras primary and controlled Groq fallback", () => {
  it("uses the configured server key and returns only final text from fragmented CRLF SSE", async () => {
    const raw = event({ choices: [{ delta: { reasoning: "PRIVATE_REASONING" } }] }) +
      delta("Żółć ") + delta("💰") + "data: [DONE]\n\n";
    upstream.mockResolvedValueOnce(stream(new ReadableStream({
      start(controller) {
        for (const byte of encoder.encode(raw.replaceAll("\n", "\r\n"))) controller.enqueue(Uint8Array.of(byte));
        controller.close();
      },
    })));
    const res = await run();
    expect(await res.text()).toBe("Żółć 💰");
    expect(res.headers.get("content-type")).toBe("text/plain; charset=utf-8");
    expect(res.headers.get("X-CoachFI-Provider")).toBe("cerebras");
    expect(res.headers.get("X-CoachFI-Model")).toBe("gpt-oss-120b");
    expect(upstream).toHaveBeenCalledOnce();
    expect(upstream.mock.calls[0][0]).toBe(cerebras);
    expect(new Headers(upstream.mock.calls[0][1]?.headers).get("Authorization")).toBe("Bearer secret-primary");
    expect(sent(0)).toMatchObject({
      messages, stream: true, model: "gpt-oss-120b", reasoning_format: "hidden", max_completion_tokens: 2048,
    });
    expect(logs).toMatchObject([{
      event: "chat.completed", provider: "cerebras", model: "gpt-oss-120b",
      fallback: false, error_category: null, latency_ms: expect.any(Number),
    }]);
  });

  it.each([
    [429, {}, "rate_limit"], [500, {}, "server"], [503, {}, "server"], [408, {}, "timeout"],
    [402, {}, "quota"], [400, { code: "insufficient_quota" }, "quota"], [400, { type: "insufficient_quota" }, "quota"],
  ] as const)("recovers once from HTTP %i %j", async (status, error, category) => {
    upstream.mockResolvedValueOnce(Response.json({ error: { ...error, message: "PRIVATE_PROVIDER" } }, { status }))
      .mockResolvedValueOnce(success());
    const res = await run();
    expect(await res.text()).toBe("PRIVATE_OUTPUT");
    expect(upstream.mock.calls.map(([url]) => url)).toEqual([cerebras, groq]);
    expect(new Headers(upstream.mock.calls[1][1]?.headers).get("Authorization")).toBe("Bearer secret-backup");
    expect(sent(1)).toMatchObject({ model: "openai/gpt-oss-120b", include_reasoning: false, messages });
    expect(sent(1)).not.toHaveProperty("reasoning_format");
    expect(res.headers.get("X-CoachFI-Provider")).toBe("groq");
    expect(res.headers.get("X-CoachFI-Model")).toBe("openai/gpt-oss-120b");
    expect(logs).toMatchObject([{ error_category: category, fallback: false }, { event: "chat.completed", fallback: true }]);
  });

  it.each([400, 401, 403, 404, 422])("does not retry HTTP %i", async status => {
    upstream.mockResolvedValueOnce(new Response(null, { status }));
    expect((await run()).status).toBe(503);
    expect(upstream).toHaveBeenCalledOnce();
  });

  it.each([{ code: "invalid_request_error" }, { type: "invalid_request_error" }])(
    "does not retry invalid SSE input %j even without a status", async error => {
      upstream.mockResolvedValueOnce(stream(event({ error })));
      expect((await run()).status).toBe(503);
      expect(upstream).toHaveBeenCalledOnce();
    },
  );

  it.each([
    [event({ error: { code: "rate_limit_exceeded" } }), "rate_limit"],
    [event({ choices: [{ delta: { role: "assistant" } }] }), "network"],
  ])("switches before the first content frame for %s", async (frame, category) => {
    upstream.mockResolvedValueOnce(stream(frame)).mockResolvedValueOnce(success());
    expect(await (await run()).text()).toBe("PRIVATE_OUTPUT");
    expect(logs[0].error_category).toBe(category);
    expect(upstream).toHaveBeenCalledTimes(2);
  });

  it("returns safe localized JSON if neither network connection succeeds", async () => {
    upstream.mockRejectedValue(new TypeError("PRIVATE_FINANCES secret-primary"));
    const res = await run();
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: chatErrorMessage("unavailable", "pl"), fallback: true });
    expect(logs.map(entry => entry.error_category)).toEqual(["network", "network"]);
    expect(upstream).toHaveBeenCalledTimes(2);
  });

  it("uses Groq alone, then fails safely without either provider", async () => {
    vi.stubEnv("CEREBRAS_API_KEY", "  ");
    upstream.mockResolvedValueOnce(success());
    expect(await (await run()).text()).toBe("PRIVATE_OUTPUT");
    expect(upstream.mock.calls[0][0]).toBe(groq);
    vi.stubEnv("GROQ_API_KEY", "");
    const res = await POST(request({ message: "Test", locale: "pl" }));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: chatErrorMessage("configuration", "pl"), fallback: true });
    expect(upstream).toHaveBeenCalledOnce();
  });
});

describe("timeouts and cancellation", () => {
  beforeEach(() => { vi.useFakeTimers(); });

  it("aborts a stalled connection and tries Groq", async () => {
    upstream.mockImplementationOnce(() => new Promise<Response>(() => {})).mockResolvedValueOnce(success());
    const pending = run({ firstTokenMs: 10, totalMs: 1000 });
    await vi.advanceTimersByTimeAsync(10);
    expect(await (await pending).text()).toBe("PRIVATE_OUTPUT");
    expect(upstream.mock.calls[0][1]?.signal?.aborted).toBe(true);
    expect(logs[0].error_category).toBe("timeout");
    expect(upstream).toHaveBeenCalledTimes(2);
  });

  it("bounds both stalled SSE bodies to two attempts", async () => {
    upstream.mockImplementation(async () => stream(new ReadableStream()));
    const pending = run({ firstTokenMs: 10, totalMs: 1000 });
    await vi.advanceTimersByTimeAsync(20);
    expect((await pending).status).toBe(503);
    expect(logs.map(log => log.error_category)).toEqual(["timeout", "timeout"]);
    expect(upstream).toHaveBeenCalledTimes(2);
  });

  it("does not retry an invalid request when the HTTP 400 body stalls", async () => {
    upstream.mockResolvedValueOnce(new Response(new ReadableStream(), { status: 400 }));
    const pending = run({ firstTokenMs: 10, totalMs: 1000 });
    await vi.advanceTimersByTimeAsync(10);
    expect((await pending).status).toBe(503);
    expect(logs[0].error_category).toBe("invalid_request");
    expect(upstream).toHaveBeenCalledOnce();
  });

  it("respects the shared deadline without starting another attempt", async () => {
    upstream.mockImplementation(() => new Promise<Response>(() => {}));
    const pending = run({ firstTokenMs: 1000, totalMs: 10 });
    await vi.advanceTimersByTimeAsync(10);
    expect((await pending).status).toBe(503);
    expect(maxDuration).toBe(60);
    expect(upstream).toHaveBeenCalledOnce();
  });

  it("aborts without fallback after content if the remaining stream stalls", async () => {
    upstream.mockResolvedValueOnce(stream(new ReadableStream({
      start(controller) { controller.enqueue(encoder.encode(delta("Partial"))); },
    })));
    const reader = (await run({ totalMs: 20 })).body!.getReader();
    expect(new TextDecoder().decode((await reader.read()).value)).toBe("Partial");
    const failure = expect(reader.read()).rejects.toThrow(/interrupted/i);
    await vi.advanceTimersByTimeAsync(20);
    await failure;
    expect(upstream.mock.calls[0][1]?.signal?.aborted).toBe(true);
    expect(upstream).toHaveBeenCalledOnce();
    expect(logs[0].error_category).toBe("timeout");
  });

  it("stops a cancelled output stream without fallback", async () => {
    upstream.mockResolvedValueOnce(success());
    await (await run()).body!.cancel();
    expect(upstream.mock.calls[0][1]?.signal?.aborted).toBe(true);
    expect(logs[0].error_category).toBe("cancelled");
    expect(upstream).toHaveBeenCalledOnce();
  });

  it.each([true, false])("honours cancellation before or during a connection (pre-aborted=%s)", async before => {
    const controller = new AbortController();
    upstream.mockImplementation(() => new Promise<Response>(() => {}));
    if (before) controller.abort();
    const pending = createChatResponse(new Request(endpoint, { signal: controller.signal }), messages, "pl", { fetch: upstream });
    controller.abort();
    expect((await pending).status).toBe(499);
    expect(upstream).toHaveBeenCalledTimes(before ? 0 : 1);
    if (!before) expect(upstream.mock.calls[0][1]?.signal?.aborted).toBe(true);
  });
});

describe("Mila frontend and route integration", () => {
  it("rejects malformed, oversized, unconsented, cross-origin and invalid requests before fetch", async () => {
    for (const payload of [null, [], {}, { message: "  " }, { message: "x".repeat(801) }, { message: "x".repeat(49000) }]) {
      expect((await POST(request(payload))).status).toBe(400);
    }
    expect((await POST(new Request(endpoint, { method: "POST", headers: request().headers, body: "{" }))).status).toBe(400);
    expect((await POST(request(undefined, { "X-CoachFI-Consent": "" }))).status).toBe(403);
    expect((await POST(request(undefined, { Origin: "https://unrelated.invalid" }))).status).toBe(403);
    expect(upstream).not.toHaveBeenCalled();
  });

  it("supports legacy input and retains the regional system prompt and last six turns", async () => {
    upstream.mockResolvedValueOnce(success());
    const history = Array.from({ length: 8 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: `turn ${i}` }));
    const newest = { role: "user", content: "latest" };
    const res = await POST(request({ messages: [...history, newest], locale: "pl" }));
    expect(await res.text()).toBe("PRIVATE_OUTPUT");
    expect(sent(0).messages).toEqual([{ role: "system", content: getMilaSystemPrompt("pl") }, ...history.slice(-6), newest]);
  });

  it.each(["primary", "network", "429"])("delivers one complete answer via %s", async mode => {
    if (mode === "network") upstream.mockRejectedValueOnce(new TypeError("fetch failed"));
    if (mode === "429") upstream.mockResolvedValueOnce(new Response(null, { status: 429 }));
    upstream.mockResolvedValueOnce(stream(delta("Kwota ") + delta("💰") + "data: [DONE]\n\n"));
    const receiver = vi.fn();
    const status = await readCoachReply("PRIVATE_FINANCES", "pl", [], new AbortController().signal, receiver);
    expect(status).toBe("live");
    expect(receiver.mock.calls).toEqual([["Kwota "], ["Kwota 💰"]]);
    expect(upstream.mock.calls.map(([url]) => url)).toEqual(mode === "primary" ? [cerebras] : [cerebras, groq]);
  });

  it.each(["length", "disconnect"])("never appends another answer after partial text (%s)", async mode => {
    const end = mode === "length" ? event({ choices: [{ delta: {}, finish_reason: "length" }] }) : "";
    upstream.mockResolvedValueOnce(stream(delta("Partial") + end));
    const receiver = vi.fn();
    const status = await readCoachReply("Test", "pl", [], new AbortController().signal, receiver);
    expect(status).toBe("interrupted");
    expect(receiver.mock.calls).toEqual([["Partial"]]);
    expect(upstream).toHaveBeenCalledOnce();
    expect(logs[0].error_category).toBe(mode === "length" ? "output_limit" : "network");
  });

  it.each(["disabled", "missing", "both down"])("does not invent a live reply when %s", async mode => {
    if (mode === "disabled") vi.stubEnv("COACHFI_AI_DISABLED", "true");
    if (mode === "missing") {
      vi.stubEnv("GROQ_API_KEY", "");
      vi.stubEnv("CEREBRAS_API_KEY", "");
    }
    upstream.mockImplementation(async () => new Response(null, { status: 503 }));
    const receiver = vi.fn();
    const status = await readCoachReply("Test", "pl", [], new AbortController().signal, receiver);
    expect(status).toBe(mode === "disabled" ? "offline" : mode === "missing" ? "configuration" : "unavailable");
    expect(receiver).not.toHaveBeenCalled();
    expect(upstream).toHaveBeenCalledTimes(mode === "both down" ? 2 : 0);
  });
});
