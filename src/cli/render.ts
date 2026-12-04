/**
 * Render one video from a script file.
 *
 *   npm run render -- content/scripts/tokens-explainer.json [--no-voice] [--frames]
 *
 * Output: out/<id>.mp4, plus out/<id>/frames/*.png review stills with --frames.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { loadScript, prepare, ROOT } from '../pipeline/prepare';
import { kokoroVoice, type VoiceProvider } from '../providers/voice';

const COMP = { explainer: 'Explainer', song: 'Song', skit: 'Skit' } as const;

const main = async () => {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith('--'));
  if (!file) throw new Error('usage: npm run render -- <script.json> [--no-voice] [--frames]');
  const script = loadScript(path.resolve(file));
  const models = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/models.json'), 'utf8'));
  const brand = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/brand.json'), 'utf8')).brands[0];

  let voice: VoiceProvider | undefined;
  if (script.treatment !== 'song' && !args.includes('--no-voice')) {
    try {
      voice = await kokoroVoice(models.voice.model, models.voice.dtype);
    } catch (e) {
      console.warn(`! voice model unavailable (${(e as Error).message.split('\n')[0]}); rendering with estimated timing`);
    }
  }

  const { props, warnings } = await prepare(script, voice, brand.voices);
  warnings.forEach((w) => console.warn(`! ${w}`));
  const outDir = path.join(ROOT, 'out');
  fs.mkdirSync(path.join(outDir, script.id), { recursive: true });
  const propsFile = path.join(outDir, script.id, 'props.json');
  fs.writeFileSync(propsFile, JSON.stringify(props, null, 2));

  const mp4 = path.join(outDir, `${script.id}.mp4`);
  console.log(`> rendering ${script.id} (${props.durationInSeconds}s, ${COMP[script.treatment]})`);
  execFileSync(
    'npx',
    ['remotion', 'render', 'src/render/index.ts', COMP[script.treatment], mp4, `--props=${propsFile}`, '--log=error',
      // Use an installed Chrome if one is given (needed where Remotion can't download its own).
      ...(process.env.REMOTION_BROWSER ? [`--browser-executable=${process.env.REMOTION_BROWSER}`] : [])],
    { cwd: ROOT, stdio: 'inherit' },
  );
  console.log(`✓ ${path.relative(ROOT, mp4)}`);

  if (args.includes('--frames')) {
    // One still every 4 seconds plus one at 1.5s (the hook), for checking on a phone-sized screen.
    const dir = path.join(outDir, script.id, 'frames');
    fs.mkdirSync(dir, { recursive: true });
    const times = [1.5, ...Array.from({ length: Math.floor(props.durationInSeconds / 4) }, (_, i) => (i + 1) * 4)];
    for (const t of times) {
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(t), '-i', mp4, '-frames:v', '1', '-vf', 'scale=540:-1', path.join(dir, `t${String(t).padStart(4, '0')}.png`)]);
    }
    console.log(`✓ ${times.length} review frames in ${path.relative(ROOT, dir)}`);
  }
};

main().catch((e) => {
  console.error(`✗ ${e.message}`);
  process.exit(1);
});
