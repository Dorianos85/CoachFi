# Coach FI API setup

Each service below has its own configuration. Local exercises are available without model keys.

## 1. Prepare env

Copy `.env.example` to `.env.local` and paste real values:

```bash
copy .env.example .env.local
```

Never share `.env.local` and never paste API keys into chat.

## 2. Cerebras for Mila

Set these variables on the server in development and in the Vercel project for Preview and Production.

```bash
CEREBRAS_API_KEY=
CHAT_MAX_COMPLETION_TOKENS=2048
```

`/api/chat` streams GPT-OSS 120B responses after AI Coach consent. The optional token limit includes reasoning and defaults to 2048, with a ceiling of 4096.

## 3. Groq fallback

```bash
GROQ_API_KEY=
```

Configure both keys for redundancy. Groq handles eligible failures before the first answer text, or runs directly if the Cerebras key is absent. Without both keys, live chat returns a configuration error. Redeploy after changing variables. See [Mila chat](AI_CHAT.md) for timeouts, safeguards and a controlled Preview test.

## 4. ElevenLabs voice

Required:

```bash
ELEVENLABS_API_KEY=
ELEVENLABS_MODEL_ID=eleven_multilingual_v2
ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM
```

Optional locale-specific voices for the simplified multilingual demo:

```bash
ELEVENLABS_PL_VOICE_ID=
ELEVENLABS_EN_VOICE_ID=
ELEVENLABS_ES_VOICE_ID=
ELEVENLABS_FR_VOICE_ID=
ELEVENLABS_ZH_VOICE_ID=
ELEVENLABS_JA_VOICE_ID=
ELEVENLABS_HI_VOICE_ID=
ELEVENLABS_PT_BR_VOICE_ID=
ELEVENLABS_TR_VOICE_ID=
```

`/api/tts` keeps API keys server-side, accepts only short text snippets up to
500 characters, and falls back to browser `speechSynthesis` when ElevenLabs is
not configured or the API fails. The multilingual demo supports Polish, English,
Spanish, French, Simplified Chinese, Japanese, Hindi, Brazilian Portuguese and
Turkish, with no autoplay.

## 5. Supabase leaderboard

1. Create a Supabase project.
2. Run `supabase/leaderboard.sql` in Supabase SQL Editor.
3. Add:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_LEADERBOARD_TABLE=leaderboard
```

Use `SUPABASE_SERVICE_ROLE_KEY` only on the server. It must never be exposed in client code.

## 6. Solana Devnet NFT minting

Required:

```bash
SOLANA_RPC_URL=https://api.devnet.solana.com
SOLANA_MINT_KEYPAIR=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Generate and fund a Devnet mint authority:

```bash
solana-keygen new --outfile mint-keypair.json
solana airdrop 2 $(solana-keygen pubkey mint-keypair.json) --url devnet
```

Paste the JSON byte array from `mint-keypair.json` into `SOLANA_MINT_KEYPAIR`.
Coach FI now serves NFT metadata at `/nft-metadata/[certificateName]`.

## 7. Verify

```bash
npm run api:check
npm run check
npm run dev
```

Then open:

```text
http://localhost:3000/api/status
http://localhost:3000/coach
http://localhost:3000/accessibility
http://localhost:3000/rewards
```
