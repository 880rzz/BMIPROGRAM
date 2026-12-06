import assert from 'node:assert/strict';
import fs from 'node:fs';
function esc(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);}
function render(model,i){
 const sections=Object.entries(model.sections);
 return '<!-- CITY-PROGRAMMES:START -->\n<section class="section" id="varosi-programok" aria-labelledby="city-programmes-title"><div class="wrap">\n<div class="section-head"><h2 id="city-programmes-title">'+esc(model.title[i])+'</h2><p>'+esc(model.lead[i])+'</p></div>\n'+
 '<nav class="filters" aria-label="'+esc(model.title[i])+'">'+sections.map(([key,g])=>'<a class="fchip" href="#city-'+key+'">'+esc(g.labels[i])+'</a>').join('')+'</nav>\n'+
 sections.map(([key,g])=>'<section aria-labelledby="city-'+key+'"><h3 id="city-'+key+'">'+esc(g.labels[i])+'</h3>\n<div class="list">\n'+g.rows.map(([id,org,url,names,desc])=>'<article class="item" id="city-'+id+'"><h4>'+esc(names[i])+'</h4><p class="sub">'+esc(org)+'</p><p>'+esc(desc[i])+'</p><p class="card-action"><a href="'+esc(url)+'">'+esc(model.terms[i])+'</a></p></article>').join('\n')+'\n</div></section>').join('\n')+'\n</div></section>\n<!-- CITY-PROGRAMMES:END -->';
}

const model=JSON.parse(fs.readFileSync('vienna-city-programmes.json','utf8'));
const rows=Object.values(model.sections).flatMap(g=>g.rows);
const ids=rows.map(row=>row[0]);
assert.deepEqual(ids,['lernhilfe','kinderstimmen','musikschulen','tanz','talente','baeder','sport-fun','summer-city-camps','kinderaktiv','ferienspiel','buechereien']);
assert.equal(new Set(ids).size,rows.length);
for(const [id,org,url,names,desc] of rows){
 assert.match(url,/^https:\/\//);assert.ok(['www.wien.gv.at','www.vhs.at','www.interface-wien.at','wienxtra.at','buechereien.wien.gv.at'].includes(new URL(url).hostname),id);
 assert.ok(org&&names.length===3&&desc.length===3&&names.every(Boolean)&&desc.every(Boolean),id);
}
for(const [i,path] of model.files.entries()){
 const html=fs.readFileSync(path,'utf8');
 assert.equal(html.split('id="varosi-programok"').length-1,1,path);
 assert.ok(html.includes('href="#varosi-programok"'),path);
 assert.ok(html.includes(render(model,i)),path);
 assert.equal((html.match(/<article class="item" id="city-/g)||[]).length,11,path);
 assert.ok(html.indexOf('id="programList"')<html.indexOf('id="varosi-programok"'),path);
}
console.log('PASS: 11 Vienna city resources, all three locales, official destinations and separate catalog scope');
