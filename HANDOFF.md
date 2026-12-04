# Build handoff: AI education content engine

This document is written for the AI agent that will build the system in a new repository. It is self-contained. `PLAN.md` holds the reasoning and sources.

## Mission

Build a content engine that produces short and long-form AI education videos fronted by an original character, records structured results for every video, and uses those results to decide what to make next. The owner approves every publish. The goal is profit per video, measured, and views are only a leading signal.

The owner is one person with limited time. Optimise for the fastest path to a published, measured video. Do not build ahead of the current phase.

## Decisions already made

Treat these as settled. Raise a concern in your report if one looks wrong, and keep building to them.

| Decision | Choice |
| --- | --- |
| Niche | AI education: concepts and tools explained for a general Gen Z and young-professional audience |
| Presenter | One original character, designed in this project. Consistent look and voice |
| Visual approach | Diagrams and animation rendered in code. Generated video only for the first three seconds of a video, and only after a format has passed its first test |
| First experiment | Nine videos by hand: three concepts, each made as a plain explainer, a song and a character skit, 60 seconds each |
| Long-form | A weekly episode assembled from that week's shorts plus connecting narration, after the first experiment |
| Learning | A results database and a written playbook that agents read before working. No model training |
| Portfolio | Up to 30 format bets a month across a few distinct brands. Start with one brand. Bets are formats, never extra accounts |
| Publishing | Human approval for every video. Posting through official platform APIs or an approved third-party poster only |
| Budget | About $1,000 across the first 90 days, with a hard daily generation cap of $10 |

## Hard rules

These are constraints on what you build, and they are not configurable by the pipeline itself.

1. **No real people.** No likenesses, voices or names of real individuals in generated media. Enforce with a block list checked at script time and again at review.
2. **No reuse of other creators' footage or audio.** Reference videos are analysed for structure only. Store links and derived format cards, never the source files in published output.
3. **No browser automation for logging in, posting or engagement.** Playwright may be used to test this project's own pages and tools.
4. **Nothing publishes without a recorded human approval.** The publish function must refuse a video whose approval row is missing.
5. **Every published video carries the platform's AI-generated label** where the platform offers one.
6. **Budgets are enforced in code.** Daily generation spend, per-bet spend and per-agent token limits each stop work when reached.
7. **Facts are checked.** Every script has its factual claims listed and verified against a cited source before rendering. Songs included.
8. **No secrets in the repository.** Keys come from environment variables. Commit an example file with names only.
9. **Every video is logged before it is posted**, with its tags, costs and experiment link. A video that is not in the database does not go out.
10. **No additional accounts** are created or proposed by the system. A new brand is the owner's decision.

## Stack

One choice per job. Do not add a second tool for a job without a measured reason.

| Job | Choice | Notes |
| --- | --- | --- |
| Language | TypeScript on Node | One language across rendering, pipeline and tools |
| Rendering | Remotion | Compositions in React. Confirm the licence terms fit a one-person business before building on it |
| Extra animation | Inline SVG and CSS inside Remotion | Add Manim only if a concept needs mathematical animation |
| Database | SQLite through a typed query layer | One file. Move to Postgres only when two processes need to write at once |
| Voice | One open voice model run locally, behind an interface | Chatterbox or Kokoro. Keep a paid voice as a config option |
| Music for songs | One music generation service, behind an interface | Commercial-use terms must be confirmed first. See the research list |
| Captions | Whisper, local | Word-level timing for on-screen captions |
| Images | One image model behind an interface | For character poses and backgrounds |
| Hook video | One video API behind an interface | Used from phase 4 only |
| Language models | Anthropic API | Haiku 5.5 for drafts, tagging and checks; Sonnet 5.5 for final scripts; Opus 5.5 for the weekly portfolio memo. Model ids live in config |
| Scouting | Apify through its MCP server | From phase 3 only |
| Scheduling | Cron or scheduled agent runs | From phase 3 only |
| Approval queue | A local web page reading the database | Approve, reject with reason, edit caption |
| Posting | Manual upload through phase 3. An approved poster or official APIs from phase 4 | API applications are slow; the owner files them in week one |

Every external service sits behind a small interface with one implementation, so a model or vendor can be swapped by changing config.

**Optional tool: Blender.** Blender is free, open source and fully scriptable in Python, and it renders without a screen, so an agent can drive it from the command line. Consider it for two jobs:

