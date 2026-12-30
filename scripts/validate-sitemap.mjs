import fs from 'node:fs';
import assert from 'node:assert/strict';
const base='https://programvalaszto.magyariskola.at';
const routes=['/','/hirlevel/','/foglalkozasok.html','/korosztalyok.html','/gyik.html','/csaladi-kozossegi-programok.html','/ai-knowledge.html','/gdpr-ai-trust.html','/de/','/en/','/de/programs.html','/en/programs.html'];
const xml=fs.readFileSync('sitemap.xml','utf8');
const rows=[...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(x=>{const loc=x[1].match(/<loc>([^<]+)<\/loc>/)?.[1];const lastmod=x[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];return {loc,lastmod};});
assert.equal(rows.length,routes.length,'Expected exactly 12 search-indexable HTML pages');
assert.deepEqual(rows.map(x=>x.loc).sort(),routes.map(x=>base+x).sort(),'Missing or unexpected canonical page');
for(const {loc,lastmod} of rows){
 assert(/^\d{4}-\d{2}-\d{2}$/.test(lastmod??''),'Invalid sitemap lastmod '+loc);
 const date=new Date(lastmod+'T00:00:00Z');assert(!Number.isNaN(date.valueOf())&&date.toISOString().slice(0,10)===lastmod&&date<=new Date(),'Invalid or future lastmod '+loc);
 const route=loc.slice(base.length);const file=route.endsWith('/')?route.slice(1)+'index.html':route.slice(1);
 const text=fs.readFileSync(file,'utf8');assert(text.includes('rel="canonical" href="'+loc+'"'),'Canonical mismatch '+loc);
 assert(!/<meta[^>]*name="robots"[^>]*content="[^"]*noindex/i.test(text),'Noindex page in search sitemap '+loc);
}
assert(!rows.some(x=>/\.(?:jsonld|json|txt)$/.test(x.loc)),'Machine files belong in existing discovery manifests, not the page sitemap');
assert(!rows.some(x=>x.loc.includes('ai-visibility-qa.html')||x.loc.includes('telapo-2026.html')),'Noindex/archival mailer unexpectedly in sitemap');
console.log('PASS: exact 12 canonical indexable HTML pages with valid lastmod; machine discovery preserved.');
