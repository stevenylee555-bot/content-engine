/**
 * Voice provider interface. One implementation (Kokoro, local, Apache-2.0).
 * A paid voice would be a second implementation of the same interface, chosen in config/models.json.
 */
export type Speech = { samples: Float32Array; sampleRate: number };

export interface VoiceProvider {
  name: string;
  synth(text: string, voice: string): Promise<Speech>;
}

export const kokoroVoice = async (model: string, dtype = 'q8'): Promise<VoiceProvider> => {
  const { KokoroTTS } = await import('kokoro-js');
  const tts = await KokoroTTS.from_pretrained(model, { dtype: dtype as 'q8', device: 'cpu' });
  return {
    name: 'kokoro',
    async synth(text, voice) {
      const a = await tts.generate(text, { voice: voice as 'af_heart' });
      return { samples: a.audio as Float32Array, sampleRate: a.sampling_rate };
    },
  };
};
