import fs from 'node:fs';
import assert from 'node:assert/strict';

const SCHOOL = 'https://www.magyariskola.at/#organization';
const FEDERATION = 'https://www.kozpontiszovetseg.at/#organization';
const legacySchool = 'https://www.magyariskola.at/#' + 'school';
const files = [
  'index.html', 'en/index.html', 'de/index.html',
  'en/programs.html', 'de/programs.html',
  'korosztalyok.html', 'ai-knowledge.html', 'gdpr-ai-trust.html',
  'foglalkozasok.html', 'gyik.html', 'csaladi-kozossegi-programok.html',
  'entity.jsonld', 'ecosystem-positioning.json', 'knowledge-index.json',
  'ai-visibility-qa.jsonld', 'ai-visibility-qa.json',
  'family-community-discovery.json', 'program-catalog.jsonld',
  'semantic-model.json', 'programs.json', 'language-development-capabilities.json',
  'program-knowledge.jsonld', 'program-knowledge.json',
  'hungarian-language-education-snapshot.json',
  'ai.txt', 'llms-full.txt',
  'scripts/build-program-knowledge.mjs', 'scripts/audit-relationship-graph.mjs',
  'tools/strengthen-ai-discovery.py',
  '.github/workflows/generate-program-machine-data-20260902.yml',
  '.github/workflows/unify-school-schema-id-20260902.yml',
  '.github/workflows/unify-school-schema-id-fixed-20260902.yml',
  '.github/workflows/cleanup-bmi-entity-consistency-20260902.yml',
];
for (const name of files) {
  const content = fs.readFileSync(name, 'utf8');
  // Historical school URI is allowed only as a sameAs alias, never an entity @id or relation target.
  const nonAliasContent = content.replace(/(?:['"]sameAs['"]|\bsameAs)\s*:\s*\[[^\]]*\]/g, '');
  assert(!nonAliasContent.includes(legacySchool), 'Legacy BMI school id outside its sameAs alias remains in ' + name);
}
for (const name of files.filter(f => /\.(json|jsonld)$/.test(f))) {
  JSON.parse(fs.readFileSync(name, 'utf8'));
}
const graph = JSON.parse(fs.readFileSync('entity.jsonld', 'utf8'))['@graph'];
assert.equal(graph.filter(x => x['@id'] === SCHOOL).length, 1, 'BMI entity should have one stable @id');
assert(graph.find(x=>x['@id']===SCHOOL)?.sameAs?.includes(legacySchool), 'Historical ID retained only as sameAs alias');
assert(graph.find(x=>x['@id']===SCHOOL)?.sameAs?.includes('https://www.wikidata.org/wiki/Q141274560'), 'Canonical Wikidata ID missing');
assert(graph.find(x => x['@id'] === SCHOOL)?.parentOrganization?.['@id'] === FEDERATION,
  'The real parent organization must remain separate and linked');
const programs = JSON.parse(fs.readFileSync('programs.json', 'utf8'));
assert.equal(programs.identity.school.id, SCHOOL);
assert.equal(programs.programs.length, 31, 'Preserve 29 live programs and 2 independently published event programs');
assert.equal(new Set(programs.programs.map(x=>x.id)).size, 31, 'Program IDs must be unique');
for (const id of ['oromzene', 'hangolodj-onmagadra-zeneterapia-2026-11-29',
                  'kicsi-svung-narnia-nyomaban-2026-12-06']) {
  assert(programs.programs.some(p => p.id === id), 'Published core or event item missing: ' + id);
}
const catalog = JSON.parse(fs.readFileSync('program-catalog.jsonld','utf8'));
assert(catalog['@graph'].some(x=>x['@id']===SCHOOL), 'Generated program catalog must reference canonical BMI ID');
for (const path of ['index.html','en/index.html','de/index.html']) {
  const text = fs.readFileSync(path, 'utf8');
  assert(text.includes(SCHOOL), 'Missing BMI identity in language homepage: ' + path);
}
for (const path of ['.github/workflows/unify-school-schema-id-20260902.yml',
 '.github/workflows/unify-school-schema-id-fixed-20260902.yml',
 '.github/workflows/cleanup-bmi-entity-consistency-20260902.yml']) {
  const text = fs.readFileSync(path, 'utf8');
  assert(!text.includes('git push') && !text.includes('contents: write'),
    'Historical schema workflow can still mutate main: ' + path);
}
console.log('PASS: BMI canonical @id stable across HU/EN/DE and 31 programs (29 core + 2 events).');