- **A 3D character.** A rigged model gives a perfectly consistent character in any pose or scene at no cost per video, which generated images cannot guarantee.
- **3D explanations.** Concepts with spatial structure, such as how a neural network layers or how data moves through a system, can be animated as real 3D scenes and composited into Remotion.

Keep it behind the same provider interface as other renderers, outputting image sequences or clips that Remotion assembles. Do not adopt it before the nine-video test unless the owner chooses a 3D character in phase 0: rigging and render time are the largest build cost in this plan. If it is adopted, start from a purchased or openly licensed rig and a small library of reusable scenes. Community MCP servers that let Claude control Blender are believed to exist (unverified); evaluate one before writing custom scripts.

## Repository layout

```
/README.md              how to run each command
/HANDOFF.md             this document, copied in
/PLAN.md                the plan, reasoning and sources
/config/                models, budgets, brand settings, tag vocabulary
/brand/                 character sheet, voice settings, colours, caption style
/content/concepts/      one file per concept: claims, sources, script variants
/src/render/            Remotion compositions and shared components
/src/pipeline/          script, voice, captions, render, review steps
/src/providers/         one file per external service interface
/src/data/              schema, migrations, queries
/src/agents/            scout, bet, reviewer, portfolio prompts and runners
/src/queue/             approval page
/src/cli/               one command per pipeline step
/playbook/              current rules, exported from the database as markdown
/research/              memos from research sessions
/out/                   rendered videos, ignored by git
/tests/
```

## Configuration

- `config/budgets`: daily generation cap, per-bet cap, per-agent token cap, monthly ceiling.
- `config/models`: model id per job.
- `config/tags`: the fixed vocabulary. Adding a tag is a reviewed change with a back-fill.
- `config/blocklist`: names, brands and characters that may not appear.
- `config/brand`: one entry per brand. Start with one.

Commands the owner should be able to run from day one: create a concept, draft scripts, render a video, open the queue, record a result, print the weekly report.

## Data schema

Build this in phase 1, before any automation. Every later phase reads and writes these tables.

| Table | Purpose | Columns |
| --- | --- | --- |
| `brands` | One per account family | id, name, character, platforms, status |
| `concepts` | A topic to teach | id, title, claims with sources, difficulty, status |
| `formats` | A versioned format card | id, version, name, hook pattern, structure, length band, tier, source links, status (seed, follow-on, scale, closed) |
| `experiments` | A test, written before posting | id, hypothesis, variable, arms, pass rule, start date, result, conclusion |
| `videos` | One rendered video | id, brand, concept, format version, experiment and arm, script, tags, model and prompt versions, file path, duration, created at |
| `approvals` | The human decision | video id, decision, reason, edited caption, decided at |
| `posts` | One upload of a video to one platform | id, video id, platform, url, posted at, AI label set |
| `snapshots` | A metrics reading | post id, age band (1h, 24h, 72h, 7d, 30d), views, three-second hold, completion, shares, saves, follows, link clicks, taken at |
| `money` | A cost or revenue event | id, kind, amount, video or format id, source, date |
| `decisions` | A promote, close or reallocate call | id, subject, action, made by, evidence, date |
| `playbook_rules` | What the system currently believes | id, rule, tag, supporting count, contradicting count, confidence, last tested, expires |
| `runs` | One agent or pipeline run | id, agent, input, output reference, tokens, cost, status, started, ended |

Requirements:

- Tags are stored as rows against the fixed vocabulary, so any tag can be grouped and compared.
- Snapshots are append-only. Never overwrite a reading.
- Provide one view, `video_performance`, with each video's latest metrics, its cost, its revenue and its score against the brand's median on a log scale.
- Provide one view, `tag_lift`, with the median score per tag and the sample size.
- A rule cannot be inserted into `playbook_rules` with fewer than ten supporting videos per arm; below that it is stored with confidence set to lead.
- Manual entry must work. Through phase 3 the owner types metrics into a form or imports a CSV.

### How the learning loop uses the schema

1. **Nightly:** pull or accept fresh metrics for every video still inside its 30-day window and append snapshots.
2. **Weekly:** for each tag, compare videos that have it against the brand's median. Report the lift with its sample size.
3. **Weekly:** the portfolio agent proposes playbook changes, each citing the videos behind it. The owner approves or rejects them in the memo.
4. **Before every script:** the writing agent loads the current playbook and its format's history.
5. **Monthly:** rules past their expiry are re-tested or dropped.

