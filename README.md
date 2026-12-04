# Content engine

Short AI-education videos fronted by an original character, rendered in code, with every video logged so the system learns which formats make money. `HANDOFF.md` is the build spec; `PLAN.md` is the reasoning behind it.

**Status:** phases 0 (character and kit) and 1 (data layer) built. Waiting on owner review of the character and the three samples before phase 2.

## Install

Needs Node 20+ (tested on Node 22), ffmpeg, and about 1 GB of disk.

```bash
npm install
cp .env.example .env    # fill in when phase 2 needs it; nothing is required yet
```

On a server where Remotion can't download its own headless Chrome, point it at an installed one:

```bash
export REMOTION_BROWSER=/usr/bin/google-chrome
```

The first voiced render downloads the Kokoro voice model (about 90 MB) from Hugging Face.

## Set up on the VPS (Ubuntu/Debian)

```bash
# 1. Tools: Node 22, ffmpeg, git, and Chrome's system libraries
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs ffmpeg git
sudo apt-get install -y libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 \
  libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libasound2t64 libpango-1.0-0 libcairo2

# 2. Code (GitHub will ask you to sign in; use a personal access token, never paste it anywhere else)
git clone https://github.com/stevenylee555-bot/content-engine.git
cd content-engine
npm install

# 3. Check the voice model runs fast enough here, and hear the voices
npm run voice:test            # writes out/voice/am_puck.wav, af_heart.wav, af_bella.wav

# 4. Render the three samples, voiced
npm run render:samples        # writes out/*.mp4 and review stills in out/<id>/frames/
```

On `libasound2t64` errors (older Ubuntu), use `libasound2`. If Remotion can't download its headless Chrome, install Chrome and set `REMOTION_BROWSER`. To copy a video to your computer: `scp you@your-vps:content-engine/out/tokens-explainer.mp4 .`

## Commands

| What | Command |
| --- | --- |
| Render one video from a script | `npm run render -- content/scripts/tokens-explainer.json` |
| ...with review stills every 4 s | `npm run render -- content/scripts/tokens-explainer.json --frames` |
| ...without voice (estimated timing) | `npm run render -- content/scripts/tokens-explainer.json --no-voice` |
| Render all three samples | `npm run render:samples` |
| Test the voice model's speed, write voice samples | `npm run voice:test` |
| Character sheet | `npx remotion still src/render/index.ts CharacterSheet out/character-sheet.png` |
| Preview and scrub compositions in a browser | `npm run studio` |
| Create the database | `npm run data -- init` |
| Write an experiment (before posting) | `npm run data -- experiment --hypothesis "..." --variable treatment --arms explainer,song,skit --pass-rule "..."` |
| Log a rendered video | `npm run data -- log-video --script content/scripts/next-word-song.json --file out/next-word-song.mp4 --experiment 1 --arm song --cost 0.10` |
| Approve or reject it | `npm run data -- approve --video 1` / `--reject --reason "..."` |
| Record that you posted it | `npm run data -- post --video 1 --platform tiktok --url https://...` |
| Type in metrics | `npm run data -- metrics --post 1 --age 72h --views 1200 --hold 0.62 --completion 0.41 --follows 8` |
| Import metrics from a CSV | `npm run data -- import --csv metrics.csv` |
| Record a cost or revenue | `npm run data -- money --kind revenue --amount 4.20 --source affiliate --video 1` |
| Weekly report | `npm run data -- report` (or `--week-ending 2026-12-13 --out playbook/report.md`) |
| Tests | `npm test` |
| Type check | `npm run typecheck` |

Every command prints `npm run data -- help` usage on a mistake.

## How it fits together

**A script file** (`content/scripts/*.json`) is a list of beats: a line to say, who says it, a pose, and optionally a diagram. Each beat cites claim ids from its concept file (`content/concepts/*.json`), where every claim has a source and a verified status.

**`npm run render`** then:

