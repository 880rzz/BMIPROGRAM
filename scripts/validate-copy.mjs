import './validate-vienna-city-programmes.mjs';
import fs from 'node:fs';
function read(path){return fs.readFileSync(path,'utf8')}
function assert(ok,msg){if(!ok)throw new Error(msg)}
const home=read('index.html'),programsPage=read('foglalkozasok.html'),agesPage=read('korosztalyok.html'),faqPage=read('gyik.html'),app=read('app.js'),route=read('route-map.js'),address=read('address-autocomplete.js'),privacy=read('privacy-runtime.js'),catalog=read('catalog.js'),zen=read('zenebona-program.js'),whatsapp=read('whatsapp-widget.js'),finderRuntime=read('finder-runtime.js'),sharedCss=read('recommendation-polish.css'),transit=read('transit-routing.js'),googleRoutes=read('google-routes.js'),routesConfig=read('routes-config.js'),travel=read('result-travel-polish.js'),wizardResponsive=read('wizard-responsive.css'),wizardAnchor=read('wizard-anchor.js'),actions=read('result-actions.js'),uxRules=read('UX-RULES.md'),llms=read('llms.txt'),llmsFull=read('llms-full.txt'),sitemap=read('sitemap.xml');
const publicPages=[home,programsPage,agesPage,faqPage];
assert(home.includes('Magyar nyelvű'),'Homepage positioning missing.');
assert(app.includes("programs.length+' foglalkozás és képzés"),'Finder must link to dynamic registry count.');
assert(app.includes('Miben szeretnél leginkább segítséget?'),'Need-based question missing.');
assert(app.includes('legfeljebb 3 napot')&&app.includes('legfeljebb 2 ritmust'),'Multi-select guidance missing.');
assert(app.includes("if(!ageEligible(p))return-1"),'Age hard filter missing.');
assert(app.includes('Még ma')&&app.includes('eventDates'),'Date-aware recommendation missing.');
assert(app.includes('identifiedOrigin(input)'),'Identified origin reuse missing.');
assert(route.includes("b.textContent='Térkép és útvonal'")&&route.includes('mapSvg(data)'),'In-app map action missing.');
assert(route.includes('osmEmbedUrl')&&route.includes('BMI_MAP_CONSENT===true')&&route.includes('openstreetmap.org/export/embed.html'),'Consent-gated real OSM map missing.');
assert(address.includes('BMI_LOCAL_LOCATION')&&address.includes('mapConsent')&&address.includes('photon.komoot.io'),'Consent-gated address identification missing.');
assert(address.includes('limit=3')&&address.includes('slice(0,3)'),'Maximum three address suggestions contract missing.');
assert(address.includes('Google Maps Platform Routes'),'Precise-routing consent disclosure missing from address step.');
assert(privacy.includes('BMI_PRIVACY_LOCAL=true')&&privacy.includes('BMI_MAP_CONSENT=false')&&privacy.includes('BMI_SET_MAP_CONSENT')&&privacy.includes('ALLOWED_WITH_CONSENT'),'Explicit map consent guard missing.');
assert(privacy.includes('routes.googleapis.com'),'Google Routes must be allowlisted only through the consent guard.');
assert(privacy.includes('automatic third-party network request blocked until explicit map/routing consent'),'Default external request block missing.');
assert(home.indexOf('privacy-runtime.js')<home.indexOf('address-autocomplete.js')&&home.indexOf('privacy-runtime.js')<home.indexOf('app.js'),'Privacy runtime must load before finder network-capable code.');
const executableRuntime=[app,address,route,whatsapp,finderRuntime,transit,googleRoutes,travel,wizardAnchor,actions,catalog,zen].join('\n');
['googletagmanager','google-analytics','gtag(','fbq(','clarity(','plausible','localStorage','sessionStorage','document.cookie','sendBeacon'].forEach(token=>assert(!executableRuntime.includes(token),`Forbidden tracking/storage token present in executable runtime: ${token}`));
assert(routesConfig.includes("BMI_GOOGLE_ROUTES_API_KEY=window.BMI_GOOGLE_ROUTES_API_KEY||''"),'Routes config must default to no key.');
assert(!/AIza[0-9A-Za-z_-]{20,}/.test(routesConfig),'A Google API key must never be committed to source.');
assert(googleRoutes.includes('routes.googleapis.com/directions/v2:computeRoutes'),'Google Routes endpoint missing.');
assert(googleRoutes.includes("window.BMI_MAP_CONSENT!==true")&&googleRoutes.includes('BMI_GOOGLE_ROUTES_API_KEY'),'Precise routing must require consent and configured key.');
assert(googleRoutes.includes("routingPreference='TRAFFIC_AWARE_OPTIMAL'")&&googleRoutes.includes("trafficModel='BEST_GUESS'"),'Traffic-aware future drive routing missing.');
assert(googleRoutes.includes("travelMode==='TRANSIT'")&&googleRoutes.includes('sampleOffsets'),'Transit/time-window route sampling missing.');
assert(googleRoutes.includes("[-60,-30,-10]")&&googleRoutes.includes('windowFor'),'Program-start preceding-hour sampling contract missing.');
assert(zen.includes('https://zenebona.magyariskola.at')&&zen.includes('https://www.magyariskola.at/event-details/oromzene-2026'),'Canonical partner URLs missing.');
assert(catalog.includes("p.id!=='zenebona'&&overlaps"),'Zenebona must stay out of age browser.');
assert(!home.includes('Zenebona')&&!agesPage.includes('Zenebona')&&!faqPage.includes('Zenebona'),'Zenebona must not be promoted in home, age browser or FAQ static copy.');
assert(!llms.includes('## Zenebona')&&!llmsFull.includes('## Zenebona canonical rekord'),'LLM discovery must not feature a dedicated Zenebona promotion section.');
assert(llms.includes('29 aktuális')&&llmsFull.includes('29 aktuális'),'LLM program count missing.');
const publishedScope=JSON.parse(read('knowledge-index.json')).currentScope;
assert(publishedScope.browseableCatalogueProgrammeCount===publishedScope.programCount+publishedScope.externalEducationProgrammeCount,'Public catalog counts do not add up.');
for(const text of [faqPage, read('ai-knowledge.html'), llms, llmsFull]){
 assert(text.includes(publishedScope.browseableCatalogueProgrammeCount+' program')&&text.includes(publishedScope.externalEducationProgrammeCount+' külső oktatási program')&&text.includes(publishedScope.externalEducationWithVerifiedAgeRangeCount+'-nál ellenőrzött'),'Public and machine-readable catalog copy out of sync.');
}
const faqSchema=JSON.parse(faqPage.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
const faqAnswer=faqSchema.mainEntity[0].acceptedAnswer.text;
assert(faqPage.replace(/<\/?strong>/g,'').includes('<p>'+faqAnswer+'</p>'),'Visible catalog FAQ differs from its schema.');
publicPages.forEach(page=>assert(!page.includes('Az oldal nem használ analitikát')&&page.includes('A Google Analytics 4 csak külön engedély után'),'Consent-based analytics must be disclosed in static copy.'));
const sitemapLastmods=[...sitemap.matchAll(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/g)].map(m=>m[1]);
assert(sitemapLastmods.length>=5,'Sitemap lastmod coverage missing.');
assert(sitemapLastmods.every(value=>/^\d{4}-\d{2}-\d{2}$/.test(value)),'Sitemap lastmod format invalid.');
assert(sitemapLastmods.some(value=>value>='2026-09-04'),'Sitemap freshness signal missing.');
const shellSubtitle='Délutáni és hétvégi foglalkozások · 2026 / 2027';
publicPages.forEach((page,i)=>{
 assert(page.includes(shellSubtitle),`Shared header subtitle missing page ${i+1}`);
 assert(page.includes('hero-identity')&&page.includes('hero-school-name')&&page.includes('hero-founded'),`Shared hero identity missing page ${i+1}`);
 assert(page.includes('<div class="hero-mark"><img src="bmi-jubilee-green-gold.svg"'),`Hero source shell missing page ${i+1}`);
 ['Foglalkozásválasztó','Összes foglalkozás','Korosztályok','Kérdések','1987–2027 · 40 éves BMI','Tanévbeszámoló'].forEach(label=>assert(page.includes(label),`Shared navigation item ${label} missing page ${i+1}`));
 assert(page.includes('whatsapp-widget.js?v='),`Hungarian education menu runtime missing page ${i+1}`);
 assert(page.includes('marketing@kozpontiszovetseg.at'),`Error email missing page ${i+1}`);
 assert(page.includes('Be Smart Kids Club csapata'),`Credit missing page ${i+1}`);
 assert(page.includes('https://business.vipach.at'),`VIPACH missing page ${i+1}`);
 assert(page.includes('footer-trust')&&page.includes('Privát működés'),`Privacy trust block missing page ${i+1}`);
});
assert(home.includes('finder-runtime.js?v='),'Finder runtime must be loaded directly by homepage.');
assert(faqPage.includes('Gyűjt-e statisztikát')&&faqPage.includes('Hogyan működik a térkép és az útvonal?'),'FAQ privacy operating model missing.');
assert(faqPage.includes('Photon/Komoot')&&faqPage.includes('Google Maps Platform Routes'),'FAQ provider disclosure missing.');
assert(whatsapp.includes('bmi-language-widget')&&whatsapp.includes('Magyar nyelvű oktatás')&&!whatsapp.includes('transit-routing.js')&&!whatsapp.includes('wizard-responsive.css'),'Hungarian education menu must be independent from finder runtime.');
['iskola-baden','aspern','seestadt','schweden-1','schweden-2'].forEach(id=>assert(whatsapp.includes(id),`Featured Hungarian language group missing: ${id}`));
assert(whatsapp.includes('Bécs 1. kerület · Schwedenplatz')&&whatsapp.includes('Bécs · Aspern')&&whatsapp.includes('Bécs · Seestadt')&&whatsapp.includes("place:'Baden'"),'Location grouping missing from Hungarian education menu.');
assert(whatsapp.includes('https://www.magyariskola.at/magyar-nyelv-oktatás-bécs'),'Canonical Hungarian language landing page missing from floating menu.');
assert(whatsapp.includes("img.src='bmi-jubilee-green-gold.svg'")&&!whatsapp.includes("img.src='bmi_blue_round_rgb_logo.svg'"),'Language/runtime must retain the official BMI jubilee artwork.');
assert(whatsapp.includes('opcionális térképes és pontos útvonal-hozzájárulással')&&whatsapp.includes('Google Maps Platform Routes'),'Consent-aware precise-routing trust copy missing.');
assert(finderRuntime.includes('wizard-responsive.css?v=')&&finderRuntime.includes('wizard-anchor.js?v=')&&finderRuntime.includes('result-actions.js?v=')&&finderRuntime.includes('routes-config.js?v=')&&finderRuntime.includes('transit-routing.js?v=')&&finderRuntime.includes('google-routes.js?v=')&&finderRuntime.includes('result-travel-polish.js?v='),'Finder runtime loaders missing.');
assert(sharedCss.includes('.hero-identity')&&sharedCss.includes('.site-head .head-in')&&sharedCss.includes('.hero h1')&&sharedCss.includes('text-wrap:balance'),'Unified responsive shell/heading polish missing from shared stylesheet.');
assert(transit.includes('nextOccurrence')&&transit.includes('windowFor')&&transit.includes('haversineKm')&&transit.includes('transitEstimate'),'Transit planning estimate missing.');
assert(transit.includes("providerStatus:'approximate-planning-range'")&&transit.includes('transitMinMinutes')&&transit.includes('transitMaxMinutes'),'Transit fallback range contract missing.');
assert(travel.includes('container-type:inline-size')&&travel.includes('@container(max-width:390px)'),'Responsive travel panel missing.');
assert(travel.includes("mode==='car'")&&travel.includes("mode==='walk'")&&travel.includes("mode==='transit'"),'All travel modes must be rendered.');
assert(travel.includes('Google Routes')&&travel.includes("b.provider==='google-routes'"),'Precise routing result presentation missing.');
assert(travel.includes('Várható menetidő')&&travel.includes('kb. ')&&travel.includes('perc'),'Travel range copy missing.');
assert(travel.includes('travelPanelSignature')&&travel.includes("t.closest&&t.closest('.result-travel')"),'Travel render-loop guard missing.');
assert(wizardResponsive.includes('display:block!important')&&wizardResponsive.includes('grid-template-columns:minmax(0,1fr)!important'),'Mobile travel/result single-column override missing.');
assert(wizardResponsive.includes('min-width:0')&&wizardResponsive.includes('#wizard .result-card{width:100%'),'Mobile result width guard missing.');
assert(wizardResponsive.includes('-webkit-text-size-adjust:100%')&&wizardResponsive.includes('font-size:16px!important'),'iOS text/input scaling protection missing.');
assert(wizardResponsive.includes('repeat(3,minmax(0,1fr))')&&wizardResponsive.includes('[data-mode]'),'Desktop car/transit/walk selector must use three equal columns.');
assert(wizardResponsive.includes('.result-action-grid')&&wizardResponsive.includes('height:54px!important')&&wizardResponsive.includes('white-space:nowrap!important'),'Equal no-wrap result action buttons missing.');
assert(actions.includes('result-action-grid')&&actions.includes('has-long-action')&&actions.includes('labelLength(el)>20'),'Short/long equal action layout classification missing.');
assert(uxRules.includes('Functional block hierarchy')&&uxRules.includes('Mobile scaling')&&uxRules.includes('Action buttons')&&uxRules.includes('Privacy and trust')&&uxRules.includes('Release protection'),'Persistent UX/privacy rules missing.');
assert(wizardAnchor.includes("observer.observe(root,{childList:true,subtree:false})"),'Wizard anchor must observe direct view replacements only.');
assert(wizardAnchor.includes('scrollToCurrentBlock')&&wizardAnchor.includes('.site-head'),'Wizard anchor/header offset missing.');
console.log('PASS: default-private finder with Hungarian education floating menu, explicit map/routing consent, official BMI jubilee logo runtime, max-three address suggestions, real map, optional Google Routes precision and responsive result actions.');

const educationArticle='https://www.becsinaplo.at/post/tobb-mint-egyesuleti-iskolak-a-magyaroktatas-uj-utjai-becsben';
for(const [path,city] of [['index.html','foglalkozasok.html'],['de/index.html','programs.html'],['en/index.html','programs.html']]){
 const page=read(path);
 const lead=page.match(/<p class="lead">([^<]+)<\/p>/)?.[1];
 const links=page.match(/<div class="hero-resource-links">(.*?)<\/div>/)?.[1];
 assert(lead?.includes('Bécsi Magyar Iskola')&&lead?.includes('AMAPED')&&/Iskolaegyesület|Schulverein/.test(lead),path+': all three providers must be named');
 assert(links?.includes('href="'+city+'#varosi-programok"')&&links?.includes('href="'+educationArticle+'" hreflang="hu"'),path+': curated city and editorial links required');
}

{
 const routeRoot='https://programvalaszto.magyariskola.at/';
 const homeFiles=['index.html','de/index.html','en/index.html'];
 const catalogueFiles=['foglalkozasok.html','de/programs.html','en/programs.html'];
 const publicFiles=[...homeFiles,...catalogueFiles];
 const localeHrefs=['','de/','en/'];
 const sourceLinks=["https://amaped.at/tanfolyamok/","https://ungarischlernen.at/","https://amaped.at/news/mese-zene-es-magyar-szo-ovodas-foglalkozasaink-becsben-es-becsen-kivul-a-2026-2027-es-tanevben/","https://komensky.at/kindergarten-informationen/","https://schulgasse.schule.wien.at/schwerpunkte","https://www.wien.gv.at/bildung/kindergarten"];
 const fragments=[["esemenyek","nyelv","oktatas"],["veranstaltungen","ungarischkurse","bildung"],["events","hungarian-classes","education"]];
 const sitemapBody=read('sitemap.xml');
 const titles=new Set();
 publicFiles.forEach((file,i)=>{
   const contents=read(file);
   const part=i<3?localeHrefs[i]:file;
   assert((contents.match(/<h1(?:\s|>)/g)||[]).length===1,`Single heading required: ${file}`);
   assert(contents.includes(`<link rel="canonical" href="${routeRoot}${part}">`),`Unexpected canonical: ${file}`);
   assert(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/.test(sitemapBody.split(`<loc>${routeRoot}${part}</loc>`)[1]?.split('</url>')[0]||''),`Missing or stale family-guide sitemap entry: ${file}`);
   const pageTitle=contents.match(/<title>([^<]+)<\/title>/)?.[1];
   assert(pageTitle&&!titles.has(pageTitle),`Missing or duplicated title: ${file}`);
   titles.add(pageTitle);
   const blocks=[...contents.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(([,raw])=>JSON.parse(raw));
   assert(blocks.length&&blocks.every(b=>(b['@graph']||[b]).every(o=>!Array.isArray(o['@type'])||!o['@type'].includes('School'))),`Supplementary education is not full-time school: ${file}`);
   assert(contents.includes('href="/gdpr-ai-trust.html"'),`Missing linked trust notice: ${file}`);
   if(i<3){
     const rootTails=['','de/','en/',''];
     ['hu-AT','de-AT','en','x-default'].forEach((locale,j)=>assert(contents.includes(`hreflang="${locale}" href="${routeRoot}${rootTails[j]}"`),`Missing cross-language route on ${file}: ${locale}`));
     assert(contents.includes('discovery-guide.css'),`Missing responsive guide CSS: ${file}`);
     fragments[i].forEach(id=>assert(contents.includes(`id="${id}"`)&&contents.includes(`href="#${id}"`),`Unreachable guide section ${id}: ${file}`));
     sourceLinks.forEach(link=>assert(contents.includes(`href="${link}"`),`Missing evidence link: ${file} (${link})`));
   } else {
     const catalogTails=catalogueFiles.concat(catalogueFiles[0]);
     ['hu-AT','de-AT','en','x-default'].forEach((locale,j)=>assert(contents.includes(`hreflang="${locale}" href="${routeRoot}${catalogTails[j]}"`),`Missing cross-language catalogue on ${file}: ${locale}`));
   }
 });
 assert(!/<loc>[^<]+\.(?:jsonld|json|txt)<\/loc>/.test(sitemapBody),'Machine resources must stay discoverable via HTML/text, not the page sitemap.');
 console.log('PASS: Vienna family guide, direct provider evidence, canonical metadata, locale parity and trust navigation.');
}
