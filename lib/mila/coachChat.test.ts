import { afterEach, describe, expect, it, vi } from "vitest";

import { missionExercise, readCoachReply } from "./coachChat";

describe("Mila's chat client", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("only preloads known mission ids, not arbitrary text or object keys", () => {
    expect(missionExercise("pl", "party")?.prompt).toContain("przyjęcie");
    expect(missionExercise("en", "concert")?.prompt).toContain("concert");
    expect(missionExercise("pl", "constructor")).toBeUndefined();
    expect(missionExercise("pl", "private data")).toBeUndefined();
  });

  it("keeps a partial answer on disconnect instead of requesting a second answer", async () => {
    let first = true;
    const stream = new ReadableStream({
      pull(controller) {
        if (first) controller.enqueue(new TextEncoder().encode("Przykład"));
        else controller.error(new Error("disconnected"));
        first = false;
      },
    });
    const fetchMock = vi.fn().mockResolvedValue(new Response(stream, { headers: { "Content-Type": "text/plain" } }));
    vi.stubGlobal("fetch", fetchMock);
    const receiver = vi.fn();
    const status = await readCoachReply("Test", "pl", [], new AbortController().signal, receiver);
    expect(status).toBe("interrupted");
    expect(receiver.mock.calls).toEqual([["Przykład"]]);
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it.each([new Response("  "), Response.json({ error: "API down" }), new Response("html", { status: 503 })])(
    "doesn't present empty, JSON or error responses as AI",
    async (response) => {
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));
      const receiver = vi.fn();
      expect(await readCoachReply("Test", "pl", [], new AbortController().signal, receiver)).toBe("offline");
      expect(receiver).not.toHaveBeenCalled();
    },
  );
});
