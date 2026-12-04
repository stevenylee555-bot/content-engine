# AI Social Video Engine: Economics and Build Plan

Dec 3, 2026 · plan export

## Bottom line

This is buildable in Claude Code for roughly $150 to $400 a month, but ad revenue from short-form views will not pay for it on its own. The money is in what the views are attached to: TikTok's long-video rewards, YouTube long-form, affiliate links, and selling the video capability to brands.

- **Build it:** yes. Claude Code can run research, scripting, generation, QA and scheduling end to end. Posting needs approved platform apps or a third-party poster.
- **Fully unattended:** technically yes, commercially no. YouTube, Instagram and TikTok all moved in 2026 against templated, mass-produced and reposted content. A 10 to 15 minute daily approval pass is the cheapest insurance you can buy.
- **Repo vs. REA:** they are not alternatives. Open-Generative-AI is a generation front end over a paid API; REA's video offshoot is an analysis tool. Use both, or skip the repo's UI and call a video API directly.
- **The celebrity-swap lane:** it gets views and it is the worst lane to build a business on. Likeness detection, state publicity law and demonetization all point at it. The same mechanic with an original animal character keeps the virality and drops most of the risk.
- **Token costs:** a rounding error. Claude tokens run about $0.02 to $0.80 per video; video generation runs $1.50 to $7. Cost scales with seconds of video and with rejected takes.
- **Realistic outcome:** most accounts earn under $100 a month. Plan for a 90-day test of three accounts with a hard kill rule, capped near $1,000 total. Run it as a portfolio of 30 cheap format bets a month, with spend moving weekly to the winners.

Most figures below come from third-party trackers and search summaries, because this session could only open GitHub directly. Treat every rate as an estimate to confirm on the vendor or platform page before you budget.

## The repo vs. REA

Use REA's video skill to learn why a viral clip works, and a video API to make your own version. The Open-Generative-AI repo is optional.

