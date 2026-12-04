/**
 * Data commands. Run `npm run data -- help` for the list.
 * The database file is data/engine.db (override with ENGINE_DB).
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { openDb } from '../data/db';
import {
  addMoney,
  addSnapshot,
  createExperiment,
  logVideo,
  recordApproval,
  recordPost,
  seedTagVocab,
  upsertBrand,
  upsertConcept,
  type AgeBand,
  type Platform,
} from '../data/queries';
import { weeklyReport } from '../data/report';

const ROOT = path.resolve(__dirname, '../..');
const readJson = (p: string) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const today = () => new Date().toISOString().slice(0, 10);

const HELP = `
npm run data -- <command> [options]

  init                               create the database, load tags, brands and concepts from config/ and content/
  experiment --hypothesis "..." --variable treatment --arms explainer,song,skit --pass-rule "..." [--start 2026-12-07]
  log-video  --script content/scripts/x.json --file out/x.mp4 [--experiment 1 --arm song] [--cost 0.12] [--brand glitch]
  approve    --video 1 [--reject --reason "..."] [--caption "..."]
  post       --video 1 --platform tiktok --url https://... [--posted 2026-12-08T15:00] [--no-ai-label]
  metrics    --post 1 --age 72h --views 1200 [--hold 0.62 --completion 0.41 --shares 3 --saves 5 --follows 8 --clicks 1]
  import     --csv metrics.csv        columns: post_id,age_band,views,three_sec_hold,completion,shares,saves,follows,link_clicks[,taken_at]
  money      --kind cost|revenue --amount 1.50 --source anthropic [--video 1] [--date 2026-12-08]
  report     [--week-ending 2026-12-13] [--brand glitch] [--out playbook/report-2026-12-13.md]
`;

const main = () => {
  const [cmd, ...rest] = process.argv.slice(2);
  const { values } = parseArgs({
    args: rest,
    strict: true,
    options: {
      reject: { type: 'boolean' },
      'no-ai-label': { type: 'boolean' },
      ...Object.fromEntries(
        ['hypothesis', 'variable', 'arms', 'pass-rule', 'start', 'script', 'file', 'experiment', 'arm', 'cost', 'brand', 'duration', 'video', 'reason', 'caption',
         'platform', 'url', 'posted', 'post', 'age', 'views', 'hold', 'completion', 'shares', 'saves', 'follows', 'clicks', 'csv', 'kind', 'amount', 'source',
         'date', 'week-ending', 'out'].map((k) => [k, { type: 'string' as const }]),
      ),
    },
  });
  const a = values as Record<string, string | boolean | undefined>;
  const s = (k: string) => (a[k] == null ? undefined : String(a[k]));
  const n = (k: string) => (a[k] == null ? undefined : Number(a[k]));
  const need = (k: string) => {
    const v = s(k);
    if (!v) throw new Error(`--${k} is required. See: npm run data -- help`);
    return v;
  };
  if (!cmd || cmd === 'help') return console.log(HELP);
  const db = openDb();

  switch (cmd) {
    case 'init': {
      seedTagVocab(db, readJson('config/tags.json'));
      for (const b of readJson('config/brand.json').brands) upsertBrand(db, b);
      for (const f of fs.readdirSync(path.join(ROOT, 'content/concepts')).filter((f) => f.endsWith('.json'))) {
        const c = readJson(`content/concepts/${f}`);
        upsertConcept(db, { id: c.id, title: c.title, claims: c.claims, difficulty: c.difficulty, status: c.status });
      }
      console.log('✓ database ready: tags, brands and concepts loaded');
      break;
    }
    case 'experiment': {
      const id = createExperiment(db, {
        hypothesis: need('hypothesis'),
        variable: need('variable'),
        arms: need('arms').split(','),
        pass_rule: need('pass-rule'),
        start_date: s('start') ?? today(),
      });
      console.log(`✓ experiment #${id}`);
      break;
    }
    case 'log-video': {
      const scriptPath = need('script');
      const script = JSON.parse(fs.readFileSync(scriptPath, 'utf8'));
      const file = need('file');
      const props = path.join(ROOT, 'out', script.id, 'props.json');
      const duration = fs.existsSync(props) ? JSON.parse(fs.readFileSync(props, 'utf8')).durationInSeconds : n('duration') ?? 60;
      const id = logVideo(db, {
        brand_id: s('brand') ?? 'glitch',
        concept_id: script.concept,
        experiment_id: n('experiment'),
        arm: s('arm'),
        script: JSON.stringify(script),
        model_versions: { voice: readJson('config/models.json').voice.model, render: 'remotion' },
        file_path: file,
        duration_s: duration,
        tags: script.tags ?? {},
      });
      if (n('cost')) addMoney(db, { kind: 'cost', amount: n('cost')!, video_id: id, source: 'production', date: today() });
      console.log(`✓ video #${id} logged (${script.id}, ${duration}s)`);
      break;
    }
    case 'approve': {
      const video = Number(need('video'));
      recordApproval(db, video, a.reject ? 'rejected' : 'approved', s('reason'), s('caption'));
      console.log(`✓ video #${video} ${a.reject ? 'rejected' : 'approved'}`);
      break;
    }
    case 'post': {
      const id = recordPost(db, {
        video_id: Number(need('video')),
        platform: need('platform') as Platform,
        url: s('url'),
        posted_at: s('posted') ?? new Date().toISOString(),
        ai_label: !a['no-ai-label'],
      });
      console.log(`✓ post #${id}`);
      break;
    }
    case 'metrics': {
      const id = addSnapshot(db, {
        post_id: Number(need('post')),
        age_band: need('age') as AgeBand,
        views: Number(need('views')),
        three_sec_hold: n('hold') ?? null,
        completion: n('completion') ?? null,
        shares: n('shares') ?? 0,
        saves: n('saves') ?? 0,
        follows: n('follows') ?? 0,
        link_clicks: n('clicks') ?? 0,
      });
      console.log(`✓ snapshot #${id}`);
      break;
    }
    case 'import': {
      const [header, ...lines] = fs.readFileSync(need('csv'), 'utf8').trim().split(/\r?\n/);
      const cols = header.split(',').map((c) => c.trim());
      const num = (v?: string) => (v == null || v === '' ? null : Number(v));
      const rows = lines.map((l) => Object.fromEntries(l.split(',').map((v, i) => [cols[i], v.trim()])));
      db.transaction(() => {
        for (const r of rows)
          addSnapshot(db, {
            post_id: Number(r.post_id),
            age_band: r.age_band as AgeBand,
            views: Number(r.views),
            three_sec_hold: num(r.three_sec_hold),
            completion: num(r.completion),
            shares: num(r.shares) ?? 0,
            saves: num(r.saves) ?? 0,
            follows: num(r.follows) ?? 0,
            link_clicks: num(r.link_clicks) ?? 0,
            taken_at: r.taken_at || undefined,
          });
      })();
      console.log(`✓ ${rows.length} snapshot(s) imported`);
      break;
    }
    case 'money': {
      const id = addMoney(db, { kind: need('kind') as 'cost' | 'revenue', amount: Number(need('amount')), source: need('source'), video_id: n('video'), date: s('date') ?? today() });
      console.log(`✓ money #${id}`);
      break;
    }
    case 'report': {
      const md = weeklyReport(db, { brand: s('brand') ?? 'glitch', weekEnding: s('week-ending') ?? today(), dailyCap: readJson('config/budgets.json').daily_generation_cap });
      if (s('out')) fs.writeFileSync(s('out')!, md);
      console.log(md);
      break;
    }
    default:
      throw new Error(`unknown command "${cmd}"${HELP}`);
  }
};

try {
  main();
} catch (e) {
  console.error(`✗ ${(e as Error).message}`);
  process.exit(1);
}
