-- Phase 1 schema. Every later phase reads and writes these tables.
-- Times are ISO-8601 text in UTC. Money is USD.

CREATE TABLE brands (
  id        TEXT PRIMARY KEY,
  name      TEXT NOT NULL,
  character TEXT NOT NULL,
  platforms TEXT NOT NULL,              -- comma-separated: tiktok,youtube,instagram
  status    TEXT NOT NULL DEFAULT 'active'
);

CREATE TABLE concepts (
  id         TEXT PRIMARY KEY,
  title      TEXT NOT NULL,
  claims     TEXT NOT NULL DEFAULT '[]', -- JSON: [{id, claim, source, status}]
  difficulty INTEGER,
  status     TEXT NOT NULL DEFAULT 'idea'
);

CREATE TABLE formats (
  id           INTEGER PRIMARY KEY,
  version      INTEGER NOT NULL DEFAULT 1,
  name         TEXT NOT NULL,
  hook_pattern TEXT,
  structure    TEXT,
  length_band  TEXT,
  tier         TEXT,
  source_links TEXT NOT NULL DEFAULT '[]',
  status       TEXT NOT NULL DEFAULT 'seed' CHECK (status IN ('seed','follow-on','scale','closed')),
  UNIQUE (name, version)
);

-- Written before posting: hypothesis and pass rule are required.
CREATE TABLE experiments (
  id         INTEGER PRIMARY KEY,
  hypothesis TEXT NOT NULL,
  variable   TEXT NOT NULL,
  arms       TEXT NOT NULL,              -- JSON array of arm names
  pass_rule  TEXT NOT NULL,
  start_date TEXT NOT NULL,
  result     TEXT,
  conclusion TEXT
);