|  | [Open-Generative-AI](https://github.com/Anil-matcha/Open-Generative-AI) | [REA](https://github.com/morluto/rea) and [rea-video](https://skillsllm.com/skill/rea-video) |
| --- | --- | --- |
| What it is | MIT-licensed studio UI (Next.js, Electron) for image, video, lip sync and body swap | Agent skills that work backwards from a finished thing; rea-video splits a video into shots and recovers the prompts |
| Role in the pipeline | Generation | Analysis of reference videos |
| What it costs | Free code; cloud generations are paid calls to Muapi.ai. Local models (Wan 2.x via Wan2GP) are free if you own a GPU | Free; you pay Claude tokens to run it |
| Automation hooks | Muapi submit-and-poll REST API, workflows callable by API, an MCP and CLI studio, Wan2GP via MCP | Runs inside Claude Code as a skill |
| Catch | The repo is a front end. An automated pipeline does not need a UI | It tells you how a video was made; it makes nothing |

Three practical points:

1. **Do not reverse engineer the repo.** It is MIT-licensed; cloning it is free. REA is for things you cannot read the source of.
2. **The repo's value is the model menu, not the code.** Its Body Swap studio and Kling-style motion control are the features behind the character-swap reels you have seen. You can reach the same models through Muapi, fal.ai or the vendors directly.
3. **Local generation is the only route to near-zero marginal cost.** Wan2GP on your own NVIDIA card trades dollars for time and quality. It suits high-volume B-roll, not hero shots.

The repo markets itself as uncensored with no content filters. That is a claim about the UI, and it does not change what the platforms or the law allow you to publish.

## Unit economics

A published 15-second short costs about $1.50 to $7, and almost all of that is video generation multiplied by the takes you throw away.

| Cost line, per published 15-second video | Budget route | Quality route | Basis |
| --- | --- | --- | --- |
| Video generation, per take | $0.45 to $0.75 | $1.50 to $3.40 | $0.03 to $0.05 per second (Veo 3.1 Lite, Wan 2.5) vs. $0.10 to $0.22 per second (Kling 3.0, Seedance 2.0 Pro, Veo 3.1) |
| Takes per keeper | 3 | 2 | My assumption; measure yours in week one |
| Generation subtotal | $1.35 to $2.25 | $3.00 to $6.80 |  |
| Keyframe and character images | $0.10 to $0.20 | $0.10 to $0.20 | A few images at cents each (approximate) |
| Claude tokens | $0.02 | $0.40 to $0.80 | About 150k input and 10k output tokens per video: Haiku 5.5 at $0.10/$0.50 per million vs. Sonnet 5.5 at $2/$10 or Opus 5.5 at $4/$20 |
| Scraping references | under $0.01 | under $0.01 | Apify actors at roughly $0.20 to $2.30 per 1,000 results |
| **Total** | **about $1.50 to $2.50** | **about $3.50 to $7.80** |  |

How costs scale:

- **Seconds, not tokens.** A 65-second video that qualifies for TikTok rewards costs four times a 15-second one: about $6 to $10 on the budget route, $20 to $30 on the quality route.
- **Rejects are the hidden multiplier.** Moving from three takes per keeper to two cuts cost by a third. A cheap Claude vision check on the first frame before paying for full video is the best lever.
- **Tokens stay small.** At 90 videos a month, Claude costs $2 on Haiku or about $70 on Opus. Batch processing halves that. If you run the pipeline inside a Claude subscription, the marginal token cost is zero up to your plan limit.
- **Prices fall and models vanish.** Trackers report Kling 3.0 halving on fal.ai in early 2026, Sora 2's API shutting on September 24, 2026, and Seedance 1.5 Pro being retired in November. Keep the model behind one config line.

Fixed costs for a three-account test: about $150 to $400 a month covering generation for 90 videos, a posting tool, Apify credit and Claude.

## Revenue

A million Shorts views pays $30 to $100; the same million views pays 10 to 40 times more on TikTok's long-video program or YouTube long-form, and nothing at all on Instagram.

| Revenue source | Per 1M views | Entry bar | Fit for AI video |
| --- | --- | --- | --- |
| Instagram Reels ads | $0 | None | Reach only. The per-view bonus was retired; income is brand deals |
| YouTube Shorts ads | $30 to $100 | 1,000 subscribers plus the Shorts view threshold | Allowed and labelled, but templated output is demonetized |
| TikTok Creator Rewards | $400 to $1,000 per 1M qualified views | 10,000 followers, 100,000 views in 30 days, videos over one minute | Disputed. Some sources say fully AI-generated video is excluded; confirm on TikTok's page first |
| Clipping campaigns (Whop, Content Rewards) | $1,000 to $2,500 | Per-campaign approval, payout caps | Brands pay for their own footage clipped, so AI originals rarely qualify |
| YouTube long-form ads | $2,000 to $4,000 | 1,000 subscribers and 4,000 watch hours | Best ad rate. Compilations of your own shorts get you there |
| Affiliate and own products | Depends on the offer | TikTok Shop affiliate at 1,000 to 5,000 followers (sources conflict) | Works when the niche has a product. Reported commissions of 8% to 12% |

What this means per video on ads alone:

- **Shorts:** a $2 video needs 20,000 to 67,000 views to break even; a $5 video needs 50,000 to 167,000. Most uploads from a new account will not reach that.
- **TikTok, if you qualify:** an $8 budget 65-second video breaks even at 8,000 to 20,000 qualified views.
- **Views follow a power law.** A handful of videos carry an account. The pipeline's job is to buy many cheap attempts and then spend on the formats that hit.

Ranking by revenue as you scale:

1. **Sell the capability.** Brands and small businesses pay per video for AI ad creative and character content. One client covers a month of generation spend, and nothing depends on an algorithm. Your accounts become the portfolio.
2. **Own a character, not a channel.** A recurring animal or mascot character can earn from long-form compilations, merchandise, licensing and sponsorship. The reported $9,000 a month ginger-cat channel is this model. That figure is self-reported.
3. **Affiliate and digital products** in niches where viewers buy something.
4. **Platform ad share**, last. Treat it as a bonus that offsets generation cost.

## The viral-remix playbook

The reels you have seen are made with motion transfer: a viral clip supplies the movement and timing, and a still image supplies the new character. It works for reach. Whether it works as a business depends entirely on who the new character is and whose clip you start from.

How the workflow runs:

1. A scraper pulls clips that are outperforming their account's average in the last 24 to 72 hours.
2. A model generates a character image, such as a cat in the original performer's outfit.
3. The source clip and the image go into a motion-control or body-swap model (Kling Motion Control, Wan-family animate models, the repo's Body Swap studio).
4. The original audio is reattached, and the result is posted while the trend is live.

The Jensen Huang wave in November 2026 is this method at scale. Coverage describes clips placing him in dance routines, a Matrix scene and a remade Coldplay kiss-cam moment. Copyleaks reported an explosion of manipulated images of him and of Alice Huang.

| Variant | Reach | Platform risk | Legal risk | Verdict |
| --- | --- | --- | --- | --- |
| Real public figure swapped in | Highest, briefly | High. YouTube likeness detection now covers celebrities, officials, journalists and, from May 2026, any adult who enrols. Sensitive-topic AI personas are a named demonetization category | High. Every US state recognises a right of publicity; the federal NO FAKES Act cleared Senate committee in June 2026 and then stalled | Avoid as a business line |
| Private or semi-private person swapped in | High during a scandal | High | Highest. Harassment, false light and defamation exposure with no parody shield worth relying on | Do not build |
| Someone else's clip, your animal character | High | Medium. The motion and audio are still the original creator's. Instagram stops recommending accounts that mostly repost, judged over a month | Medium. It is a derivative of a copyrighted video | Short-lived; fine for learning, weak for monetizing |
| Trend format rebuilt from scratch with your own character | Medium to high | Low | Low | Build this |

I will help you build the last row and the analysis behind all of them, but not a pipeline that puts real people's faces into videos. Parody of public figures has real legal protection, yet an automated, monetized feed of it is exactly what the 2026 enforcement targets, and the people in a scandal wave are often not public figures at all.

The version that lasts takes the format and leaves the footage:

- Use rea-video to break the viral clip into shots, beats, hook timing and caption structure.
- Regenerate every shot from text and your own character reference, with no frame of the source in the output.
- Use audio from the platform's licensed sound library, or generate your own.
- Keep one recognisable character per account so each hit builds an asset you own.

Who has made money this way, by their own account: an AI cat channel that reportedly gained 770,000 followers in a month from 20 videos, and the ginger-cat creator above. On the other side, YouTube removed 16 AI channels in January 2026 with a combined 35 million subscribers and an estimated $10 million in annual ad revenue, and a Google system reportedly terminated 130,000 channels in six months.

## Niches and accounts

Start with three distinct brands, each with its own character and its own way to earn, and grow to five or six as formats prove out. Do not clone one template across thirty accounts.

| Niche | Why it travels | How it earns | Cost profile |
| --- | --- | --- | --- |
| Recurring animal character in human situations (the cat with a job, a gym, a bad boss) | No language barrier, proven demand, safe for all three platforms | Long-form compilations, merchandise, sponsorship | Low. Short clips, forgiving visuals |
| Trend-format remakes with a mascot | Rides whatever format is peaking this week | Reach engine that feeds the other accounts and your client portfolio | Medium. Speed matters more than polish |
| Product-adjacent niche you can sell into (pets, home gadgets, fitness, a software tool) | Smaller audience with buying intent | Affiliate links, TikTok Shop, your own digital product | Medium to high. Needs longer videos |

On multiple accounts:

- **Different brands are fine; cloned networks are not.** Platforms now terminate clusters of near-identical channels together. Each account needs its own character, format and posting rhythm.
- **Never use extra accounts to get around a strike or ban.** That converts one lost account into all of them.
- **Volume is no longer the edge.** One to two posts a day per account is enough. Instagram judges originality over a rolling month, and YouTube judges whether a human shaped each upload.
- **Label everything as AI-generated.** All three platforms require it for realistic content, and YouTube says the label alone does not cut reach or monetization.
- **Post natively to each platform.** Cross-posting the same file with another platform's watermark is treated as a repost.

## Architecture

Six scheduled steps in a loop, with one human approval before anything is published.

Pipeline (diagram in the original doc): 1. Scout (Apify, Firecrawl: rising clips) -> 2. Analyze (rea-video: shots, hook, beats) -> 3. Script (Claude: shot list and prompts) -> 4. Generate (video API or local Wan2GP) -> 5. Review (Claude vision, then your OK) -> 6. Publish and log (official APIs via a poster) -> back to 1, with metrics choosing the next formats.

Each published video's results flow back into the scout step, so the next batch leans toward formats that earned.

| Step | Tool | What Claude Code does | Notes |
| --- | --- | --- | --- |
| Scout | Apify MCP (`claude mcp add apify "https://mcp.apify.com" -t http`), Firecrawl for trend pages | Ranks clips by views relative to the account's average | Pull metadata and transcripts. Store links, not other people's video files |
| Analyze | rea-video skill, Claude vision on sampled frames | Writes a format card: hook, shot list, beat timing, caption style | This is the reusable asset |
| Script | Claude | Adapts the format card to your character and niche | Haiku is enough for most of it |
| Generate | Muapi, fal.ai or vendor APIs; Wan2GP for local | Submits jobs, polls, retries, checks a first frame before paying for full video | Keep the model name in config |
| Review | Claude vision plus an approval queue | Scores each take against a rubric and rejects artifacts, then waits for your yes | The queue can be a sheet, a Slack channel or a simple page |
| Publish and log | Postiz (open source) or a paid poster, calling official APIs | Schedules per platform, sets the AI label, writes results to the database daily | See limits below |

Posting limits to design around:

- **TikTok:** an unaudited app can only post privately, for five users a day. Public posting needs TikTok's app audit, reported at days to two weeks.
- **Instagram:** needs a professional account and an approved app; the official limit is 50 API posts per 24 hours.
- **YouTube:** uploads from unverified API projects have been forced private pending an audit, with a default of about 100 uploads a day. Sources disagree on whether the private rule was lifted in November 2026.
- **Do not post through Playwright.** Browser-automating logins and uploads breaks all three platforms' terms and is the fastest way to lose an account. Use Playwright for reading your own analytics pages and for testing your tooling.

Where it runs: a small always-on machine or a Claude Code cloud environment with scheduled tasks. State lives in one database (SQLite or Postgres), so any step can rerun without duplicating work.

## Autonomy

Every step can run without you; the one step that should not is the publish decision.

| Step | Unattended? | Why |
| --- | --- | --- |
| Scouting, analysis, scripting | Yes | Cheap, reversible, improves with data |
| Generation and automated QA | Yes, with a daily spend cap | A retry loop on a bad prompt can burn the month's budget overnight |
| Publish approval | No, for at least the first 90 days | Platforms demonetize on evidence of little creative input between uploads. Your edits and rejections are that input, and they catch likeness, trademark and taste problems a rubric misses |
| Posting and metrics logging | Yes | Through audited APIs |
| Comments, appeals, brand and client conversations | No | These are where trust and revenue are made |

Guardrails to build in from day one:

- A hard daily dollar cap on generation calls, enforced in code.
- A block list checked at script time: real people's names and faces, brand logos, copyrighted characters, minors.
- An alert when any account receives a strike, a reach drop past a set threshold, or a monetization status change. Pause that account's queue automatically.
- A kept record of prompts, source links and approvals per video. It is your evidence in an appeal.

## Experiments and data

A/B testing is the right instinct, and your own structured results will be worth more than any published formula. No open-source repo holds a recipe for the most profitable automation; payouts and enforcement moved several times in 2026 alone, so the recipe has to be measured per niche and per account.

Log one row per video with these fields:

- **What you made:** account, format card, hook type, length, character, model, prompt version, audio source, caption style, post time.
- **What it cost:** generation dollars, takes used, tokens, minutes of your review time.
- **What it did:** views at 1, 24 and 72 hours, average watch percentage, shares, follows gained, and revenue by source.

Rules that keep the tests honest:

1. Change one variable per batch, and run at least 10 videos per arm before reading anything. Single-video comparisons are noise.
2. Judge on profit per video and follows gained, not views. A long video with a tenth of the views can out-earn a short.
3. Treat short versus long as a portfolio question. Shorts buy reach at $0.03 to $0.10 per thousand views; long-form and one-minute-plus TikToks convert that reach into $0.40 to $4 per thousand.
4. Shift budget with a simple bandit rule: 70% to proven formats, 20% to variations of them, 10% to new ideas.
5. Re-test winners monthly. Formats decay in weeks.

Open-source pieces worth borrowing instead of writing:

| Project | Use it for | Limit |
| --- | --- | --- |
| [MoneyPrinterTurbo](https://github.com/harry0703/MoneyPrinterTurbo) (MIT, Python, REST API) | Script, stock footage, subtitles and music from a keyword. A reference for assembly code | Stock-footage shorts are the templated style platforms now demonetize. Reported as having no long-form pacing |
| ShortGPT (MIT) | A framework to fork for short and long assembly | Experimental; expect to maintain it yourself |
| MoneyPrinterV2 | An LLM to media to voice to subtitle pipeline to read | Sources disagree on its licence; one says AGPL v3. Check before reusing code |
| Postiz | Self-hosted scheduling across platforms | You still need each platform's app approval |
| PySceneDetect, auto-editor | Shot detection and trimming inside the analyze step | Building blocks only |

These give you plumbing. The profitable part, which formats and which character, comes out of your own table.

## The learning loop

The system learns through a results database and a written playbook that every agent reads before it works. No model is trained or fine-tuned; the memory lives in tables you can inspect and correct.

What gets stored:

| Table | One row is | Key fields |
| --- | --- | --- |
| Formats | A format card, versioned | Hook pattern, structure, length, tier, source examples, status |
| Videos | One published video | Account, format version, script, tags from a fixed vocabulary (hook type, treatment, topic, length band, voice, character), model and prompt versions, post time |
| Experiments | One test, written before posting | Hypothesis, the single variable changed, the arms, the pass rule, the result |
| Snapshots | One reading of one video | Views, three-second hold, completion, shares, saves, follows, clicks, at 1 hour, 24 hours, 72 hours, 7 days and 30 days |
| Money | One cost or revenue event | Generation spend, tokens, review minutes, ad revenue, affiliate, client invoices, each tied to a video or format |
| Decisions | One promote, close or reallocate call | What was decided, by which agent or by you, the evidence, the date |
| Playbook | One rule the system currently believes | The rule, supporting and contradicting video counts, confidence, date last tested, expiry |

How the loop runs:

1. **Nightly:** pull fresh metrics for every video still inside its 30-day window and append snapshots.
2. **Weekly:** for each tag, compare videos that have it against the account's median. Report the lift with its sample size.
3. **Weekly:** the portfolio agent proposes playbook changes, each citing the videos behind it. You approve or reject them in the memo.
4. **Before every script:** the bet agent loads the current playbook and its format's history, so each new video starts from what has been learned.
5. **Monthly:** rules past their expiry are re-tested or dropped. Formats decay, and stale rules do more harm than missing ones.

Rules that keep the data usable:

- **Fixed vocabulary for tags.** Free-text labels cannot be compared. Add a new tag deliberately, and back-fill it.
- **Hypothesis first.** A test whose pass rule was written after the results is a story.
- **Keep the failures.** Closed bets and rejected takes are half the knowledge.
- **Compare against the account's median, on a log scale.** Views are heavy-tailed; one hit will otherwise swamp every average.
- **Minimum sample.** No rule enters the playbook on fewer than ten videos per arm. Below that, record it as a lead to test.
- **Profit per video is the target.** Views and follows are leading signals; the playbook ranks rules by what they did to money.

Start this on the first hand-made video, in a spreadsheet or a single SQLite file. The schema matters from day one; the automation around it can wait.

A caution on what to expect: in the first few months the sample is small, and most apparent patterns will be noise. Treat early findings as bets to repeat. Conviction comes from a rule surviving two or three re-tests.

Later additions, once there are a few hundred videos: store an embedding of each hook and script to find near-duplicates and cluster what works, and let budget follow a bandit rule driven directly by the table.

## Five plays that can pay

The engine earns most when its videos sell something other than the view. These five plays combine patterns that already have public evidence behind them, ranked by how likely they are to return cash in the first six months.

| Play | How it works | Evidence | Cost per unit | Cash path |
| --- | --- | --- | --- | --- |
| 1. Ad creative studio | Sell finished AI ads to small brands and app founders. Your accounts are the showreel | Rate guides put AI-made ads at $150 to $600 each, against $11 to $30 to produce. Human creators charge $150 to $300 | $11 to $30 | Direct invoices. Six ads a month from two clients covers the whole operation |
| 2. App growth desk | Run photo-slideshow and short-video accounts for one app or product, on retainer or revenue share | Founders on Indie Hackers credit TikTok slideshows for thousands in monthly revenue; one post claims 50 accounts and $200,000 a month. Self-reported, unverified | $0.10 to $0.30 per slideshow | Retainer, per-install fee or a share of subscriptions |
| 3. Teaching character | One recurring character explains money, science, history or AI tools. Shorts feed a weekly long-form episode | A 300-channel study found Education and Science had the highest median long-form RPM at $10.22, against about $2.30 across all niches | $0.05 to $1.20 per short | Long-form ads, software affiliates, a paid guide |
| 4. Serial micro-drama | Object or animal characters in a soap-opera plot, one cliffhanger per episode | The AI fruit dramas of early 2026: one clip passed 26 million views, one account gained 3.1 million followers in nine days | $1.50 to $7 per episode | Season compilations on YouTube, merchandise, sponsorship |
| 5. Format intelligence | Publish your weekly outlier data and format cards as a newsletter or paid feed for creators and marketers | No direct proof found. It is a by-product of data you already collect | Near zero | Sponsorship, subscriptions, and leads for plays 1 and 2 |

How they fit together: plays 3 and 4 build audience and proof, play 5 turns your data into a second audience, and plays 1 and 2 turn both into invoices. Start one audience play and one cash play in the same month.

If you have no product to sell, partner with an indie app founder. They have a subscription to sell and no time to make content; you have the reverse.

## Niche bets

Pick niches where a cheap format, a Gen Z audience and a product meet. The strongest single bet is the teaching character, because it pairs the best ad rate with the cheapest production.

| Niche | Angle | Format | Why it could win | Watch out for |
| --- | --- | --- | --- | --- |
| Money for people in their twenties | First pay cheque, rent maths, credit scores, explained by a character | Code-rendered explainer with a generated hook | Advertisers pay most for finance audiences; affiliate offers exist | Give education, never individual advice. Finance guides overstate RPM |
| How things work | Science, engineering and history in 45 seconds | Animated diagrams, narration | Highest measured RPM, evergreen, easy to compile into long-form | Facts must be checked. One wrong video costs trust |
| AI tools and automation | One tool, one result, each video | Screen capture plus voice | Recurring software affiliate commissions; you are already the practitioner | Crowded. Needs a real point of view |
| Serial micro-drama | Office or dating plots with absurd characters | Fully generated video | Proven Gen Z appetite, binge behaviour, strong follow rates | Trends decay in weeks. Stay clear of the violent sub-genre researchers have flagged |
| Absurd comedy characters | Surreal one-off jokes | Fully generated video | Cheapest route to a viral hit | Guides put the brainrot peak at late 2025 to early 2026. Low advertiser value |
| Product slideshows | Listicles and before-and-after stories for one app | Photo carousel | Cents per post, direct revenue | Only works attached to a product |

Formats to skip: Reddit-story readouts over gameplay, quiz cards and would-you-rather videos. They are the most templated formats there are, which is exactly what the 2026 monetization rules target.

A rule for Gen Z appeal that costs nothing: write the hook as a claim someone would argue with, show the payoff inside the first three seconds, and let the character have opinions.

## Cheaper production

The biggest saving is to stop generating video for every second. Render most of each video in code and buy generated motion only for the three-second hook, and cost per video falls by 80% to 95%.

| Format tier | What it is made of | Cost per video | Use it for |
| --- | --- | --- | --- |
| Photo carousel | 5 to 8 generated images and captions | $0.10 to $0.30 | Product slideshows, first tests of any idea |
| Code-rendered explainer | Remotion or Manim animation, synthetic voice, captions from Whisper | $0.05 to $0.30 | Education and tools niches |
| Stills with motion | Generated images, pan and zoom, voice | $0.30 to $0.60 | Story formats on a budget |
| Hybrid | 3 to 5 seconds of generated video as the hook, then stills or animation | $0.50 to $1.20 | Any format that has passed its first test |
| Fully generated | 15 seconds or more of generated video | $1.50 to $7 | Proven formats and drama episodes only |

These costs are my estimates from the per-second rates above. Confirm them in week one.

What runs on which model:

| Job | Model tier | Why |
| --- | --- | --- |
| Weekly portfolio decisions, format strategy, final script polish on promoted bets | Opus 5.5 or Sonnet 5.5 | Low volume, high consequence |
| Format analysis, script drafts, frame-by-frame quality checks | Haiku 5.5, at $0.10 and $0.50 per million tokens | Good enough, and already priced near open models |
| Tagging, deduplication, caption variants, metadata, routing | A small open model through a hosted API (Llama, Qwen or Mistral class, reported at $0.02 to $0.05 per million) or run locally with Ollama | Remedial, high volume, no rate limits when local |
| Transcription | Whisper, local | Free |
| Voice | Chatterbox or Kokoro, local; a paid voice for hero pieces | Chatterbox's maker reports listeners preferring it to ElevenLabs in blind tests. That is a vendor claim, so run your own listening test |
| Images | Open image models, local through the repo's bundled engine | Free after hardware |
| Video | Wan locally for background shots; a paid API for hooks | Spend where the viewer decides to stay |

An honest note on model routing: it is good engineering and it will save little. Tokens are under 10% of cost on any tier that uses generated video. Route to small models for speed, rate limits and batch size. Use Anthropic's batch processing at half price and prompt caching for shared instructions. The savings that matter are the format tier and the reject rate.

Three more levers:

- **Check before you render.** Have a cheap model score the script and the first frame, and discard weak ones before any video is generated.
- **Reuse assets.** One character sheet, one voice, one set of backgrounds and one caption style per brand, kept in a library and referenced by every video.
- **Templates in code, variety in content.** Remotion compositions make layout free. Keep the script, visuals and structure changing so the output does not look stamped out.

Remotion's licence is free for individuals and very small companies, as I recall it; check the current terms before building on it.

Blender is another free option worth holding in reserve. It is scriptable in Python and renders without a screen, so agents can drive it. Its best uses here are a rigged 3D character that stays perfectly consistent at no cost per video, and 3D scenes for concepts with spatial structure. The trade-off is build effort and render time, so it belongs after the first format has passed its test.

## The portfolio model

Run 30 bets a month, and treat a bet as a format, with accounts kept few. Each bet gets its own small agent and a tiny budget, and money moves weekly toward whatever is working.

| Stage | How many | What each gets | Cost | Promotion rule |
| --- | --- | --- | --- | --- |
| Seed | 30 format bets a month | 3 videos on the cheapest tier that fits | About $30 total | Top 20% by outlier score move up. Bottom half are closed after 3 videos |
| Follow-on | About 6 | 10 more videos on the hybrid tier, with hook and length variants | About $60 total | Two or more videos at twice the account's median views, and follows per thousand views above median |
| Scale | 1 or 2 | Fully generated video, a weekly long-form episode, a small paid test, its own series name | $150 to $300 a month each | Must show revenue per video above cost within 30 days, or step back down |
| Spin-out | 0 or 1 a quarter | Its own account and character once it has outgrown the host brand | Funded from revenue | A format that still wins after 60 days |

Score every video against its own account's median, since raw views reward the largest account. Useful signals, in order: share of viewers still watching at three seconds, completion rate, shares per thousand views, follows per thousand views, link clicks per thousand views.

Why 30 bets and not 30 accounts:

- **Clusters die together.** Platforms now remove networks of similar accounts in one action. Thirty zero-follower accounts posting machine-made video is the pattern they look for.
- **Signal gets diluted.** Thirty new accounts each start from nothing. Five accounts with followers give every test a fair audience and a faster answer.
- **The same upside survives.** The venture logic is about many cheap attempts and concentrated follow-on spend. Formats give you that without the termination risk.

Start with five or six distinct brands, each hosting five or six bets. Add an account only by spin-out.

How the agents are arranged:

- **Scout agent**, daily: finds outlier formats and writes format cards.
- **Bet agents**, one per live format, on a cheap model: each owns its card, writes scripts, requests renders within its budget, and logs results.
- **Reviewer agent**: scores every render against the brand's rubric and block list before it reaches your approval queue.
- **Portfolio agent**, weekly, on a strong model: reads the results table, promotes, closes and reallocates budget, and writes you a one-page memo with its reasoning.
- **You**: approve the queue each day and the memo each week.

In Claude Code this maps to subagents on a schedule, or to scheduled agent deployments on Anthropic's platform. Give each agent a hard budget in code.

Expect the usual venture distribution: most bets return nothing, a few pay for themselves, and one in a quarter matters. A seed round that costs $30 makes that affordable.

## Validation ladder

Test every idea on the cheapest rung that can kill it, and climb only when it survives.

| Rung | Test | Cost | Passes when |
| --- | --- | --- | --- |
| 1. Demand | Outlier scan: is this format earning small accounts five times their usual views right now? | Cents of scraping | At least three unrelated accounts show it |
| 2. Hook | Post the hook as a photo carousel or a text-on-screen clip | $0.10 to $0.30 | Hold rate at three seconds beats the account median |
| 3. Cold audience | Instagram Trial Reels, which go to non-followers only and stay off your profile | A cheap-tier video | Beats your median trial. Eligibility is reported at 200 to 1,000 followers; check your account |
| 4. Equal reach | Put the same small paid boost behind two variants | $5 to $20 each | One variant wins on completion and shares at equal spend |
| 5. Money | Link in the profile from day one. Count clicks and sign-ups per thousand views | Free | Any measurable click-through. A format nobody clicks is entertainment only |
| 6. Client | Send three sample ads made for a real business, unasked | Under $100 | One reply asking for price |

For long-form, YouTube's built-in title and thumbnail comparison does the same job; I am citing that feature from memory, so confirm it is available on your channel.

Pre-sell before you scale. A waiting-list page for a guide, or one paid pilot with a founder, tells you more about income than a million views will.

On semi-passive: the daily work can fall to about 15 minutes of approvals and a weekly memo. Client work, appeals and platform changes will never be passive, and the engine needs a monthly format refresh to keep earning.

## Roadmap

Twelve months in four phases, with the real decision at day 90: one account past 10,000 followers, or you stop spending.

Roadmap (diagram in the original doc): 1. Build, Dec 2026, 4 weeks -> Gate: cost per keeper under $3 -> 2. Test, Jan to Feb 2027 -> Gate: 10k followers on one account, or stop -> 3. Double down, Mar to May 2027 -> Gate: $1,000 a month net, two months running -> 4. Scale, Jun to Nov 2027.

Each gate sits between two phases; missing one means you fix or stop before funding the next phase.

| Phase | Spend | What you do | Income to expect |
| --- | --- | --- | --- |
| 1. Build | $150 to $300 | Stand up the six steps and the results table. Create three branded accounts with a character each. Apply for TikTok, Meta and YouTube API access in week one, since approvals are the slowest item. Post by hand through the approval queue | $0 |
| 2. Test | $200 to $400 a month | One post a day per account. Run the 30-bet seed round and the validation ladder. Start one cash play alongside. Measure takes per keeper and cost per follow | $0 to $50 a month |
| 3. Double down | $300 to $600 a month | Drop the weakest account. Add one-minute-plus TikToks and weekly YouTube long-form compilations on the winner. Add affiliate links. Pitch three businesses with your account as the portfolio | $200 to $2,000 a month if one account works, mostly from a client or long-form |
| 4. Scale | Funded from revenue | Second character, client retainers, merchandise or licensing for the first | $1,000 to $5,000 a month in a good case; the $9,000 a month anecdote is the far tail |

The income figures are my judgment from the payout rates above, and they are not forecasts. The most likely single outcome at day 90 is no account past the gate. Budget the first $1,000 as the price of finding out.

First week, in order:

- [ ] Pick the three niches and name each character
- [ ] Submit the TikTok, Meta and YouTube developer app applications
- [ ] Add the Apify MCP server and the rea-video skill to Claude Code
- [ ] Open a video API account and set a $10 daily cap
- [ ] Build the results table and the approval queue before the generator
- [ ] Generate 10 test videos and record takes per keeper

## Risks

Platform policy is the risk that ends this, and it is outside your control; everything else is manageable.

| Risk | Likelihood | What it costs | Mitigation |
| --- | --- | --- | --- |
| Account demonetized or terminated as inauthentic or mass-produced | High for templated feeds | The account and its unpaid earnings | Human approval, one character per brand, varied formats, AI labels, kept records for appeals |
| TikTok rewards exclude AI-generated video | Unresolved | Removes the best per-view payout | Confirm on TikTok's eligibility page before making one-minute videos; lean on long-form and clients |
| Likeness, copyright or publicity claim | High if you swap in real people or reuse source footage | Takedowns, strikes, possible legal cost | Original characters, regenerated shots, licensed audio, the block list |
| Views never arrive | The base case | Your time and about $1,000 | The day-90 gate |
| Model price rise or shutdown | Certain over a year | A rebuild if hard-coded | Model behind config; a local Wan2GP fallback |
| Runaway spend from a retry loop | Medium | Hundreds of dollars overnight | Daily cap in code, alerts |
| Platform API approval refused or delayed | Medium | Weeks without automated posting | Apply in week one; post by hand meanwhile; use a poster with approved apps |

Not legal advice: before monetizing anything that touches a real person or someone else's footage, have a lawyer look at it for your state.

## Sources

Only the GitHub repository was opened directly. This session's network could not reach the other sites, so the rest are search summaries of the pages listed and should be confirmed at the source. Claude token prices are Anthropic's published API rates as cached on November 3, 2026.

Tools and repos

- [Open-Generative-AI repository](https://github.com/Anil-matcha/Open-Generative-AI) (opened)
- [REA repository](https://github.com/morluto/rea), [rea-video skill](https://skillsllm.com/skill/rea-video), [REA explainer](https://www.mindstudio.ai/blog/reverse-engineer-anything-rea-claude-code/)
- [Apify MCP server docs](https://docs.apify.com/platform/integrations/mcp), [Apify Instagram Reel Scraper](https://apify.com/apify/instagram-reel-scraper/issues/open), [Apify TikTok scraper listing](https://apify.com/igolaizola/tiktok-scraper)
- [MoneyPrinterTurbo README](https://raw.githubusercontent.com/harry0703/MoneyPrinterTurbo/v1.3.11/README-en.md), [open-source short-video repos discussion](https://community.openai.com/t/which-open-source-repos-handle-short-form-video-automation-best/1397628)

Generation pricing

- [AI video model pricing, per-second rates](https://invideo.io/blog/ai-video-model-pricing), [AI video price index](https://www.revid.ai/case-studies/ai-video-price-index), [model API pricing compared](https://json2video.com/video-models/), [fal.ai video generators](https://fal.ai/learn/tools/ai-video-generators)

Platform payouts

- [Creator earnings compared, 2026](https://air.io/en/monetization/creator-earnings-compared-youtube-vs-tiktok-vs-instagram-in-2026), [Shorts monetization and RPM](https://vidiq.com/blog/post/youtube-shorts-monetization/), [which platform pays most](https://www.epidemicsound.com/blog/which-social-media-platform-pays-the-most/)
- [TikTok Creator Rewards launch post](https://newsroom.tiktok.com/introducing-the-new-creator-rewards-program?lang=en), [TikTok AI monetization restrictions](https://storrito.com/resources/what-tiktoks-ai-monetization-restrictions-signal-for-creator-income/), [Creator Rewards guide](https://kompozy.io/creator-growth/tiktok-creator-rewards-program)
- [Clipping and content rewards guide](https://garywu.github.io/posts/content-rewards-clipping-guide), [faceless TikTok monetization stack](https://www.indiehackers.com/post/i-run-a-faceless-ai-tools-tiktok-just-shipped-the-playbook-with-the-actual-2026-monetization-stack-3-sourced-case-studies-6fe30c2f50)

Policy and enforcement

- [YouTube inauthentic content policy update](https://www.tubefilter.com/2026/07/13/youtube-inauthentic-content-monetization-policy-update/), [16 channels with 35 million subscribers removed](https://www.ibtimes.co.uk/youtube-cracks-down-ai-generated-content-1800213), [130,000 channels terminated](https://fstoppers.com/artificial-intelligence/how-google-machine-terminated-130000-ai-slop-youtube-channels-six-months-903645), [faceless creators as collateral](https://thenextweb.com/news/youtube-ai-slop-crackdown-faceless-creators-collateral-damage)
- [Instagram restricts aggregators](https://techcrunch.com/2026/04/30/instagram-restricts-reach-of-content-aggregators-in-new-crackdown/), [Instagram originality guidance](https://creators.instagram.com/recommendations-and-originality)
- [YouTube likeness detection expansion](https://blog.youtube/news-and-events/expanding-likeness-detection-civic-leaders-journalists/), [likeness detection general rollout](https://www.tubefilter.com/2026/05/18/youtube-generative-ai-deepfake-likeness-detection-rollout/)
- [NO FAKES Act 2026 changes](https://www.manatt.com/insights/newsletters/client-alert/congress-reintroduces-the-no-fakes-act-what-s-new-in-the-2026-bill), [NO FAKES Act stalled](https://www.dailyjournal.com/article/395055-no-fakes-act-dead-for-now-as-cruz-objects-to-unanimous-consent-request)

Posting APIs

- [TikTok content sharing guidelines](https://developers.tiktok.com/doc/content-sharing-guidelines), [Instagram content publishing](https://developers.facebook.com/docs/instagram-platform/content-publishing/), [YouTube quota and compliance audits](https://developers.google.com/youtube/v3/guides/quota_and_compliance_audits)

Case material

- [Jensen Huang parody video wave](https://www.bnnbloomberg.ca/business/artificial-intelligence/2026/11/27/jensen-huangs-comeback-sparks-new-flood-of-nvidia-ceo-parody-videos/), [Newsweek on the memes and deepfakes](https://newsweek.com/jensen-huang-nvidia-resignation-ai-memes-deepfakes-12714595), [Korea JoongAng Daily on the meme wave](https://www.koreajoongangdaily.com/korea/jensen-huang-affair-sparks-ai-meme-wave/12966563)
- [AI ginger-cat channel earning $9,000 a month](https://itc.ua/en/news/a-youtuber-earns-9-000-a-month-by-creating-trashy-ai-videos-about-a-red-kitten), [AI cat account growth report](https://eu.36kr.com/en/p/3388134316021891)

Added for the expanded plan

- [AI ad pricing for clients](https://motionbox.io/blog/how-much-to-charge-clients-for-ai-ugc-ads), [AI ad production cost](https://invideo.io/blog/ai-ugc-ad-cost/), [creator ad rates](https://superscale.ai/learn/how-much-does-ugc-cost-real-pricing-breakdown-for-2025/)
- [TikTok slideshows and app revenue](https://www.indiehackers.com/post/i-had-no-idea-tiktok-slideshows-could-get-apps-to-1000s-in-mrr-05ed74d49e), [50 accounts claim](https://www.indiehackers.com/post/50-tiktok-accounts-ai-200-000-mrr-for-mobile-app-bd8f6f48ac)
- [RPM by niche, 300-channel study](https://air.io/en/air-data-findings/which-youtube-niche-makes-the-most-money-in-2026-ranked-by-real-rpm-and-cpm), [niche CPM and RPM](https://www.vidiq.com/blog/post/most-profitable-youtube-niches)
- [AI fruit dramas](https://www.thenewdaily.com.au/life/social-media-life/2026/04/06/ai-fruits-tiktok), [Fruit Love Island](https://www.ypulse.com/article/2026/03/27/ai-fruit-love-island-on-the-viral-list/), [violent sub-genre report](https://gnet-research.org/2026/08/10/fruit-vegetable-and-brain-rot-the-use-of-generative-ai-to-produce-violence-based-viral-trends/), [brainrot field guide](https://www.opus.pro/blog/brainrot-field-guide-2026)
- [Instagram Trial Reels](https://creators.instagram.com/blog/instagram-trial-reels)
- [Open-source voice models](https://modal.com/blog/open-source-tts), [Chatterbox](https://www.resemble.ai/?p=20206767), [local voice comparison](https://aivideosensei.com/compare/kokoro-vs-chatterbox-vs-xtts)
- [Cheapest model APIs](https://www.requesty.ai/blog/cheapest-llm-api-prices-compared-2026), [OpenRouter pricing](https://pricepertoken.com/pricing-page/provider/openrouter)
- [Which faceless formats get demonetized](https://outlierkit.com/resources/faceless-youtube-channel-demonetized/), [Hollywood Reporter on faceless creators](https://www.hollywoodreporter.com/business/digital/faceless-creators-youtube-ai-damage-1236617586/)
