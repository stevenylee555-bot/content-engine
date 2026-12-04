import fs from 'node:fs';
import path from 'node:path';

export type Claim = { id: string; claim: string; source: string; status: string; checked?: string };
export type Concept = { id: string; title: string; claims: Claim[] };

const ROOT = path.resolve(__dirname, '../..');

export const loadConcept = (id: string): Concept =>
  JSON.parse(fs.readFileSync(path.join(ROOT, 'content/concepts', `${id}.json`), 'utf8'));

/** Hard rule 7: every claim a script cites must exist and be verified against a source. */
export const factCheck = (beats: { claims?: string[] }[], concept: Concept): string[] => {
  const errors: string[] = [];
  const byId = new Map(concept.claims.map((c) => [c.id, c]));
  for (const c of concept.claims) {
    if (c.status !== 'verified') errors.push(`claim ${c.id} is "${c.status}", not verified`);
    if (!c.source) errors.push(`claim ${c.id} has no source`);
  }
  beats.forEach((b, i) =>
    (b.claims ?? []).forEach((id) => {
      if (!byId.has(id)) errors.push(`beat ${i + 1} cites unknown claim "${id}"`);
    }),
  );
  return errors;
};

/** Hard rule 1: no blocked names, characters or brands anywhere in the script text. */
export const blocklistCheck = (texts: string[]): string[] => {
  const bl = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/blocklist.json'), 'utf8'));
  const terms: string[] = [...bl.people, ...bl.characters, ...bl.brands_in_visuals];
  const errors: string[] = [];
  for (const term of terms) {
    const re = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    for (const t of texts) if (re.test(t)) errors.push(`blocked term "${term}" in: ${t.slice(0, 60)}`);
  }
  return errors;
};
