# Mila text chat

The browser sends consented chat requests to `POST /api/chat`. The server uses native `fetch` with OpenAI-compatible Chat Completions endpoints. ElevenLabs handles voice separately.

## Provider configuration

| Order | Server variable | Model ID | Endpoint |
| --- | --- | --- | --- |
| Primary | `CEREBRAS_API_KEY` | `gpt-oss-120b` | `https://api.cerebras.ai/v1/chat/completions` |
| Fallback | `GROQ_API_KEY` | `openai/gpt-oss-120b` | `https://api.groq.com/openai/v1/chat/completions` |

Set both keys in the Vercel project `coach-fi` for **Preview** and **Production**, then redeploy each environment. Check branch overrides for the Preview you plan to use. For local development use an untracked `.env.local` or the Vercel **Development** environment when using `vercel dev`. Never use a `NEXT_PUBLIC_` prefix or put keys in test fixtures, screenshots, logs or commits.

One configured key is enough to attempt a live request. Without the primary key, the route calls Groq directly. With neither key, live chat returns HTTP 503 with a localized configuration error and `fallback: true`. The emergency switch `COACHFI_AI_DISABLED=1` bypasses paid calls and returns a predefined response labeled `fallback` / `predefined`.

The optional server variable `CHAT_MAX_COMPLETION_TOKENS` defaults to 2048 and is clamped to 256–4096 per attempt. It covers both reasoning and visible text. Both requests use streaming and low reasoning effort. The server asks [Cerebras](https://inference-docs.cerebras.ai/capabilities/reasoning) for `reasoning_format: "hidden"` and [Groq](https://console.groq.com/docs/reasoning) for `include_reasoning: false`. Only answer text from `delta.content` reaches the browser.

## Request and response

Send same-origin JSON with `X-CoachFI-Consent: ai-coach`. The route accepts `{ message, history?, locale? }` or the legacy `{ messages, locale? }` with a final user message. The server adds Mila's system prompt and language instructions. The client cannot choose a model, endpoint or system prompt.

- The body limit is 48,000 bytes. The current question is limited to 800 characters.
- History may contain up to 200 input items. Malformed items or roles other than `user` and `assistant` reject the request. The server takes at most six recent messages and keeps complete alternating pairs. Each user message is limited to 800 characters and each assistant message to 1600, with 4000 characters total for history.
- Shared defaults are 6 requests per minute and 60 per day per IP, plus 3000 per day globally. See `LIMIT_CHAT_PER_MIN_IP`, `LIMIT_CHAT_PER_DAY_IP` and `LIMIT_CHAT_PER_DAY_GLOBAL` in [.env.example](../.env.example). One request consumes one unit even when both providers are tried.
- Invalid input, missing consent, blocked origins and application rate limits stop before any provider request. A local HTTP 429 never initiates failover.

A live answer is a UTF-8 `text/plain` stream with `X-CoachFI-Provider` and `X-CoachFI-Model` headers. The server consumes the upstream SSE frames. Unavailability before any answer text returns a safe HTTP 503 JSON error. The coach page displays localized configuration and availability errors for these 503s. With consent off, it offers local practice.

## Failure handling and privacy

The server tries each configured provider at most once. Before the first nonblank answer text, Cerebras can fail over to Groq on upstream 429, 5xx, quota exhaustion (including HTTP 402 and recognized quota codes), 408, timeouts, network errors or premature stream closure. Invalid requests, authentication failures, cancellation, protocol errors and output limits do not trigger another attempt.

The Node.js route sets `maxDuration = 60` seconds for Vercel. Each provider has up to 15 seconds to deliver the first answer text. The attempts and the whole response share a 45-second upstream deadline. The browser also aborts after 55 seconds. After the first text is committed, failure interrupts the stream. The client marks incomplete replies and excludes them from future history.

Both providers may receive the same limited conversation during failover. Provider attempt logs contain only `event`, `provider`, `model`, `latency_ms`, `error_category` and `fallback`. The fallback flag indicates an actual Groq attempt, including when the Cerebras key is missing. Do not log prompts, financial details, upstream error bodies, keys or authorization headers. Confirm retention terms for the actual provider accounts separately.

## Verification

1. Run `npm run typecheck`, `npm test` (Vitest) and `npm run build`. There is no lint script. Keep simulated 429, 5xx and timeout failures in local tests.
2. The chat portion of `npm run api:check` checks key presence locally. Other service checks can make network calls. Public `GET /api/status` exposes only `services.chat.configured` for chat. Neither check establishes model availability, credit or a working fallback.
3. In Preview, enable AI Coach consent on `/coach` and ask a synthetic educational question. Verify a successful plain-text stream, a single complete visible answer and headers `cerebras` / `gpt-oss-120b`. Send a follow-up to check conversation continuity.
4. On an isolated Preview branch with only Groq configured, repeat the same flow and verify `groq` / `openai/gpt-oss-120b`. This checks the Groq path. Simulate a failing primary locally to verify automatic recovery. Do not change production credentials or consume production quotas to provoke failures.
5. After release, repeat the synthetic question on Production and check metadata-only logs. Record live results independently from mocked tests.

Provider references include the [Cerebras chat endpoint](https://inference-docs.cerebras.ai/api-reference/chat-completions), [Groq model page](https://console.groq.com/docs/model/openai/gpt-oss-120b) and [Groq OpenAI compatibility guide](https://console.groq.com/docs/openai).
