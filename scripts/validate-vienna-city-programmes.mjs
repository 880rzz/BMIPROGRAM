import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=path=>fs.readFileSync(path,'utf8');
const model=JSON.parse(read('vienna-city-programmes.json'));
const dates=iso=>Date.parse(iso);
const collators=['hu-AT','en','de-AT'].map(locale=>new Intl.Collator(locale,{numeric:true}));
const labels=['Közelgő esemény','Upcoming event','Kommende Veranstaltung'];
const actions=['Esemény részletei','Event details','Veranstaltungsdetails'];
const eventsFiles=['index.html','en/index.html','de/index.html'];
const rows=Object.values(model.sections).flatMap(g=>g.rows);
const ids=rows.map(row=>row[0]);
assert.deepEqual(ids,['lernhilfe','kinderstimmen','musikschulen','tanz','talente','baeder','sport-fun','summer-city-camps','kinderaktiv','ferienspiel','buechereien']);
assert.equal(new Set(ids).size,rows.length);
for(const [id,org,url,names,desc] of rows){
 assert.match(url,/^https:\/\//);assert.ok(['www.wien.gv.at','www.vhs.at','www.interface-wien.at','wienxtra.at','buechereien.wien.gv.at'].includes(new URL(url).hostname),id);
 assert.ok(org&&names.length===3&&desc.length===3&&names.every(Boolean)&&desc.every(Boolean),id);
}
function esc(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function card(id,kind,url,name,body,label,action,group){
 return '<article class="item program-card catalogue-entry" id="'+esc(id)+'" data-relationship="'+kind+'"'+(group?' data-city-group="'+esc(group)+'"':'')+(kind==='upcoming-event'?' hidden':'')+'><h3><a href="'+esc(url)+'">'+name+'</a></h3><p class="sub">'+esc(label)+'</p>'+body+'<p class="card-action"><a href="'+esc(url)+'">'+esc(action)+'</a></p></article>';
}
let sourceIdentities;
function render(i){
 const grouped=Object.entries(model.sections).flatMap(([group,g])=>g.rows.map(([id,org,url,names,desc])=>({id:'city-'+id,kind:'city-programme',group,url,title:esc(names[i]),body:'<p>'+esc(desc[i])+'</p>',label:org+' · '+model.title[i],action:model.terms[i]})));
 const source=read(eventsFiles[i]);
 const events=[...source.matchAll(/<a class="hero-featured-item" href="(https:\/\/[^"]+)"(?: data-event-id="([a-z0-9-]+)")? hidden>\s*<span class="hero-featured-date">([^\n]+)<\/span>\s*<strong>([^<]+)<\/strong>\s*<span>([^<]+)<\/span>/g)].map(([,url,externalId,times,title,desc])=>{
  const authority=new URL(url);
  const localMatch=authority.hostname==='www.magyariskola.at'&&authority.pathname.match(/^\/event-details\/([a-z0-9-]+)$/);
  const providerId={'amaped.at':'amaped','ungarischlernen.at':'schoolverein'}[authority.hostname];
  const id=localMatch?localMatch[1]:externalId;
  assert.ok(localMatch?!externalId:providerId&&externalId?.startsWith(providerId+'-')&&authority.pathname!=='/',url);
  assert.ok(!authority.username&&!authority.password&&!authority.search&&!authority.hash,id);
  const slots=[...times.matchAll(/<time datetime="([^"]+)">([^<]+)<\/time>/g)];
  assert(slots.length&&slots.map(m=>m[0]).join('')===times,id);
  slots.forEach(([,iso])=>assert(Number.isFinite(dates(iso))&&/T\d\d:\d\d:\d\d[+-]\d\d:\d\d$/.test(iso),id));
  if(externalId)assert.ok(slots[0][1].startsWith(externalId.slice(-10)+'T'),id);
  return {id:'event-'+id,kind:'upcoming-event',url,title,body:'<p class="hero-featured-date">'+times+'</p><p>'+desc+'</p>',label:labels[i],action:actions[i]};
 });
 assert.equal(events.length,(source.match(/<a class="hero-featured-item"/g)||[]).length,eventsFiles[i]);
 const identity=events.map(({id,body})=>[id,[...body.matchAll(/datetime="([^"]+)"/g)].map(m=>m[1])]);
 if(i===0)sourceIdentities=identity;else assert.deepEqual(identity,sourceIdentities,eventsFiles[i]+': event dates across translations');
 const all=grouped.concat(events);
 assert.equal(new Set(all.map(x=>x.id)).size,all.length);
 all.sort((a,b)=>collators[i].compare(a.title,b.title));
 return '<!-- CATALOGUE-EXTRAS:START -->\n'+all.map(e=>card(e.id,e.kind,e.url,e.title,e.body,e.label,e.action,e.group)).join('\n')+'\n<!-- CATALOGUE-EXTRAS:END -->';
}
for(const [i,path] of model.files.entries()){
 const html=read(path);
 assert.equal(html.split('id="varosi-programok"').length-1,1,path);
 assert.ok(html.includes('href="#varosi-programok"'),path);
 assert.ok(html.indexOf('id="programList"')<html.indexOf('<!-- CATALOGUE-EXTRAS:START -->'),path);
 assert.ok(html.includes('data-filter="city-programme"')&&html.includes('data-filter="upcoming-event"'),path);
 if(process.argv.includes('--write'))fs.writeFileSync(path,html.replace(/<!-- CATALOGUE-EXTRAS:START -->[\s\S]*?<!-- CATALOGUE-EXTRAS:END -->/,render(i)));
 else assert.ok(html.includes(render(i)),path+': run node scripts/validate-vienna-city-programmes.mjs --write');
}
console.log('PASS: 11 Vienna city resources and their official destinations, featured-event source parity, all three catalogues');
