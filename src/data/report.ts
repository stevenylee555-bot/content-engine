/**
 * The weekly report: what was posted, how each video did against the brand median,
 * which tags lift, money in and out, and experiments in flight. Plain markdown.
 */
import type { DB } from './db';
import { tagLift, videoPerformance, type VideoPerformance } from './queries';

/** Videos per arm needed before a tag comparison may become a playbook rule. */
export const MIN_PER_ARM = 10;

const pct = (x: number | null) => (x == null ? '–' : `${Math.round(x * 100)}%`);
const usd = (x: number) => `${x < 0 ? '-' : ''}$${Math.abs(x).toFixed(2)}`;
/** Score is log10 relative to the brand median; show it as a multiple ("2.0× median"). */
export const multiple = (score: number | null) => (score == null ? '–' : `${Math.pow(10, score).toFixed(1)}×`);

export type ReportOptions = { brand: string; weekEnding: string; dailyCap?: number };

export const weeklyReport = (db: DB, o: ReportOptions): string => {
  const end = new Date(`${o.weekEnding}T23:59:59Z`);
  const start = new Date(end.getTime() - 7 * 864e5 + 1000);
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const inWeek = (s: string | null) => !!s && s.slice(0, 10) >= iso(start) && s.slice(0, 10) <= iso(end);

  const all = videoPerformance(db, o.brand);
  const titleOf = db.prepare(`SELECT json_extract(script, '$.id') FROM videos WHERE id = ?`).pluck();
  const name = (v: VideoPerformance) => `#${v.video_id} ${titleOf.get(v.video_id) ?? ''}`.trim();
  const postedThisWeek = db
    .prepare(`SELECT DISTINCT p.video_id FROM posts p JOIN videos v ON v.id = p.video_id WHERE v.brand_id = ? AND date(p.posted_at) BETWEEN ? AND ?`)
    .pluck()
    .all(o.brand, iso(start), iso(end)) as number[];
  const week = all.filter((v) => postedThisWeek.includes(v.video_id));
  const unlabelled = db
    .prepare(`SELECT COUNT(*) FROM posts p JOIN videos v ON v.id = p.video_id WHERE v.brand_id = ? AND p.ai_label = 0 AND date(p.posted_at) BETWEEN ? AND ?`)
    .pluck()
    .get(o.brand, iso(start), iso(end)) as number;
  const unmeasured = db
    .prepare(
      `SELECT COUNT(*) FROM posts p JOIN videos v ON v.id = p.video_id WHERE v.brand_id = ? AND NOT EXISTS (SELECT 1 FROM snapshots s WHERE s.post_id = p.id)`,
    )
    .pluck()
    .get(o.brand) as number;

  const money = db
    .prepare(
      `SELECT kind, source, SUM(amount) AS total FROM money m LEFT JOIN videos v ON v.id = m.video_id
       WHERE (v.brand_id = ? OR m.video_id IS NULL) AND m.date BETWEEN ? AND ? GROUP BY kind, source ORDER BY kind, total DESC`,
    )
    .all(o.brand, iso(start), iso(end)) as { kind: string; source: string; total: number }[];
  const spent = money.filter((m) => m.kind === 'cost').reduce((n, m) => n + m.total, 0);
  const earned = money.filter((m) => m.kind === 'revenue').reduce((n, m) => n + m.total, 0);

  const lifts = tagLift(db, o.brand);
  const experiments = db.prepare(`SELECT * FROM experiments WHERE result IS NULL ORDER BY id`).all() as {
    id: number;
    hypothesis: string;
    arms: string;
    pass_rule: string;
  }[];
  const armCount = db.prepare(`SELECT arm, COUNT(*) AS n, AVG(score) AS mean_score FROM video_performance WHERE experiment_id = ? GROUP BY arm`);

  const L: string[] = [];
  L.push(`# Weekly report: ${o.brand}, week ending ${o.weekEnding}`, '');
  L.push(`Videos posted this week: **${week.length}**. Spend: **${usd(spent)}**. Revenue: **${usd(earned)}**. Net: **${usd(earned - spent)}**.`);
  if (unlabelled) L.push('', `⚠ ${unlabelled} post(s) this week went out without the platform AI label.`);
  if (unmeasured) L.push('', `⚠ ${unmeasured} post(s) have no metrics yet. Record a snapshot.`);
  L.push('', '## Videos', '');
  L.push('Score compares views with the brand median on a log scale: 1.0× is a median video, 2.0× is twice the median.', '');
  if (!all.length) L.push('_No videos logged._');
  else {
    L.push('| Video | Arm | Views | vs median | 3s hold | Completion | Follows | Cost | Revenue | Profit |');
    L.push('| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |');
    for (const v of all) {
      const mark = postedThisWeek.includes(v.video_id) ? ' (new)' : '';
      L.push(
        `| ${name(v)}${mark} | ${v.arm ?? '–'} | ${v.views ?? '–'} | ${multiple(v.score)} | ${pct(v.three_sec_hold)} | ${pct(v.completion)} | ${v.follows ?? '–'} | ${usd(v.cost)} | ${usd(v.revenue)} | ${usd(v.profit)} |`,
      );
    }
  }

  L.push('', '## Tag lift', '');
  L.push(`Median score of videos with each tag. A tag needs ${MIN_PER_ARM}+ videos before it can back a playbook rule; below that it is a lead.`, '');
  if (!lifts.length) L.push('_No measured videos yet._');
  else {
    L.push('| Tag | Median vs brand | Videos | Status |', '| --- | ---: | ---: | --- |');
    for (const t of lifts) L.push(`| ${t.category}=${t.value} | ${multiple(t.median_score)} | ${t.n} | ${t.n >= MIN_PER_ARM ? 'enough data' : `lead (needs ${MIN_PER_ARM - t.n} more)`} |`);
  }

  L.push('', '## Experiments in progress', '');
  if (!experiments.length) L.push('_None._');
  for (const e of experiments) {
    L.push(`**#${e.id}** ${e.hypothesis}`, `Pass rule: ${e.pass_rule}`, '');
    const rows = armCount.all(e.id) as { arm: string; n: number; mean_score: number | null }[];
    const byArm = new Map(rows.map((r) => [r.arm, r]));
    for (const arm of JSON.parse(e.arms) as string[]) {
      const r = byArm.get(arm);
      L.push(`- ${arm}: ${r?.n ?? 0} video(s), average ${multiple(r?.mean_score ?? null)} median`);
    }
    L.push('');
  }

  L.push('## Money this week', '');
  if (!money.length) L.push('_Nothing recorded._');
  else {
    L.push('| Kind | Source | Amount |', '| --- | --- | ---: |');
    for (const m of money) L.push(`| ${m.kind} | ${m.source} | ${usd(m.total)} |`);
  }
  if (o.dailyCap) L.push('', `Budget: ${usd(spent)} of ${usd(o.dailyCap * 7)} weekly generation allowance (${usd(o.dailyCap)}/day cap).`);
  return L.join('\n') + '\n';
};
