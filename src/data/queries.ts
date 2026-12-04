/**
 * Typed functions over the schema. Everything the CLI and later phases write goes through here.
 */
import type { DB } from './db';

export type AgeBand = '1h' | '24h' | '72h' | '7d' | '30d';
export type Platform = 'tiktok' | 'youtube' | 'instagram';
export type Tags = Record<string, string | string[]>;

export type Brand = { id: string; name: string; character: string; platforms: string[]; status?: string };
export type Concept = { id: string; title: string; claims: unknown[]; difficulty?: number; status?: string };

export type VideoPerformance = {
  video_id: number;
  brand_id: string;
  concept_id: string | null;
  experiment_id: number | null;
  arm: string | null;
  created_at: string;
  measured_at: string | null;
  views: number | null;
  three_sec_hold: number | null;
  completion: number | null;
  shares: number | null;
  saves: number | null;
  follows: number | null;
  link_clicks: number | null;
  cost: number;
  revenue: number;
  profit: number;
  score: number | null;
};

export type TagLift = { brand_id: string; category: string; value: string; median_score: number; n: number };

// ---- setup -----------------------------------------------------------------

/** Load the fixed tag vocabulary. Existing rows are kept, so removing a tag never orphans old videos. */
export const seedTagVocab = (db: DB, vocab: Record<string, string[] | string>) => {
  const ins = db.prepare('INSERT OR IGNORE INTO tag_vocab (category, value) VALUES (?, ?)');
  db.transaction(() => {
    for (const [cat, values] of Object.entries(vocab)) {
      if (cat.startsWith('_') || !Array.isArray(values)) continue;
      for (const v of values) ins.run(cat, v);
    }
  })();
};

export const upsertBrand = (db: DB, b: Brand) =>
  db
    .prepare(
      `INSERT INTO brands (id, name, character, platforms, status) VALUES (@id, @name, @character, @platforms, @status)
       ON CONFLICT(id) DO UPDATE SET name = excluded.name, character = excluded.character, platforms = excluded.platforms, status = excluded.status`,
    )
    .run({ ...b, platforms: b.platforms.join(','), status: b.status ?? 'active' });

export const upsertConcept = (db: DB, c: Concept) =>
  db
    .prepare(
      `INSERT INTO concepts (id, title, claims, difficulty, status) VALUES (@id, @title, @claims, @difficulty, @status)
       ON CONFLICT(id) DO UPDATE SET title = excluded.title, claims = excluded.claims, difficulty = excluded.difficulty, status = excluded.status`,
    )
    .run({ ...c, claims: JSON.stringify(c.claims), difficulty: c.difficulty ?? null, status: c.status ?? 'idea' });

// ---- experiments and videos -----------------------------------------------

export type NewExperiment = { hypothesis: string; variable: string; arms: string[]; pass_rule: string; start_date: string };

export const createExperiment = (db: DB, e: NewExperiment): number => {
  if (!e.hypothesis.trim() || !e.pass_rule.trim()) throw new Error('an experiment needs a hypothesis and a pass rule, written before posting');
  if (e.arms.length < 2) throw new Error('an experiment needs at least two arms');
  return Number(
    db.prepare('INSERT INTO experiments (hypothesis, variable, arms, pass_rule, start_date) VALUES (?, ?, ?, ?, ?)').run(e.hypothesis, e.variable, JSON.stringify(e.arms), e.pass_rule, e.start_date)
      .lastInsertRowid,
  );
};

export type NewVideo = {
  brand_id: string;
  concept_id?: string;
  format_id?: number;
  experiment_id?: number;
  arm?: string;
  script: string;
  model_versions?: Record<string, string>;
  prompt_version?: string;
  file_path: string;
  duration_s: number;
  tags: Tags;
  created_at?: string;
};

/** Log a rendered video with its tags (hard rule 9: logged before it is posted). Unknown tags are rejected. */
export const logVideo = (db: DB, v: NewVideo): number =>
  db.transaction(() => {
    if (v.experiment_id != null) {
      const exp = db.prepare('SELECT arms FROM experiments WHERE id = ?').get(v.experiment_id) as { arms: string } | undefined;
      if (!exp) throw new Error(`experiment ${v.experiment_id} does not exist`);
      if (!v.arm || !JSON.parse(exp.arms).includes(v.arm)) throw new Error(`arm "${v.arm}" is not an arm of experiment ${v.experiment_id}`);
    }
    const id = Number(
      db
        .prepare(
          `INSERT INTO videos (brand_id, concept_id, format_id, experiment_id, arm, script, model_versions, prompt_version, file_path, duration_s, created_at)
           VALUES (@brand_id, @concept_id, @format_id, @experiment_id, @arm, @script, @model_versions, @prompt_version, @file_path, @duration_s,
                   COALESCE(@created_at, strftime('%Y-%m-%dT%H:%M:%SZ','now')))`,
        )
        .run({
          concept_id: null,
          format_id: null,
          experiment_id: null,
          arm: null,
          prompt_version: null,
          created_at: null,
          ...v,
          model_versions: JSON.stringify(v.model_versions ?? {}),
          tags: undefined,
        }).lastInsertRowid,
    );
    const known = db.prepare('SELECT 1 FROM tag_vocab WHERE category = ? AND value = ?');
    const ins = db.prepare('INSERT INTO video_tags (video_id, category, value) VALUES (?, ?, ?)');
    for (const [cat, vals] of Object.entries(v.tags)) {
      for (const val of Array.isArray(vals) ? vals : [vals]) {
        if (!known.get(cat, val)) throw new Error(`tag ${cat}=${val} is not in the vocabulary (config/tags.json)`);
        ins.run(id, cat, val);
      }
    }
    return id;
  })();