CREATE TABLE videos (
  id             INTEGER PRIMARY KEY,
  brand_id       TEXT NOT NULL REFERENCES brands(id),
  concept_id     TEXT REFERENCES concepts(id),
  format_id      INTEGER REFERENCES formats(id),
  experiment_id  INTEGER REFERENCES experiments(id),
  arm            TEXT,
  script         TEXT NOT NULL,          -- the script JSON as rendered
  model_versions TEXT NOT NULL DEFAULT '{}',
  prompt_version TEXT,
  file_path      TEXT NOT NULL,
  duration_s     REAL NOT NULL,
  created_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

-- Fixed tag vocabulary (from config/tags.json) and tags stored as rows against it.
CREATE TABLE tag_vocab (
  category TEXT NOT NULL,
  value    TEXT NOT NULL,
  PRIMARY KEY (category, value)
);

CREATE TABLE video_tags (
  video_id INTEGER NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  value    TEXT NOT NULL,
  PRIMARY KEY (video_id, category, value),
  FOREIGN KEY (category, value) REFERENCES tag_vocab(category, value)
);

CREATE TABLE approvals (
  video_id       INTEGER PRIMARY KEY REFERENCES videos(id),
  decision       TEXT NOT NULL CHECK (decision IN ('approved','rejected')),
  reason         TEXT,
  edited_caption TEXT,
  decided_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

CREATE TABLE posts (
  id        INTEGER PRIMARY KEY,
  video_id  INTEGER NOT NULL REFERENCES videos(id),
  platform  TEXT NOT NULL CHECK (platform IN ('tiktok','youtube','instagram')),
  url       TEXT,
  posted_at TEXT NOT NULL,
  ai_label  INTEGER NOT NULL DEFAULT 0 CHECK (ai_label IN (0,1)),
  UNIQUE (video_id, platform)
);

-- Metrics readings. Append-only: see triggers below.
CREATE TABLE snapshots (
  id               INTEGER PRIMARY KEY,
  post_id          INTEGER NOT NULL REFERENCES posts(id),
  age_band         TEXT NOT NULL CHECK (age_band IN ('1h','24h','72h','7d','30d')),
  views            INTEGER NOT NULL CHECK (views >= 0),
  three_sec_hold   REAL CHECK (three_sec_hold BETWEEN 0 AND 1),
  completion       REAL CHECK (completion BETWEEN 0 AND 1),
  shares           INTEGER NOT NULL DEFAULT 0,
  saves            INTEGER NOT NULL DEFAULT 0,
  follows          INTEGER NOT NULL DEFAULT 0,
  link_clicks      INTEGER NOT NULL DEFAULT 0,
  taken_at         TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

CREATE TRIGGER snapshots_no_update BEFORE UPDATE ON snapshots
BEGIN SELECT RAISE(ABORT, 'snapshots are append-only'); END;
CREATE TRIGGER snapshots_no_delete BEFORE DELETE ON snapshots
BEGIN SELECT RAISE(ABORT, 'snapshots are append-only'); END;

CREATE TABLE money (
  id        INTEGER PRIMARY KEY,
  kind      TEXT NOT NULL CHECK (kind IN ('cost','revenue')),
  amount    REAL NOT NULL CHECK (amount >= 0),
  video_id  INTEGER REFERENCES videos(id),
  format_id INTEGER REFERENCES formats(id),
  source    TEXT NOT NULL,               -- e.g. anthropic, voice, music, ad-revenue, affiliate
  date      TEXT NOT NULL
);

CREATE TABLE decisions (
  id       INTEGER PRIMARY KEY,
  subject  TEXT NOT NULL,
  action   TEXT NOT NULL,
  made_by  TEXT NOT NULL,
  evidence TEXT,
  date     TEXT NOT NULL
);

-- What the system currently believes. arm_a_count / arm_b_count are the number of videos
-- in each arm of the comparison behind the rule (e.g. with the tag / without it).
CREATE TABLE playbook_rules (
  id                  INTEGER PRIMARY KEY,
  rule                TEXT NOT NULL,
  tag_category        TEXT,
  tag_value           TEXT,
  supporting_count    INTEGER NOT NULL DEFAULT 0,
  contradicting_count INTEGER NOT NULL DEFAULT 0,
  arm_a_count         INTEGER NOT NULL DEFAULT 0,
  arm_b_count         INTEGER NOT NULL DEFAULT 0,
  confidence          TEXT NOT NULL DEFAULT 'lead' CHECK (confidence IN ('lead','low','medium','high')),
  last_tested         TEXT,
  expires             TEXT
);

-- No rule on fewer than ten videos per arm: below that it is stored as a lead, whatever the caller asked for.
CREATE TRIGGER rules_min_sample_insert AFTER INSERT ON playbook_rules
WHEN NEW.confidence <> 'lead' AND MIN(NEW.arm_a_count, NEW.arm_b_count) < 10
BEGIN UPDATE playbook_rules SET confidence = 'lead' WHERE id = NEW.id; END;
CREATE TRIGGER rules_min_sample_update AFTER UPDATE ON playbook_rules
WHEN NEW.confidence <> 'lead' AND MIN(NEW.arm_a_count, NEW.arm_b_count) < 10
BEGIN UPDATE playbook_rules SET confidence = 'lead' WHERE id = NEW.id; END;

CREATE TABLE runs (
  id         INTEGER PRIMARY KEY,
  agent      TEXT NOT NULL,
  input      TEXT,
  output_ref TEXT,
  tokens     INTEGER NOT NULL DEFAULT 0,
  cost       REAL NOT NULL DEFAULT 0,
  status     TEXT NOT NULL,
  started    TEXT NOT NULL,
  ended      TEXT
);

-- ---------------------------------------------------------------------------
-- video_performance: each video's latest metrics (summed over its posts, using each
-- post's most recent snapshot), its cost, revenue, and score.
-- score = log10(1 + views) minus the brand's median of the same, so 0 is a median video,
-- +0.301 is twice the median, +1 is ten times. Only videos with at least one snapshot are scored.
CREATE VIEW video_performance AS
WITH latest AS (
  SELECT s.*, ROW_NUMBER() OVER (PARTITION BY s.post_id ORDER BY s.taken_at DESC, s.id DESC) AS rn
  FROM snapshots s
),
per_video AS (
  SELECT p.video_id,
         SUM(l.views) AS views,
         SUM(l.views * l.three_sec_hold) / NULLIF(SUM(CASE WHEN l.three_sec_hold IS NOT NULL THEN l.views END), 0) AS three_sec_hold,
         SUM(l.views * l.completion) / NULLIF(SUM(CASE WHEN l.completion IS NOT NULL THEN l.views END), 0) AS completion,
         SUM(l.shares) AS shares, SUM(l.saves) AS saves, SUM(l.follows) AS follows, SUM(l.link_clicks) AS link_clicks,
         MAX(l.taken_at) AS measured_at
  FROM latest l JOIN posts p ON p.id = l.post_id
  WHERE l.rn = 1
  GROUP BY p.video_id
),
money_per_video AS (
  SELECT video_id,
         SUM(CASE WHEN kind = 'cost' THEN amount ELSE 0 END) AS cost,
         SUM(CASE WHEN kind = 'revenue' THEN amount ELSE 0 END) AS revenue
  FROM money WHERE video_id IS NOT NULL GROUP BY video_id
),
logged AS (
  SELECT v.id AS video_id, v.brand_id, v.concept_id, v.experiment_id, v.arm, v.created_at,
         pv.views, pv.three_sec_hold, pv.completion, pv.shares, pv.saves, pv.follows, pv.link_clicks, pv.measured_at,
         COALESCE(m.cost, 0) AS cost, COALESCE(m.revenue, 0) AS revenue,
         CASE WHEN pv.views IS NOT NULL THEN log10(1 + pv.views) END AS log_views
  FROM videos v
  LEFT JOIN per_video pv ON pv.video_id = v.id
  LEFT JOIN money_per_video m ON m.video_id = v.id
),
ranked AS (
  SELECT brand_id, log_views,
         ROW_NUMBER() OVER (PARTITION BY brand_id ORDER BY log_views) AS r,
         COUNT(*) OVER (PARTITION BY brand_id) AS n
  FROM logged WHERE log_views IS NOT NULL
),
brand_median AS (
  SELECT brand_id, AVG(log_views) AS median_log_views
  FROM ranked WHERE r IN ((n + 1) / 2, (n + 2) / 2)
  GROUP BY brand_id
)
SELECT l.video_id, l.brand_id, l.concept_id, l.experiment_id, l.arm, l.created_at, l.measured_at,
       l.views, l.three_sec_hold, l.completion, l.shares, l.saves, l.follows, l.link_clicks,
       l.cost, l.revenue, l.revenue - l.cost AS profit,
       l.log_views - bm.median_log_views AS score
FROM logged l LEFT JOIN brand_median bm ON bm.brand_id = l.brand_id;

-- tag_lift: for each tag, the median score of the videos carrying it, and how many there are.
-- A positive median_score means videos with this tag beat the brand median.
CREATE VIEW tag_lift AS
WITH scored AS (
  SELECT vt.category, vt.value, vp.brand_id, vp.score
  FROM video_tags vt JOIN video_performance vp ON vp.video_id = vt.video_id
  WHERE vp.score IS NOT NULL
),
ranked AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY brand_id, category, value ORDER BY score) AS r,
            COUNT(*) OVER (PARTITION BY brand_id, category, value) AS n
  FROM scored
)
SELECT brand_id, category, value, AVG(score) AS median_score, MAX(n) AS n
FROM ranked WHERE r IN ((n + 1) / 2, (n + 2) / 2)
GROUP BY brand_id, category, value;
