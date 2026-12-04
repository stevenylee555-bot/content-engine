import { beforeEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { openDb, type DB } from '../src/data/db';
import {
  addMoney,
  addRule,
  addSnapshot,
  createExperiment,
  logVideo,
  recordApproval,
  recordPost,
  seedTagVocab,
  tagLift,
  upsertBrand,
  videoPerformance,
} from '../src/data/queries';
import { weeklyReport } from '../src/data/report';

const vocab = JSON.parse(fs.readFileSync(path.join(__dirname, '../config/tags.json'), 'utf8'));

let db: DB;
let exp: number;

const setup = () => {
  db = openDb(':memory:');
  seedTagVocab(db, vocab);
  upsertBrand(db, { id: 'glitch', name: 'Glitch', character: 'glitch', platforms: ['tiktok', 'youtube', 'instagram'] });
  exp = createExperiment(db, {
    hypothesis: 'Songs hold attention better than plain explainers for the same concept',
    variable: 'treatment',
    arms: ['explainer', 'song', 'skit'],
    pass_rule: 'Two of nine at 2x account median and average completion above 40%',
    start_date: '2026-12-07',
  });
};

/** Log, approve and post a video, returning its id and post id. */
const video = (o: { id: string; arm: 'explainer' | 'song' | 'skit'; topic: string; posted: string; cost?: number }) => {
  const id = logVideo(db, {
    brand_id: 'glitch',
    experiment_id: exp,
    arm: o.arm,
    script: JSON.stringify({ id: o.id }),
    file_path: `out/${o.id}.mp4`,
    duration_s: 58,
    tags: { treatment: o.arm, topic: o.topic, length: '30-60s', hook: 'question' },
    created_at: `${o.posted}T10:00:00Z`,
  });
  recordApproval(db, id, 'approved');
  const post = recordPost(db, { video_id: id, platform: 'tiktok', posted_at: `${o.posted}T15:00:00Z`, ai_label: true });
  if (o.cost) addMoney(db, { kind: 'cost', amount: o.cost, video_id: id, source: 'voice+render', date: o.posted });
  return { id, post };
};

beforeEach(setup);

describe('schema and logging rules', () => {
  it('rejects a tag that is not in the fixed vocabulary', () => {
    expect(() =>
      logVideo(db, { brand_id: 'glitch', script: '{}', file_path: 'x.mp4', duration_s: 60, tags: { treatment: 'dance' } }),
    ).toThrow(/not in the vocabulary/);
  });

  it('rejects a video whose arm is not in its experiment', () => {
    expect(() =>
      logVideo(db, { brand_id: 'glitch', experiment_id: exp, arm: 'podcast', script: '{}', file_path: 'x.mp4', duration_s: 60, tags: {} }),
    ).toThrow(/not an arm/);
  });

  it('requires a hypothesis and pass rule before an experiment exists', () => {
    expect(() => createExperiment(db, { hypothesis: 'x', variable: 'v', arms: ['a', 'b'], pass_rule: ' ', start_date: '2026-12-07' })).toThrow();
  });

  it('refuses to record a post for a video without an approval', () => {
    const id = logVideo(db, { brand_id: 'glitch', script: '{}', file_path: 'x.mp4', duration_s: 60, tags: {} });
    expect(() => recordPost(db, { video_id: id, platform: 'tiktok', posted_at: '2026-12-08', ai_label: true })).toThrow(/no recorded approval/);
    recordApproval(db, id, 'rejected', 'captions out of sync');
    expect(() => recordPost(db, { video_id: id, platform: 'tiktok', posted_at: '2026-12-08', ai_label: true })).toThrow(/no recorded approval/);
  });

  it('keeps snapshots append-only', () => {
    const { post } = video({ id: 'a', arm: 'song', topic: 'tokens', posted: '2026-12-08' });
    const s = addSnapshot(db, { post_id: post, age_band: '24h', views: 100 });
    expect(() => db.prepare('UPDATE snapshots SET views = 1 WHERE id = ?').run(s)).toThrow(/append-only/);
    expect(() => db.prepare('DELETE FROM snapshots WHERE id = ?').run(s)).toThrow(/append-only/);
  });
});

describe('video_performance view', () => {
  it('uses the latest snapshot per post, sums platforms, and weights completion by views', () => {
    const { id, post } = video({ id: 'a', arm: 'song', topic: 'tokens', posted: '2026-12-08', cost: 0.12 });
    addSnapshot(db, { post_id: post, age_band: '24h', views: 400, completion: 0.5, taken_at: '2026-12-09T15:00:00Z' });
    addSnapshot(db, { post_id: post, age_band: '72h', views: 900, completion: 0.4, follows: 12, taken_at: '2026-12-11T15:00:00Z' });
    const yt = recordPost(db, { video_id: id, platform: 'youtube', posted_at: '2026-12-08T16:00:00Z', ai_label: true });
    addSnapshot(db, { post_id: yt, age_band: '72h', views: 100, completion: 0.8, follows: 3, taken_at: '2026-12-11T16:00:00Z' });
    addMoney(db, { kind: 'revenue', amount: 0.5, video_id: id, source: 'affiliate', date: '2026-12-11' });

    const [v] = videoPerformance(db);
    expect(v.views).toBe(1000);
    expect(v.follows).toBe(15);
    expect(v.completion).toBeCloseTo((900 * 0.4 + 100 * 0.8) / 1000, 6);
    expect(v.cost).toBeCloseTo(0.12);
    expect(v.revenue).toBeCloseTo(0.5);
    expect(v.profit).toBeCloseTo(0.38);
    expect(v.score).toBeCloseTo(0, 9); // only video: it is the median
  });

  it('scores against the brand median on a log scale (odd count)', () => {
    const views = [100, 1000, 10000];
    views.forEach((n, i) => {
      const { post } = video({ id: `v${i}`, arm: 'explainer', topic: 'tokens', posted: '2026-12-08' });
      addSnapshot(db, { post_id: post, age_band: '72h', views: n });
    });
    const byViews = new Map(videoPerformance(db).map((v) => [v.views, v.score]));
    const med = Math.log10(1001);
    expect(byViews.get(1000)).toBeCloseTo(0, 9);
    expect(byViews.get(10000)).toBeCloseTo(Math.log10(10001) - med, 9);
    expect(byViews.get(100)).toBeCloseTo(Math.log10(101) - med, 9);
  });

  it('takes the mean of the middle two for an even count, and leaves unmeasured videos unscored', () => {
    [100, 400, 1600, 6400].forEach((n, i) => {
      const { post } = video({ id: `v${i}`, arm: 'explainer', topic: 'tokens', posted: '2026-12-08' });
      addSnapshot(db, { post_id: post, age_band: '72h', views: n });
    });
    video({ id: 'unmeasured', arm: 'skit', topic: 'tokens', posted: '2026-12-08' });
    const rows = videoPerformance(db);
    const med = (Math.log10(401) + Math.log10(1601)) / 2;
    expect(rows.find((r) => r.views === 6400)!.score).toBeCloseTo(Math.log10(6401) - med, 9);
    expect(rows.find((r) => r.views == null)!.score).toBeNull();
  });
});

describe('tag_lift view', () => {
  it('gives the median score and sample size per tag', () => {
    const data: [string, 'explainer' | 'song' | 'skit', number][] = [
      ['e1', 'explainer', 300],
      ['e2', 'explainer', 500],
      ['s1', 'song', 2000],
      ['s2', 'song', 4000],
      ['s3', 'song', 800],
      ['k1', 'skit', 1000],
    ];
    for (const [id, arm, n] of data) {
      const { post } = video({ id, arm, topic: 'tokens', posted: '2026-12-08' });
      addSnapshot(db, { post_id: post, age_band: '72h', views: n });
    }
    const scores = new Map(videoPerformance(db).map((v) => [v.views!, v.score!]));
    const lifts = tagLift(db, 'glitch');
    const song = lifts.find((l) => l.category === 'treatment' && l.value === 'song')!;
    const explainer = lifts.find((l) => l.category === 'treatment' && l.value === 'explainer')!;
    expect(song.n).toBe(3);
    expect(song.median_score).toBeCloseTo(scores.get(2000)!, 9);
    expect(explainer.n).toBe(2);
    expect(explainer.median_score).toBeCloseTo((scores.get(300)! + scores.get(500)!) / 2, 9);
    expect(lifts.find((l) => l.category === 'topic')!.n).toBe(6);
  });
});

describe('playbook rules', () => {
  const base = { rule: 'Songs beat explainers', tag_category: 'treatment', tag_value: 'song', supporting_count: 9, contradicting_count: 2 };

  it('stores a rule as a lead when either arm has fewer than ten videos', () => {
    expect(addRule(db, { ...base, arm_a_count: 9, arm_b_count: 30, confidence: 'high' }).confidence).toBe('lead');
    expect(addRule(db, { ...base, arm_a_count: 30, arm_b_count: 3, confidence: 'medium' }).confidence).toBe('lead');
  });

  it('keeps the requested confidence at ten or more per arm', () => {
    expect(addRule(db, { ...base, arm_a_count: 10, arm_b_count: 10, confidence: 'medium' }).confidence).toBe('medium');
  });

  it('demotes a rule to lead if an update drops an arm below ten', () => {
    const { id } = addRule(db, { ...base, arm_a_count: 12, arm_b_count: 12, confidence: 'high' });
    db.prepare('UPDATE playbook_rules SET arm_b_count = 8 WHERE id = ?').run(id);
    expect(db.prepare('SELECT confidence FROM playbook_rules WHERE id = ?').pluck().get(id)).toBe('lead');
  });
});

describe('weekly report', () => {
  it('is correct for three test rows', () => {
    const a = video({ id: 'tokens-explainer', arm: 'explainer', topic: 'tokens', posted: '2026-12-08', cost: 0.1 });
    const b = video({ id: 'next-word-song', arm: 'song', topic: 'next-word-prediction', posted: '2026-12-09', cost: 0.3 });
    const c = video({ id: 'context-window-skit', arm: 'skit', topic: 'context-window', posted: '2026-12-10', cost: 0.2 });
    addSnapshot(db, { post_id: a.post, age_band: '72h', views: 500, three_sec_hold: 0.6, completion: 0.35, follows: 2 });
    addSnapshot(db, { post_id: b.post, age_band: '72h', views: 2000, three_sec_hold: 0.7, completion: 0.52, follows: 20 });
    addSnapshot(db, { post_id: c.post, age_band: '72h', views: 999, three_sec_hold: 0.65, completion: 0.44, follows: 6 });
    addMoney(db, { kind: 'revenue', amount: 1.25, video_id: b.id, source: 'affiliate', date: '2026-12-12' });

    const r = weeklyReport(db, { brand: 'glitch', weekEnding: '2026-12-13', dailyCap: 10 });
    // Headline: 3 posted, $0.60 spent, $1.25 earned.
    expect(r).toContain('Videos posted this week: **3**. Spend: **$0.60**. Revenue: **$1.25**. Net: **$0.65**.');
    // Median is the skit (999 views → log10(1000) = 3). Song: log10(2001) - 3 → 2.0×. Explainer: 0.5×.
    expect(r).toContain('| #2 next-word-song (new) | song | 2000 | 2.0× | 70% | 52% | 20 | $0.30 | $1.25 | $0.95 |');
    expect(r).toContain('| #3 context-window-skit (new) | skit | 999 | 1.0× | 65% | 44% | 6 | $0.20 | $0.00 | -$0.20 |');
    expect(r).toContain('| #1 tokens-explainer (new) | explainer | 500 | 0.5× | 60% | 35% | 2 | $0.10 | $0.00 | -$0.10 |');
    // Rows ordered best first.
    expect(r.indexOf('next-word-song (new)')).toBeLessThan(r.indexOf('context-window-skit (new)'));
    // Tag lift with sample sizes, flagged as leads.
    expect(r).toContain('| treatment=song | 2.0× | 1 | lead (needs 9 more) |');
    expect(r).toContain('| length=30-60s | 1.0× | 3 | lead (needs 7 more) |');
    // Experiment progress per arm.
    expect(r).toContain('- song: 1 video(s), average 2.0× median');
    expect(r).toContain('Budget: $0.60 of $70.00 weekly generation allowance');
    expect(r).not.toContain('⚠');
  });

  it('leaves last week out of the headline and flags posts without metrics or AI label', () => {
    const old = video({ id: 'old', arm: 'explainer', topic: 'tokens', posted: '2026-12-01' });
    addSnapshot(db, { post_id: old.post, age_band: '7d', views: 100 });
    const id = logVideo(db, { brand_id: 'glitch', script: '{"id":"x"}', file_path: 'x.mp4', duration_s: 60, tags: {} });
    recordApproval(db, id, 'approved');
    recordPost(db, { video_id: id, platform: 'instagram', posted_at: '2026-12-09T12:00:00Z', ai_label: false });
    const r = weeklyReport(db, { brand: 'glitch', weekEnding: '2026-12-13' });
    // Only the instagram post is this week; last week's video is listed but not marked new.
    expect(r).toContain('Videos posted this week: **1**');
    expect(r).toContain('| #1 old | explainer |');
    expect(r).toContain('⚠ 1 post(s) this week went out without the platform AI label.');
    expect(r).toContain('⚠ 1 post(s) have no metrics yet.');
  });
});