export const recordApproval = (db: DB, video_id: number, decision: 'approved' | 'rejected', reason?: string, edited_caption?: string) =>
  db
    .prepare(
      `INSERT INTO approvals (video_id, decision, reason, edited_caption) VALUES (?, ?, ?, ?)
       ON CONFLICT(video_id) DO UPDATE SET decision = excluded.decision, reason = excluded.reason, edited_caption = excluded.edited_caption, decided_at = strftime('%Y-%m-%dT%H:%M:%SZ','now')`,
    )
    .run(video_id, decision, reason ?? null, edited_caption ?? null);

/**
 * Record that the owner posted a video. Refuses unlogged or unapproved videos (hard rules 4 and 9);
 * the AI label flag is stored so a post without it is visible in the report (rule 5).
 */
export const recordPost = (db: DB, p: { video_id: number; platform: Platform; url?: string; posted_at: string; ai_label: boolean }): number => {
  const ok = db.prepare(`SELECT decision FROM approvals WHERE video_id = ?`).pluck().get(p.video_id);
  if (ok !== 'approved') throw new Error(`video ${p.video_id} has no recorded approval; it cannot be posted`);
  return Number(
    db.prepare('INSERT INTO posts (video_id, platform, url, posted_at, ai_label) VALUES (?, ?, ?, ?, ?)').run(p.video_id, p.platform, p.url ?? null, p.posted_at, p.ai_label ? 1 : 0)
      .lastInsertRowid,
  );
};

// ---- metrics and money -----------------------------------------------------

export type NewSnapshot = {
  post_id: number;
  age_band: AgeBand;
  views: number;
  three_sec_hold?: number | null;
  completion?: number | null;
  shares?: number;
  saves?: number;
  follows?: number;
  link_clicks?: number;
  taken_at?: string;
};

/** Append a metrics reading. Readings are never overwritten. */
export const addSnapshot = (db: DB, s: NewSnapshot): number =>
  Number(
    db
      .prepare(
        `INSERT INTO snapshots (post_id, age_band, views, three_sec_hold, completion, shares, saves, follows, link_clicks, taken_at)
         VALUES (@post_id, @age_band, @views, @three_sec_hold, @completion, @shares, @saves, @follows, @link_clicks, COALESCE(@taken_at, strftime('%Y-%m-%dT%H:%M:%SZ','now')))`,
      )
      .run({ three_sec_hold: null, completion: null, shares: 0, saves: 0, follows: 0, link_clicks: 0, taken_at: null, ...s }).lastInsertRowid,
  );

export const addMoney = (db: DB, m: { kind: 'cost' | 'revenue'; amount: number; video_id?: number; format_id?: number; source: string; date: string }) =>
  Number(
    db.prepare('INSERT INTO money (kind, amount, video_id, format_id, source, date) VALUES (?, ?, ?, ?, ?, ?)').run(m.kind, m.amount, m.video_id ?? null, m.format_id ?? null, m.source, m.date)
      .lastInsertRowid,
  );

// ---- playbook --------------------------------------------------------------

export type NewRule = {
  rule: string;
  tag_category?: string;
  tag_value?: string;
  supporting_count: number;
  contradicting_count: number;
  arm_a_count: number;
  arm_b_count: number;
  confidence: 'lead' | 'low' | 'medium' | 'high';
  last_tested?: string;
  expires?: string;
};

/** Insert a playbook rule. Under ten videos per arm the database stores it as a lead regardless. */
export const addRule = (db: DB, r: NewRule): { id: number; confidence: string } => {
  const id = Number(
    db
      .prepare(
        `INSERT INTO playbook_rules (rule, tag_category, tag_value, supporting_count, contradicting_count, arm_a_count, arm_b_count, confidence, last_tested, expires)
         VALUES (@rule, @tag_category, @tag_value, @supporting_count, @contradicting_count, @arm_a_count, @arm_b_count, @confidence, @last_tested, @expires)`,
      )
      .run({ tag_category: null, tag_value: null, last_tested: null, expires: null, ...r }).lastInsertRowid,
  );
  const confidence = db.prepare('SELECT confidence FROM playbook_rules WHERE id = ?').pluck().get(id) as string;
  return { id, confidence };
};

// ---- views -----------------------------------------------------------------

export const videoPerformance = (db: DB, brand?: string): VideoPerformance[] =>
  (brand
    ? db.prepare('SELECT * FROM video_performance WHERE brand_id = ? ORDER BY score DESC NULLS LAST, video_id').all(brand)
    : db.prepare('SELECT * FROM video_performance ORDER BY score DESC NULLS LAST, video_id').all()) as VideoPerformance[];

export const tagLift = (db: DB, brand?: string): TagLift[] =>
  (brand
    ? db.prepare('SELECT * FROM tag_lift WHERE brand_id = ? ORDER BY category, median_score DESC').all(brand)
    : db.prepare('SELECT * FROM tag_lift ORDER BY brand_id, category, median_score DESC').all()) as TagLift[];

export const videoTags = (db: DB, video_id: number) =>
  db.prepare('SELECT category, value FROM video_tags WHERE video_id = ? ORDER BY category').all(video_id) as { category: string; value: string }[];
