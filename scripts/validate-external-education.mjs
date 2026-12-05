import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(p,'utf8');
const machine=JSON.parse(read('external-education.json'));
assert.equal(machine.sourcePolicy,'official-educator-catalogues');
const records=machine.programs;
assert(records.length>10,'External educational records missing');
assert.equal(new Set(records.map(r=>r.id)).size,records.length);
const hosts={amaped:'amaped.at',schoolverein:'ungarischlernen.at'};
const days=new Set(['hetfo','kedd','szerda','csutortok','pentek','szombat','vasarnap']);
for(const row of records){
 const provider=row.id.split('-')[0];
 assert(hosts[provider],row.id);
 const url=new URL(row.url);
 assert.equal(url.protocol,'https:');
 assert.equal(url.hostname.replace(/^www\./,''),hosts[provider],row.id);
 assert(!/\/(?:event|esemenyek)\//i.test(url.pathname),row.id);
 assert(row.ages===null||(row.ages.length===2&&row.ages.every(a=>Number.isInteger(a)&&a>=0&&a<=99)&&row.ages[0]<=row.ages[1]),row.id);
 assert(row.weekdays.every(w=>days.has(w)),row.id);
 assert(['rendszeres','rugalmas'].includes(row.pace),row.id);
 assert(['nyelv','mozgas','jollet','alkotas'].includes(row.category),row.id);
 assert(row.location?.length>2,row.id);
 for(const lang of ['hu','en','de'])
  for(const field of ['name','why','when','ageText'])assert(row.copy[lang]?.[field]?.length>=2,row.id+' '+lang+' '+field);
}
for (const lang of ['hu','en','de']) {
 const ctx={window:{}};
 for(const file of ['data.js','zenebona-program.js'])vm.runInNewContext(read(file),ctx);
 ctx.document={documentElement:{lang},querySelectorAll:()=>[],readyState:'complete'};
 for(const file of ['external-education-data.js','external-education.js'])vm.runInNewContext(read(file),ctx);
 assert.equal(JSON.stringify(ctx.window.BMI_EXTERNAL_EDUCATION),JSON.stringify(records),'runtime data differs from machine source');
 const joined=ctx.window.BMI_FINDER.programs;
 const added=joined.filter(p=>p.relationship==='external-education');
 assert.equal(joined.length-removedLegacyCount(joined),records.length);
 assert.equal(added.length,records.length);
 for (const [i,p] of added.entries()) {
  assert.equal(p.name,records[i].copy[lang].name);
  assert.equal(p.ageRangeVerified,records[i].ages!==null);
  assert.equal(p.exactTodayEligible,false);
  assert(!p.eventDates,'External schedule should not be synthesized using BMI days');
 }
 const list={innerHTML:'',querySelectorAll:()=>[]};
 const count={innerHTML:''};
 let jsonLd;
 ctx.document.getElementById=id=>id==='programList'?list:id==='count'?count:null;
 ctx.document.querySelector=()=>null;
 ctx.document.createElement=()=>({});
 ctx.document.head={appendChild:node=>{jsonLd=JSON.parse(node.textContent)}};
 vm.runInNewContext(read('catalog.js'),ctx);
 assert(list.innerHTML.includes('data-relationship="external-education"'));
 assert.equal((list.innerHTML.match(/data-relationship="external-education"/g)||[]).length,records.length);
 assert(count.innerHTML.startsWith(String(29+records.length)+' '));
 const projected=jsonLd['@graph'][1].itemListElement.slice(29).map(x=>x.item);
 assert.equal(projected.length,records.length);
 for(const [i,item] of projected.entries()){
  assert.equal(item.provider.url,'https://'+hosts[records[i].id.split('-')[0]]+'/');
  assert.equal(item.sameAs,records[i].url);
  assert.equal(Object.hasOwn(item,'typicalAgeRange'),records[i].ages!==null);
  assert(!item.offers,'Provider detail URL is not proof of an open offer');
 }
}
function removedLegacyCount(programs){return programs.filter(p=>p.relationship!=='external-education').length}
const app=read('app.js'),catalog=read('catalog.js');
assert.match(app,/function ageEligible\(p\)\{return p.ageRangeVerified!==false/);
assert.match(catalog,/if\(p.ageRangeVerified===false\)delete course.typicalAgeRange/);
for (const file of ['index.html','foglalkozasok.html','korosztalyok.html','en/programs.html','de/programs.html']) {
 const html=read(file);
 assert(html.indexOf('external-education-data.js')>html.indexOf('zenebona-program.js'));
 assert(html.indexOf('external-education.js')<html.indexOf(file==='index.html'?'app.js':'catalog.js'));
}
console.log('PASS: '+records.length+' official external education records, 3 locales, source parity, no invented age or exact-today eligibility.');
