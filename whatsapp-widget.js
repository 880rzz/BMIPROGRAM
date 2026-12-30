(function(){
'use strict';
var ID='bmi-language-widget',PANEL_ID='bmi-language-panel',STYLE_ID='bmi-language-widget-style';
var donationLocale=(document.documentElement.lang||'hu').toLowerCase().split('-')[0];
var donationLabels={"hu":"Támogassa az iskolát","de":"Unterstützen Sie die Schule","en":"Support the school"},donationNotes={"hu":"Önkéntes, egyszeri támogatás felnőtteknek.","de":"Freiwillige einmalige Spende für Erwachsene.","en":"Voluntary, one-time donation for adults."};
var donationMarkup='<div class="bmi-donation"><a class="bmi-donation-link" href="https://www.magyariskola.at/donate">'+(donationLabels[donationLocale]||donationLabels.hu)+'</a><small class="bmi-donation-note">'+(donationNotes[donationLocale]||donationNotes.hu)+'</small></div>';
var LANDING='https://www.magyariskola.at/magyar-nyelv-oktatás-bécs';
var scriptUrl=document.currentScript&&document.currentScript.src;
var ownPrograms=[
 {id:'schweden-1',day:'szombat',place:'Bécs 1. kerület · Schwedenplatz',name:'Magyar nyelv · 1. csoport',age:'6–10 év',when:'Szombat 10:00–12:00',url:'https://www.magyariskola.at/event-details/magyarnyelv-schwedenplatz-1'},
 {id:'schweden-2',day:'szombat',place:'Bécs 1. kerület · Schwedenplatz',name:'Magyar nyelv · 2. csoport',age:'10–14 év',when:'Kéthetente szombat 12:00–14:00',url:'https://www.magyariskola.at/event-details/magyarnyelv-schwedenplatz-2'},
 {id:'aspern',day:'kedd',place:'Bécs · Aspern',name:'Magyar nyelv · Aspern',age:'6–10 év',when:'Kedd 15:30–17:00',url:'https://www.magyariskola.at/event-details/magyaroktatas-kedd-2026'},
 {id:'seestadt',day:'szerda',place:'Bécs · Seestadt',name:'Magyar nyelv · Seestadt',age:'6–10 év',when:'Szerda 16:00–17:30',url:'https://www.magyariskola.at/event-details/magyarnyelv-szerda-2026'},
 {id:'iskola-baden',day:'kedd',place:'Baden',name:'Magyar Iskola Badenben',age:'7–8 év · 1–2. osztály',when:'Kedd 16:00–17:30',url:'https://www.magyariskola.at/event-details/iskolabaden-2026'}
].map(function(row){row.provider='bmi';return row});
var providers={bmi:'Bécsi Magyar Iskola',amaped:'AMAPED',schoolverein:'Bécsi Magyar Iskolaegyesület · Wiener Ungarischer Schulverein'};
var days={hetfo:'Hétfő',kedd:'Kedd',szerda:'Szerda',csutortok:'Csütörtök',pentek:'Péntek',szombat:'Szombat',vasarnap:'Vasárnap',egyeztetendo:'Egyeztetendő'};
var schoolBase='https://ungarischlernen.at';
var schoolAnnouncements=schoolBase+'/index.php?lang=hu';
var schoolMotherTongue=schoolBase+'/content/menu_108/magyar-anyanyelvi-oktatas-honismeret';
var schoolHungarianCourses=schoolBase+'/news/1/magyar-tanfolyamok';
var schoolContact=schoolBase+'/content/kapcs_mail/kontakte';
var schoolVenue='Bécs 2. kerület · Hollandstraße';
var schoolPrograms=[
 {id:'iskola-1-4',day:'hetfo',name:'Magyar anyanyelvi oktatás és honismeret',age:'1–4. osztály',when:'Hétfő 16:00–17:30',url:schoolMotherTongue},
 {id:'ovi-anyanyelv',day:'szerda',name:'Óvodás anyanyelvi és zenei foglalkozás',age:'3–6 év',when:'Szerda 16:00–17:30',url:schoolAnnouncements},
 {id:'kezdok-gyerek',day:'csutortok',name:'Magyar mint idegen nyelv · kezdő gyerekcsoport',when:'Csütörtök 16:15–17:45 a 2026/27-es őszi félévben; az új indulást ellenőrizd a szervezőnél.',url:schoolHungarianCourses},
 {id:'egyeni-magyar',day:'egyeztetendo',name:'Egyéni magyaróra',when:'Előzetes időpont-egyeztetéssel.',url:schoolHungarianCourses},
 {id:'online-8',place:'Online',day:'hetfo',name:'Magyar anyanyelvi oktatás',age:'8. osztály',when:'Hétfő 17:30–19:00',url:schoolMotherTongue},
 {id:'online-6',place:'Online',day:'kedd',name:'Magyar anyanyelvi oktatás',age:'6. osztály',when:'Kedd 17:00–18:30',url:schoolMotherTongue},
 {id:'online-7',place:'Online',day:'szerda',name:'Magyar anyanyelvi oktatás',age:'7. osztály',when:'Szerda 18:00–19:30',url:schoolMotherTongue},
 {id:'online-10',place:'Online',day:'szerda',name:'Magyar anyanyelvi oktatás',age:'10. osztály',when:'Szerda 17:30; a befejezési idő eltér a közzétett órarendekben.',url:schoolContact},
 {id:'online-egyeztetendo',place:'Online',day:'egyeztetendo',name:'Magyar anyanyelvi oktatás',age:'5., 9., 11. és 12. osztály',when:'A közzétett órarendek eltérnek; a pontos napot és időt az Iskolaegyesület erősíti meg.',url:schoolContact}
].map(function(row){row.id='schoolverein-'+row.id;row.provider='schoolverein';if(!row.place){row.place=schoolVenue;row.address='Hollandstraße 4, 1020 Wien'}return row});
function getAmapedPrograms(rows){
 return rows.filter(function(row){return /^amaped-(?:iskola|ovi)-/.test(row.id)&&row.copy&&row.copy.hu}).map(function(row){
  var center=row.location.indexOf('Mariahilfer Straße')!==-1;
  var place=center?'Bécs 6. kerület · Mariahilfer Straße':row.location.replace(/^(.+), Wien$/,'Bécs · $1');
  return {id:row.id,provider:'amaped',day:row.weekdays[0]||'egyeztetendo',place:place,address:row.routeLocation||'',name:row.copy.hu.name.split(' · ')[0],age:row.ages?row.ages.join('–')+' év':'',when:row.copy.hu.when,url:row.url};
 }).concat([{
  id:'amaped-iskola-2-egyeztetendo',provider:'amaped',day:'egyeztetendo',place:'Bécs 6. kerület · Mariahilfer Straße',
  address:'Mariahilfer Straße 1C, 1060 Wien',name:'Magyar iskola: 2. osztály',
  when:'A tanfolyami lista és a kapcsolt adatlap eltér; az órarendet az AMAPED erősíti meg.',url:'https://amaped.at/kapcsolat/'
 }]);
}
var fav=document.querySelector('link[rel="icon"]');if(!fav){fav=document.createElement('link');fav.rel='icon';document.head.appendChild(fav)}fav.type='image/svg+xml';fav.href='bmi-jubilee-green-gold.svg';fav.sizes='any';
var style=document.getElementById(STYLE_ID);if(!style){style=document.createElement('style');style.id=STYLE_ID;style.textContent=''
+'#'+ID+'{position:fixed!important;right:max(18px,env(safe-area-inset-right))!important;bottom:max(18px,env(safe-area-inset-bottom))!important;z-index:2147483000!important;display:flex!important;align-items:center!important;gap:10px!important;height:58px!important;padding:0 17px 0 12px!important;border:1px solid rgba(0,0,0,.10)!important;border-radius:999px!important;background:rgba(255,255,255,.95)!important;backdrop-filter:saturate(180%) blur(18px)!important;-webkit-backdrop-filter:saturate(180%) blur(18px)!important;color:#111!important;box-shadow:0 10px 30px rgba(0,0,0,.14)!important;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",Arial,sans-serif!important;font-size:14px!important;font-weight:680!important;letter-spacing:-.01em!important;cursor:pointer!important;transition:transform .18s ease,box-shadow .18s ease!important}'
+'#'+ID+':hover,#'+ID+':focus-visible{transform:translateY(-2px)!important;box-shadow:0 14px 36px rgba(0,0,0,.19)!important;outline:none!important}'
+'#'+ID+' .bmi-lang-icon{display:grid!important;place-items:center!important;width:36px!important;height:36px!important;flex:0 0 36px!important;border-radius:50%!important;background:linear-gradient(135deg,#ef476f,#ffd166 43%,#06d6a0 72%,#118ab2)!important;color:#fff!important;font-size:18px!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.45)!important}'
+'#'+ID+' .bmi-lang-label{display:block!important;text-align:left!important;white-space:nowrap!important}#'+ID+' .bmi-lang-label small{display:block!important;margin-top:3px!important;color:#6e6e73!important;font-size:11px!important;font-weight:520!important}'
+'#'+PANEL_ID+'{position:fixed!important;right:max(18px,env(safe-area-inset-right))!important;bottom:88px!important;z-index:2147482999!important;width:min(440px,calc(100vw - 28px))!important;max-height:min(650px,calc(100vh - 125px))!important;overflow:auto!important;padding:18px!important;border:1px solid rgba(0,0,0,.09)!important;border-radius:24px!important;background:rgba(255,255,255,.98)!important;backdrop-filter:saturate(180%) blur(24px)!important;-webkit-backdrop-filter:saturate(180%) blur(24px)!important;box-shadow:0 24px 70px rgba(0,0,0,.20)!important;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",Arial,sans-serif!important;color:#111!important;opacity:0!important;visibility:hidden!important;transform:translateY(10px) scale(.985)!important;transform-origin:bottom right!important;transition:opacity .16s ease,transform .16s ease!important}'
+'#'+PANEL_ID+'.open{opacity:1!important;visibility:visible!important;transform:translateY(0) scale(1)!important}'
+'#'+PANEL_ID+' .bmi-lang-head{display:flex!important;align-items:flex-start!important;justify-content:space-between!important;gap:14px!important;margin-bottom:12px!important}#'+PANEL_ID+' h2{margin:0!important;font-size:21px!important;line-height:1.12!important;letter-spacing:-.035em!important}#'+PANEL_ID+' .bmi-lang-intro{margin:6px 0 0!important;color:#6e6e73!important;font-size:13px!important;line-height:1.42!important}'
+'#'+PANEL_ID+' .bmi-lang-close{appearance:none!important;border:0!important;background:#f2f2f7!important;color:#333!important;width:32px!important;height:32px!important;border-radius:50%!important;font-size:20px!important;line-height:1!important;cursor:pointer!important;flex:0 0 32px!important}'
+'#'+PANEL_ID+' .bmi-place{margin-top:13px!important}#'+PANEL_ID+' .bmi-place-title{margin:0 0 7px!important;font-size:11.5px!important;font-weight:780!important;letter-spacing:.045em!important;text-transform:uppercase!important;color:#59595f!important}'
+'#'+PANEL_ID+' .bmi-lang-entry{display:grid!important;grid-template-columns:1fr auto!important;gap:5px 12px!important;padding:11px 12px!important;margin:0 0 7px!important;border:1px solid rgba(0,0,0,.075)!important;border-radius:15px!important;background:#fff!important;color:#111!important;text-decoration:none!important;transition:background .14s ease,transform .14s ease,border-color .14s ease!important}#'+PANEL_ID+' .bmi-lang-entry:hover,#'+PANEL_ID+' .bmi-lang-entry:focus-visible{background:#f7f7f8!important;border-color:rgba(0,0,0,.14)!important;transform:translateY(-1px)!important;outline:none!important}'
+'#'+PANEL_ID+' .bmi-lang-entry b{font-size:13.5px!important;line-height:1.28!important;font-weight:690!important}#'+PANEL_ID+' .bmi-lang-entry .age{font-size:12px!important;font-weight:740!important;color:#0066cc!important;white-space:nowrap!important}#'+PANEL_ID+' .bmi-lang-entry .meta{grid-column:1/-1!important;color:#6e6e73!important;font-size:11.5px!important;line-height:1.35!important}'
+'#'+PANEL_ID+' .bmi-lang-actions{display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px!important;margin-top:13px!important}#'+PANEL_ID+' .bmi-lang-action{display:flex!important;align-items:center!important;justify-content:center!important;min-height:42px!important;padding:0 10px!important;border-radius:13px!important;background:#111!important;color:#fff!important;text-decoration:none!important;text-align:center!important;font-size:12.5px!important;font-weight:680!important}#'+PANEL_ID+' .bmi-lang-action.secondary{background:#f2f2f7!important;color:#111!important}'
+'#'+PANEL_ID+'{box-sizing:border-box!important;max-width:calc(100vw - 24px)!important}'
+'@supports(height:100dvh){#'+PANEL_ID+'{max-height:min(650px,calc(100dvh - 110px - env(safe-area-inset-bottom)))!important}}'
+'#'+PANEL_ID+' .bmi-lang-modes{display:flex!important;flex-wrap:wrap!important;gap:4px 12px!important;margin:0 0 12px!important;padding:0!important;border:0!important;min-width:0!important}'
+'#'+PANEL_ID+' .bmi-lang-modes legend{font-size:12px!important;font-weight:650!important;margin-bottom:2px!important}'
+'#'+PANEL_ID+' .bmi-lang-modes label{display:flex!important;align-items:center!important;gap:5px!important;min-height:44px!important;font-size:13px!important;cursor:pointer!important}'
+'#'+PANEL_ID+' .bmi-lang-modes input{margin:0!important;accent-color:#005db8!important}'
+'#'+PANEL_ID+' .bmi-place{margin:0!important;border-top:1px solid #e4e6eb!important}'
+'#'+PANEL_ID+' .bmi-place:last-child{border-bottom:1px solid #e4e6eb!important}'
+'#'+PANEL_ID+' .bmi-place-title{display:flex!important;align-items:center!important;gap:9px!important;min-height:44px!important;margin:0!important;padding:5px 2px!important;cursor:pointer!important;list-style:none!important;color:#232a35!important;font-size:13px!important;letter-spacing:normal!important;text-transform:none!important}'
+'#'+PANEL_ID+' .bmi-place-title::-webkit-details-marker{display:none!important}'
+'#'+PANEL_ID+' .bmi-place-title::before{content:"";width:6px;height:6px;flex:0 0 6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:rotate(-45deg)}'
+'#'+PANEL_ID+' details[open]>.bmi-place-title::before{transform:rotate(45deg)}'
+'#'+PANEL_ID+' .bmi-lang-count{margin-left:auto!important;color:#515861!important;font-size:12px!important;font-variant-numeric:tabular-nums!important}'
+'#'+PANEL_ID+' .bmi-lang-entry{grid-template-columns:minmax(0,1fr) auto!important;overflow-wrap:anywhere!important}'
+'#'+PANEL_ID+' .bmi-lang-provider{grid-column:1/-1!important;font-size:11.5px!important;font-weight:650!important;color:#4f5765!important}'
+'#'+PANEL_ID+' .bmi-lang-entry .age{white-space:normal!important;text-align:right!important;max-width:11ch!important}'
+'#'+PANEL_ID+' .bmi-lang-sources,#'+PANEL_ID+' .bmi-lang-note{font-size:12px!important;line-height:1.45!important;color:#515861!important;margin:10px 0 0!important}'
+'#'+PANEL_ID+' .bmi-lang-note:empty{margin:0!important}'
+'#'+PANEL_ID+' .bmi-lang-sources a{color:#0056a6!important;text-decoration:underline!important}'
+'#'+PANEL_ID+' :is(a,button,input,summary):focus-visible,#'+ID+':focus-visible{outline:2px solid #0056a6!important;outline-offset:2px!important}'
+'#'+PANEL_ID+' .bmi-lang-close{width:44px!important;height:44px!important;flex-basis:44px!important}'
+'@media(prefers-reduced-motion:reduce){#'+ID+',#'+PANEL_ID+',#'+PANEL_ID+' .bmi-lang-entry{transition:none!important}}'
+'#'+PANEL_ID+' .bmi-donation{margin-top:13px!important;border-top:1px solid #e4e6eb!important;padding:4px 0 0!important}#'+PANEL_ID+' .bmi-donation-link{display:flex!important;align-items:center!important;min-height:44px!important;color:#285645!important;font-size:13px!important;font-weight:650!important;text-decoration:underline!important}#'+PANEL_ID+' .bmi-donation-note{display:block!important;color:#515861!important;font-size:12px!important;line-height:1.45!important;margin-bottom:3px!important}'
+'@media(max-width:720px){#'+ID+'{right:max(12px,env(safe-area-inset-right))!important;bottom:max(12px,env(safe-area-inset-bottom))!important;width:62px!important;height:62px!important;padding:0!important;justify-content:center!important;border-radius:50%!important}#'+ID+' .bmi-lang-icon{width:42px!important;height:42px!important;flex-basis:42px!important;font-size:20px!important}#'+ID+' .bmi-lang-label{position:absolute!important;width:1px!important;height:1px!important;margin:-1px!important;overflow:hidden!important;clip-path:inset(50%)!important;white-space:nowrap!important}#'+PANEL_ID+'{left:12px!important;right:12px!important;bottom:86px!important;width:auto!important;max-height:calc(100vh - 110px)!important;max-height:calc(100dvh - 110px - env(safe-area-inset-bottom))!important;border-radius:22px!important;padding:16px!important;transform-origin:bottom center!important}#'+PANEL_ID+' .bmi-lang-actions{grid-template-columns:1fr!important}}';document.head.appendChild(style)}

var heroStyle=document.getElementById('bmi-hero-original-logo-style');if(!heroStyle){heroStyle=document.createElement('style');heroStyle.id='bmi-hero-original-logo-style';heroStyle.textContent='.hero-mark{position:relative!important;display:flex!important;align-items:center!important;justify-content:flex-start!important;visibility:visible!important;opacity:1!important;flex:0 0 150px!important;width:150px!important;min-width:150px!important;min-height:118px!important;overflow:visible!important}.hero-mark>img{display:block!important;visibility:visible!important;opacity:1!important;width:150px!important;height:150px!important;max-width:150px!important;max-height:150px!important;object-fit:contain!important;object-position:left center!important;filter:none!important;transform:none!important}.bmi-hero-wordmark{position:absolute!important;width:1px!important;height:1px!important;margin:-1px!important;padding:0!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;clip-path:inset(50%)!important;white-space:nowrap!important}@media(max-width:720px){.hero-mark{flex-basis:116px!important;width:116px!important;min-width:116px!important;min-height:116px!important}.hero-mark>img{width:116px!important;height:116px!important;max-width:116px!important;max-height:116px!important}}@media(max-width:390px){.hero-mark{flex-basis:104px!important;width:104px!important;min-width:104px!important}.hero-mark>img{width:104px!important;height:104px!important;max-width:104px!important;max-height:104px!important}}';document.head.appendChild(heroStyle)}
document.querySelectorAll('.hero-mark').forEach(function(mark){var img=mark.querySelector('img');if(img){img.src='bmi-jubilee-green-gold.svg';img.alt='Bécsi Magyar Iskola – zöld-arany jubileumi logó, 1987–2027';img.removeAttribute('width');img.removeAttribute('height')}if(!mark.querySelector('.bmi-hero-wordmark')){var w=document.createElement('span');w.className='bmi-hero-wordmark';w.setAttribute('aria-hidden','true');w.textContent='BMI';mark.appendChild(w)}});
var trustCopy='<strong>Privát működés, opcionális térképes és pontos útvonal-hozzájárulással.</strong> A Google Analytics csak külön hozzájárulás után töltődik be az aktuális oldalmegnyitásra; elutasításkor nincs analitikai kérés vagy süti. Reklámpixelt és tartós böngészőtárhelyet nem használunk. Alapállapotban a választásaid, életkorod, beírt címed és helyadatod nem kerül harmadik félhez. A Távolság lépésben külön jelölőnégyzettel engedélyezheted a pontos címjavaslatokat, térképet és pontosabb menetidő-számítást. Csak ekkor továbbítható a cím vagy koordináta, a választott közlekedési mód és a foglalkozás időpontja a geokódoláshoz, térképhez és útvonaltervezéshez szükséges mértékben Photon/Komoot, OpenStreetMap és – ha konfigurálva van – Google Maps Platform Routes szolgáltatásoknak. Életkor, igények vagy más keresési profiladat nem kerül ezekhez a szolgáltatókhoz. A hozzájárulás kizárólag az aktuális oldalmegnyitásig él, nem tároljuk. Külső programoldal, Google Maps vagy Apple Maps csak külön kattintásra nyílik meg; onnantól az adott szolgáltató saját adatkezelése érvényes.';
document.querySelectorAll('.footer-trust p').forEach(function(p){p.innerHTML=trustCopy});

var old=document.querySelector('.whatsapp-community');if(old)old.remove();var oldWidget=document.getElementById('bmi-whatsapp-widget');if(oldWidget)oldWidget.remove();
var btn=document.getElementById(ID);if(!btn){btn=document.createElement('button');btn.id=ID;btn.type='button';document.body.appendChild(btn)}
btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls',PANEL_ID);btn.setAttribute('aria-label','Magyar nyelvű oktatás gyorsmenü megnyitása');btn.innerHTML='<span class="bmi-lang-icon" aria-hidden="true">A</span><span class="bmi-lang-label">Magyar nyelvű oktatás<small>Helyszínek és napok</small></span>';
var panel=document.getElementById(PANEL_ID);if(!panel){panel=document.createElement('section');panel.id=PANEL_ID;panel.setAttribute('aria-labelledby',PANEL_ID+'-heading');document.body.appendChild(panel)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

panel.innerHTML='<div class="bmi-lang-head"><div><h2 id="'+PANEL_ID+'-heading">Magyar nyelvű oktatás</h2><p class="bmi-lang-intro">Gyermekeknek szóló magyar nyelvi csoportok a 2026/27-es tanévben. A részvételt és a pontos órarendet a szervezőnél ellenőrizd.</p></div><button class="bmi-lang-close" type="button" aria-label="Bezárás">×</button></div>'
 +'<fieldset class="bmi-lang-modes"><legend>Csoportok rendezése</legend><label><input type="radio" name="bmi-language-mode" value="place" checked> Helyszín szerint</label><label><input type="radio" name="bmi-language-mode" value="day"> Nap szerint</label></fieldset>'
 +'<div class="bmi-lang-groups"></div><p class="bmi-lang-note" role="status"></p>'
 +'<div class="bmi-lang-actions"><a class="bmi-lang-action" href="'+LANDING+'" target="_blank" rel="noopener">A BMI nyelvi képzései</a><a class="bmi-lang-action secondary" href="foglalkozasok.html">Minden foglalkozás</a></div>'
 +donationMarkup
 +'<p class="bmi-lang-sources">Szervezői tájékoztatók: <a href="https://amaped.at/tanfolyamok/" target="_blank" rel="noopener">AMAPED</a> · <a href="'+schoolAnnouncements+'" target="_blank" rel="noopener">Bécsi Magyar Iskolaegyesület</a></p>';
var groups=panel.querySelector('.bmi-lang-groups'),note=panel.querySelector('.bmi-lang-note');
var mode='place',amapedRows=[],needsSource=!Array.isArray(window.BMI_EXTERNAL_EDUCATION),sourceLoading=false;
if(!needsSource) amapedRows=getAmapedPrograms(window.BMI_EXTERNAL_EDUCATION);

function groupKey(row){return mode==='place'?row.place:row.day}
function renderGroups(){
 var previouslyOpen=new Set(Array.from(groups.querySelectorAll('details[open]')).map(function(el){return el.dataset.group}));
 var focus=document.activeElement,focusGroup=groups.contains(focus)&&focus.closest('details'),focusProgram=focusGroup&&focus.dataset.program;
 var rows=ownPrograms.concat(amapedRows,schoolPrograms);
 var keys=Array.from(new Set(rows.map(groupKey)));
 if(mode==='day')keys=Object.keys(days).filter(function(key){return keys.indexOf(key)!==-1});
 else keys.sort(function(a,b){if(a===b)return 0;if(a==='Online')return 1;if(b==='Online')return -1;return a.localeCompare(b,'hu')});
 groups.innerHTML=keys.map(function(key){
  var members=rows.filter(function(row){return groupKey(row)===key});
  return '<details class="bmi-place" data-group="'+esc(key)+'"'+(previouslyOpen.has(key)?' open':'')+'>'
   +'<summary class="bmi-place-title"><span>'+esc(mode==='place'?key:days[key])+'</span><span class="bmi-lang-count" aria-label="'+members.length+' csoport">'+members.length+'</span></summary>'
   +'<div class="bmi-lang-list">'+members.map(function(row){
    return '<a class="bmi-lang-entry'+(row.provider==='bmi'?' bmi-lang-program':'')+'" data-provider="'+esc(row.provider)+'" data-program="'+esc(row.id)+'" href="'+esc(row.url)+'" target="_blank" rel="noopener">'
     +'<span class="bmi-lang-provider">'+esc(providers[row.provider])+'</span><b>'+esc(row.name)+'</b>'
     +(row.age?'<span class="age">'+esc(row.age)+'</span>':'')
     +'<span class="meta">'+esc(mode==='day'?row.place+(row.address?' · '+row.address:'')+' · '+row.when:row.when+(row.address?' · '+row.address:''))+'</span></a>';
   }).join('')+'</div></details>';
 }).join('');
 if(focusGroup){
  var rebuilt=Array.from(groups.querySelectorAll('details')).find(function(el){return el.dataset.group===focusGroup.dataset.group});
  if(rebuilt){
   var target=focusProgram&&Array.from(rebuilt.querySelectorAll('a')).find(function(el){return el.dataset.program===focusProgram});
   (target||rebuilt.querySelector('summary')).focus({preventScroll:true});
  }
 }
}
renderGroups();
panel.querySelector('.bmi-lang-modes').addEventListener('change',function(e){
 if(e.target.value!=='day'&&e.target.value!=='place')return;
 mode=e.target.value;renderGroups();
});
function loadSource(){
 if(!needsSource||sourceLoading)return;
 sourceLoading=true;note.textContent='Az AMAPED órarendje betöltés alatt.';
 var url=new URL('external-education.json',scriptUrl||document.baseURI);
 fetch(url,{credentials:'same-origin'}).then(function(response){
  if(!response.ok)throw new Error('Education catalogue unavailable');return response.json();
 }).then(function(data){
  if(!Array.isArray(data.programs))throw new Error('Education catalogue not found');
  amapedRows=getAmapedPrograms(data.programs);needsSource=false;note.textContent='';renderGroups();
 }).catch(function(){
  note.textContent='Az AMAPED órarendje most nem tölthető be. A szervezői hivatkozás alább elérhető.';
 }).finally(function(){sourceLoading=false});
}
function closePanel(){panel.classList.remove('open');btn.setAttribute('aria-expanded','false')}
function openPanel(){
 panel.classList.add('open');btn.setAttribute('aria-expanded','true');
 requestAnimationFrame(function(){
  if(panel.classList.contains('open')&&!panel.contains(document.activeElement))panel.querySelector('.bmi-lang-close').focus({preventScroll:true});
 });
 loadSource();
}
btn.addEventListener('click',function(){panel.classList.contains('open')?closePanel():openPanel()});panel.querySelector('.bmi-lang-close').addEventListener('click',function(){closePanel();btn.focus()});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&panel.classList.contains('open')){closePanel();btn.focus()}});document.addEventListener('click',function(e){if(panel.classList.contains('open')&&!panel.contains(e.target)&&!btn.contains(e.target))closePanel()});
})();