1. Refuses to render if any claim is unverified or unknown (hard rule 7) or if any text hits `config/blocklist.json` (hard rule 1).
2. Replaces token diagrams' text with the real tokenizer split and IDs (o200k_base via `js-tiktoken`), so the picture is never made up.
3. Voices each line through the voice provider (`src/providers/voice.ts`, Kokoro). Line timings come from the audio; word timings are spread across each line by word length. If no voice is available it estimates 2.6 words/s and says so.
4. Renders with Remotion at 1080×1920, 30 fps, to `out/<id>.mp4`.

Song scripts instead give an audio file and lyric lines with start and end times.

**The diagram set** (`src/render/components/diagrams/`): `Tokens` (sentence → token chips → IDs → raw numbers), `NextWord` (prompt plus next-token odds, the pick flies into the prompt), `ContextWindow` (a growing chat with a fixed window; older messages slide out and blur), `BigText` and `Stat`.

**The data layer** (`src/data/`): SQLite in one file (`data/engine.db`), schema in `src/data/migrations/001_init.sql`, typed functions in `queries.ts`, the report in `report.ts`.

- Tags are rows against a fixed vocabulary loaded from `config/tags.json`; an unknown tag is rejected.
- Snapshots are append-only, enforced by database triggers.
- `video_performance`: each video's latest metrics (latest snapshot per post, summed across platforms; hold and completion view-weighted), cost, revenue, profit and **score = log10(1 + views) − brand median of the same**. 0 is a median video, +0.30 is twice the median.
- `tag_lift`: median score and sample size per tag.
- A playbook rule with fewer than ten videos in either arm is forced to confidence `lead` by a trigger, whatever the caller asked for.
- A post can't be recorded for a video without an approval row (rules 4 and 9). The report flags posts without the AI label (rule 5) and posts with no metrics.

## Checked at the source (2026-12-04)

| Item | Finding | Source |
| --- | --- | --- |
| Remotion licence | Free for individuals, for-profit organisations with up to 3 employees, and non-profits, including commercial use "for the purpose of creating videos". A company licence is needed above 3 employees. A one-person business fits the free licence. | [LICENSE.md](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md), [licence FAQ](https://www.remotion.dev/docs/license/faq) |
| Model ids | `claude-haiku-5-5`, `claude-sonnet-5-5`, `claude-opus-5-5` are current. Prices: Sonnet 5.5 $2 in / $10 out per million tokens, Opus 5.5 $4 / $20, Haiku 5.5 from $0.10 / $0.50. Batch is 50% off. Newer and larger: Fable 5.2 ($8 / $40), not needed here. | [Models overview](https://platform.claude.com/docs/en/about-claude/models/overview) |
| Voice model | Kokoro-82M via `kokoro-js` (Apache-2.0), runs in Node on CPU. **Could not test it in the build workspace**: that network blocks huggingface.co, so the model can't download there. To be tested on the owner's VPS. | [kokoro-js](https://www.npmjs.com/package/kokoro-js) |
| Kokoro voices | `am_puck` (C+) for Glitch, `af_heart` (A) for Dot. Grades are the model authors' own. | same |
| Fonts | Inter and JetBrains Mono, both SIL Open Font License, bundled in `public/fonts`. | Debian `fonts-inter`, `fonts-jetbrains-mono` |
| Phase 2 items (music rights, platform AI policies) | Left to the separate research session; memos go in `/research`. | |

## Departures from the handoff

- **Scripts live in `content/scripts/`**, one file per video, with claims in `content/concepts/<concept>.json`. The handoff put script variants inside the concept file; separate files make "render from a script file" one argument.
- **Captions are timed by line, not by Whisper yet.** Each line's start and end come from the voice audio; words are spread inside the line. Whisper (word-level) belongs to phase 2's captions step, and its model also downloads from Hugging Face.
- **`playbook_rules` has two extra columns**, `arm_a_count` and `arm_b_count`, so the ten-videos-per-arm rule can be enforced by the database.
- **The score is based on views.** The handoff names the median and log scale but not the metric. Views are the leading signal; profit per video is in the same view for the money decisions.

## Costs so far

$0 in API and service spend: no paid API was called. Only free, local tools.

## Keys needed

None for phases 0 and 1. Phase 2 needs `ANTHROPIC_API_KEY` (script drafting and fact checks). See `.env.example`.