Rules that keep the data usable: fixed tag vocabulary; hypothesis and pass rule written before posting; failures kept; comparison against the brand's median on a log scale; no rule on fewer than ten videos per arm; rules ranked by their effect on profit per video.

## Build phases

Build in this order. Each phase ends at a gate the owner decides. Do not start a phase before its gate is passed, and stop to report at each one.

| Phase | Build | Done when | Gate to continue |
| --- | --- | --- | --- |
| 0. Character and kit | Character sheet, voice, colour and caption style. Three Remotion compositions: explainer, song with lyric captions, skit. A reusable diagram component set | One command renders a 60-second vertical video from a script file in each of the three treatments | Owner approves the character and one sample of each treatment |
| 1. Data layer | Schema, migrations, the two views, a form or CSV import for metrics, the weekly report command | A hand-made video can be logged with tags, cost and experiment, and appears in the report | Report output is correct for three test rows |
| 2. Nine-video test | Script drafting and fact-check step, voice, captions, render, a minimal approval page. Experiment row written first | Nine videos rendered, approved, posted by the owner by hand, and logged with 72-hour metrics | The owner's pass rule, written before posting. Default: two of nine at twice the account median, and average completion above 40% |
| 3. Repeatable weekly run | One command produces a week of drafts for the winning treatment. Long-form assembly from the week's shorts. Scout agent producing format cards. Playbook export | Two consecutive weeks run with under 20 minutes of owner time a day | Cost per approved video under $1. One playbook lead recorded |
| 4. Automation | Scheduled runs, metrics pulled through platform APIs, posting through an approved route, generated three-second hooks, budget enforcement, alerts | A week runs end to end with the owner only approving | No budget breach, no unlogged video, no post without approval in a week of running |
| 5. Portfolio | Bet agents, reviewer agent, portfolio agent, seed, follow-on and scale stages, the weekly memo | A month of 30 seed bets runs inside its budget and produces a memo with promote and close calls | Owner decision, on evidence of revenue per video above cost for at least one format |
| 6. Cash plays | Client sample generator for ad creative, a brief-to-ad workflow, per-client brand configs | Three sample ads for a real business produced from one brief | Owner decision |

Phases 0 to 2 are the whole first milestone. If the nine-video test fails its gate, the right next step is a new treatment or niche through the same kit, not phase 3.

Pass rules for the portfolio stages, used from phase 5:

- Seed to follow-on: top 20% by score after three videos. The bottom half close.
- Follow-on to scale: two or more videos at twice the brand median, and follows per thousand views above median.
- Scale holds its place only while revenue per video exceeds cost over a trailing 30 days.

## Agent specifications

Each agent is a prompt, a model, a tool list and a budget. Keep them as plain files under `/src/agents`. Every run writes a row to `runs`.

| Agent | Runs | Model | Reads | Writes | Must not |
| --- | --- | --- | --- | --- | --- |
| Scriptwriter | Per video | Haiku 5.5 draft, Sonnet 5.5 final | Concept, format card, playbook, brand | Script, claims list, tags | Introduce a claim without a source |
| Fact checker | Per script | Sonnet 5.5 | Script, sources | Pass or fail per claim | Pass a claim it could not verify |
| Reviewer | Per render | Haiku 5.5 with vision | Rendered frames, script, block list, rubric | Score, defects, recommend approve or reject | Approve. Only the owner approves |
| Scout | Daily, from phase 3 | Haiku 5.5 | Scraped metadata and transcripts | Format cards with outlier evidence | Download or store source videos for reuse |
| Bet agent | Per live format, from phase 5 | Haiku 5.5 | Its format history, playbook, budget | Script requests, experiment rows | Exceed its budget or change another bet |
| Portfolio | Weekly, from phase 5 | Opus 5.5 | The two views, money, decisions | Proposed promotions, closures, rule changes, a one-page memo | Apply changes without the owner's approval of the memo |

Model ids: `claude-haiku-5-5`, `claude-sonnet-5-5`, `claude-opus-5-5`. Confirm current ids and prices before use.

Prompt guidance for all agents: state the goal and the constraints, give the playbook and relevant history as context, and ask for structured output that maps onto the tables. Keep shared instructions identical across runs so they can be cached, and use batch processing for anything that is not time-sensitive.

Reviewer rubric, minimum: character on model, captions readable and in sync, no visual artefacts in the first three seconds, hook stated inside three seconds, every on-screen fact matches the checked script, nothing from the block list, audio levels consistent.

