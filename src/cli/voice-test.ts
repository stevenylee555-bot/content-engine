/**
 * Check that the local voice model runs acceptably on this machine, and write a sample per voice.
 *   npm run voice:test            -> out/voice/<voice>.wav and a speed report
 * "Acceptable" = faster than real time: a 60 s video's narration voices in under 60 s.
 */
import os from 'node:os';
import path from 'node:path';
import { kokoroVoice } from '../providers/voice';
import { writeWav } from '../pipeline/wav';

const LINE = "AI can't read. Not one single word. So what is it actually reading? Before the model sees your sentence, a tokenizer chops it into chunks called tokens.";
const VOICES = process.argv.slice(2).length ? process.argv.slice(2) : ['am_puck', 'af_heart', 'af_bella'];

const main = async () => {
  console.log(`machine: ${os.cpus().length} CPU cores (${os.cpus()[0]?.model}), ${Math.round(os.totalmem() / 1e9)} GB RAM`);
  let t = Date.now();
  const voice = await kokoroVoice('onnx-community/Kokoro-82M-v1.0-ONNX', 'q8');
  console.log(`model load: ${((Date.now() - t) / 1000).toFixed(1)} s (first run includes a ~90 MB download)`);
  for (const v of VOICES) {
    t = Date.now();
    const s = await voice.synth(LINE, v);
    const took = (Date.now() - t) / 1000;
    const len = s.samples.length / s.sampleRate;
    const file = path.join(__dirname, '../../out/voice', `${v}.wav`);
    writeWav(file, s.samples, s.sampleRate);
    console.log(`${v}: ${len.toFixed(1)} s of speech in ${took.toFixed(1)} s (${(len / took).toFixed(1)}x real time) -> out/voice/${v}.wav`);
  }
};

main().catch((e) => {
  console.error(`✗ voice test failed: ${e.message}`);
  process.exit(1);
});