## What the owner provides

Ask for these when the phase needs them. Do not block earlier work on later items.

- [ ] Phase 0: the character's name, personality in three sentences, and two or three visual references the owner has rights to use
- [ ] Phase 0: the first three AI concepts to teach
- [ ] Phase 0: an Anthropic API key and a choice of voice
- [ ] Phase 2: one account on each of YouTube, TikTok and Instagram, created by the owner
- [ ] Phase 2: the pass rule for the nine-video test, in writing
- [ ] Phase 2: a music generation account on a plan that permits commercial use
- [ ] Phase 3: an Apify account
- [ ] Phase 4: approved developer apps or a poster subscription, and a video API key

## Verify before relying on it

The plan was researched in a session that could open very few sites directly. Confirm each item at its source and record the answer in the repository README.

| Item | Why it matters | Affects |
| --- | --- | --- |
| Remotion licence terms for a one-person business | Free tier limits | Phase 0 |
| Commercial-use and ownership terms of the chosen music service, and whether its output triggers copyright claims on YouTube | Songs are a core treatment | Phase 2 |
| Whether TikTok's rewards program accepts AI-generated or AI-assisted video | Decides whether one-minute TikToks are worth making | Phase 3 |
| Current YouTube inauthentic content guidance | Shapes how varied each upload must be | All phases |
| Posting API rules: TikTok audit, Instagram limits, YouTube private-upload rule for unverified projects | Decides the posting route | Phase 4 |
| Per-second prices of the chosen video API | Hook cost | Phase 4 |
| Instagram Trial Reels eligibility for the account | Cold-audience testing | Phase 3 |
| Existence and quality of Blender MCP servers | Only if a 3D character is chosen | Phase 0 |

## Research for a separate session

These questions would improve the plan and do not block the build. Each is scoped so a research session can answer it alone and return a short memo with sources opened directly.

| Question | Deliverable | Use |
| --- | --- | --- |
| Which AI education channels and accounts are growing now, long and short? | 20 channels with format, upload rhythm, estimated views per video, how they earn, and the three most-copied formats | Seeds the format list and positions the character |
| Do educational songs hold attention better than explainers? | Evidence from learning research and from creators who publish retention data; examples of song-led education channels and how they earn | Informs the nine-video test and the long-form decision |
| What do the best visual explainers do in the first ten seconds? | A teardown of 15 high-retention explainers: hook, first visual, pacing, caption style | Becomes the first format cards |
| Which AI tools run affiliate or partner programs, and on what terms? | A table of programs, commission, cookie length, approval rules, payout terms | Sets the first revenue path |
| What do sponsors pay AI and tech education creators at small audience sizes? | Rate ranges by follower band, with sources, and how creators find the first sponsor | Sets income expectations for phase 3 onward |
| What are the current rules on AI music for commercial video? | Service-by-service terms, known copyright-claim behaviour, and safe alternatives | Clears or blocks the song treatment |
| Which open models are good enough for voice, image and background video today? | A tested shortlist with hardware needs, licence and a quality note from real samples | Lowers cost per video |
| How do the platforms currently treat AI-labelled educational content? | Primary policy text from each platform, with dates, and any published enforcement examples | Replaces the search summaries in `PLAN.md` |
| Who would buy AI ad creative or an app growth service first? | 30 named small businesses or indie apps that fit, with a reason each, and three outreach message drafts | Starts the cash play in phase 6 |
| What does a paid product for this audience look like? | Five product ideas with price points, comparable products and their public sales signals | A revenue path that does not depend on platforms |
| Is a 3D character in Blender worth it for this format? | A comparison of a 2D code-rendered character against a rigged 3D one on build time, render time per minute of video, hardware needed and licence terms of candidate rigs, plus an assessment of available Blender MCP servers | Decides the character pipeline |

A research session should open primary sources, date every figure, mark anything it could not confirm, and write its findings into the `/research` folder in the repository.

## First session: definition of done

1. Repository created with the layout above, a README, and this document and `PLAN.md` copied in.
2. Items in the verify table for phases 0 and 2 checked and recorded.
3. Phase 0 complete: character sheet drafted for approval, three compositions rendering from script files, one sample of each treatment in `/out`.
4. Phase 1 complete: schema, views, manual entry and weekly report working, with tests.
5. A short report to the owner: what was built, what was verified, costs so far, open questions, and what is needed for phase 2.

Stop there and wait for the owner's approval of the character and samples.
