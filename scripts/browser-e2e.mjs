import { chromium, devices } from 'playwright';

const base = process.env.E2E_BASE || 'http://127.0.0.1:4173';
const baseOrigin = new URL(base).origin;
const pages = ['/', '/foglalkozasok.html', '/korosztalyok.html', '/gyik.html'];
const browser = await chromium.launch({headless:true});
const ctx = await browser.newContext({ ...devices['iPhone 13'], locale:'hu-HU' });
let failed = false;
for (const path of pages) {
  const page = await ctx.newPage();
  const errors = [];
  const externalRequests = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type()==='error') errors.push(m.text()); });
  page.on('request', req => {
    try {
      const u = new URL(req.url());
      if ((u.protocol === 'http:' || u.protocol === 'https:') && u.origin !== baseOrigin) externalRequests.push({url:req.url(),type:req.resourceType()});
    } catch {}
  });
  await page.goto(base + path, {waitUntil:'networkidle', timeout:30000});
  await page.waitForTimeout(300);
  const shell = await page.evaluate(() => {
    const heroLogo = document.querySelector('.hero-mark img');
    const heroLogoRect = heroLogo?.getBoundingClientRect();
    const heroLogoStyle = heroLogo ? getComputedStyle(heroLogo) : null;
    const heroLogoSrc = heroLogo?.getAttribute('src') || '';
    const languageButton = document.querySelector('#bmi-language-widget');
    const languagePanel = document.querySelector('#bmi-language-panel');
    const languagePrograms = languagePanel ? [...languagePanel.querySelectorAll('.bmi-lang-program')] : [];
    return {
      brand: document.querySelector('.site-head .brand')?.textContent?.replace(/\s+/g,' ').trim() || '',
      menu: !!document.querySelector('#menuBtn'),
      hero: !!document.querySelector('.hero h1'),
      heroLogo: !!heroLogo && /bmi-jubilee-green-gold\.svg(?:\?|$)/.test(heroLogoSrc) && heroLogo.complete && heroLogo.naturalWidth > 0 && heroLogo.naturalHeight > 0 && heroLogoRect.width >= 100 && heroLogoRect.height >= 45 && heroLogoStyle.display !== 'none' && heroLogoStyle.visibility !== 'hidden' && Number(heroLogoStyle.opacity||1) > 0,
      heroLogoSrc,
      heroLogoNatural: heroLogo ? {width:heroLogo.naturalWidth,height:heroLogo.naturalHeight,complete:heroLogo.complete} : null,
      heroLogoBox: heroLogoRect ? {width:heroLogoRect.width,height:heroLogoRect.height} : null,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      languageMenu: !!languageButton && !!languagePanel,
      languageCount: languagePrograms.length,
      languageText: languageButton?.textContent?.replace(/\s+/g,' ').trim() || '',
      languagePlaces: languagePanel?.textContent?.replace(/\s+/g,' ').trim() || '',
      trust: document.querySelector('.footer-trust')?.textContent?.replace(/\s+/g,' ').trim() || '',
      storage: {local: localStorage.length, session: sessionStorage.length, cookie: document.cookie}
    };
  });
  const languageOk = shell.languageMenu && shell.languageCount === 5 && /Magyar nyelvű oktatás/.test(shell.languageText) && /Schwedenplatz/.test(shell.languagePlaces) && /Aspern/.test(shell.languagePlaces) && /Seestadt/.test(shell.languagePlaces) && /Baden/.test(shell.languagePlaces);
  if (!shell.brand.includes('Bécsi Magyar Iskola') || !shell.menu || !shell.hero || !shell.heroLogo || shell.overflow > 2 || !languageOk || errors.length) {
    console.error('E2E_FAIL', path, {shell, errors}); failed = true;
  }
  if (!/Privát működés/.test(shell.trust) || shell.storage.local !== 0 || shell.storage.session !== 0 || shell.storage.cookie) {
    console.error('PRIVACY_STATE_FAIL', path, shell); failed = true;
  }
  if (externalRequests.length) {
    console.error('PRIVACY_NETWORK_FAIL', path, externalRequests); failed = true;
  }
  if (path === '/') {
    await page.waitForSelector('#wizard .wizard-card', {timeout:10000});
    const finder = await page.evaluate(() => ({
      hasRuntime: [...document.scripts].some(s => /finder-runtime\.js/.test(s.src)),
      hasPrivacy: [...document.scripts].some(s => /privacy-runtime\.js/.test(s.src)) && window.BMI_PRIVACY_LOCAL === true,
      hasResponsive: [...document.styleSheets].some(s => /wizard-responsive\.css/.test(s.href||'')),
      preciseRoutingConfigured: !!window.BMI_GOOGLE_ROUTES_API_KEY,
      stuck: /Találatok számítása/.test(document.querySelector('#wizard')?.textContent||''),
      width: document.querySelector('#wizard')?.getBoundingClientRect().width || 0,
      vw: document.documentElement.clientWidth
    }));
    if (!finder.hasRuntime || !finder.hasPrivacy || !finder.hasResponsive || finder.stuck || finder.width > finder.vw + 2) {
      console.error('FINDER_E2E_FAIL', finder); failed = true;
    }
  }
  await page.close();
}
// The site language navigation is separate from the floating Hungarian-education menu.
const headerPages=['/','/de/','/en/','/foglalkozasok.html','/de/programs.html','/en/programs.html'];
for(const width of [320,390,430]){
 const headerContext=await browser.newContext({...devices['iPhone 13'],viewport:{width,height:844},screen:{width,height:844}});
 const page=await headerContext.newPage();
 for(const path of headerPages){
  await page.goto(base+path,{waitUntil:'domcontentloaded'});
  const header=await page.evaluate(() => {
   const links=[...document.querySelectorAll('.site-head .lang-switcher a')];
   const box=el=>{const r=el.getBoundingClientRect();return {top:r.top,left:r.left,right:r.right,height:r.height};};
   const boxes=links.map(box), brand=box(document.querySelector('.site-head .brand'));
   const menu=document.querySelector('.site-head .menu-btn');
   const menuBox=menu&&getComputedStyle(menu).display!=='none'?box(menu):null;
   return {codes:links.map(link=>link.textContent.trim()),globe:!!document.querySelector('.site-head .lang-switcher>span'),boxes,brand,menuBox,vw:document.documentElement.clientWidth};
  });
  const {codes,globe,boxes,brand,menuBox,vw}=header;
  const sameRow=boxes.length===3&&boxes.every(r=>Math.abs(r.top-boxes[0].top)<2&&r.height>=43&&r.left>=0&&r.right<=vw+1);
  if(globe||codes.join('/')!=='HU/DE/EN'||!sameRow||brand.right>boxes[0].left+1||(menuBox&&menuBox.left<boxes[2].right-1)){
   console.error('HEADER_LANG_LAYOUT_FAIL',width,path,header);failed=true;
  }
 }
 await headerContext.close();
}
for(const width of [320,390,768,1440]){
 const context=await browser.newContext({viewport:{width,height:900}});
 const page=await context.newPage();
 for(const path of ['/','/de/','/en/']){
  await page.goto(base+path,{waitUntil:'networkidle',timeout:30000});
  const result=await page.evaluate(()=>{
   const banner=document.querySelector('.finder-banner');
   const photo=banner.querySelector('.finder-photo img');
   const copy=banner.querySelector('.finder-banner-copy');
   const box=banner.getBoundingClientRect();
   const panel=copy.getBoundingClientRect();
   const image=photo.getBoundingClientRect();
   const holders=[...banner.querySelectorAll('.finder-wordmark,.finder-banner-copy h1,.finder-features')].map(e=>[e.scrollWidth,e.clientWidth]);
   const links=[...banner.querySelectorAll('.finder-features a')];
   return {stacked:image.top>panel.top+20,image:photo.complete&&photo.naturalWidth>0,
     internalFit:holders.every(([w,c])=>w<=c+2),width:box.width,
     pageFit:document.documentElement.scrollWidth<=document.documentElement.clientWidth+2,
     featureLinks:links.length,unique:new Set(links.map(a=>a.href)).size,
     hasDisclosure:/AI|KI/.test(banner.querySelector('figcaption').textContent),
     foreground:getComputedStyle(banner.querySelector('h1')).color};
  });
  if(!result.image||!result.pageFit||!result.internalFit||result.stacked!==(width<=760)||result.featureLinks!==4||result.unique!==4||!result.hasDisclosure||result.foreground!=='rgb(18, 45, 85)'){
   console.error('FINDER_COVER_E2E_FAIL',width,path,result);failed=true;
  }
 }
 await context.close();
}
const featuredSchedule = [
  ['narnia-nyomaban','2026-12-06T17:00:00+01:00'],
  ['narnia-nyomaban','2026-12-07T18:00:00+01:00'],
  ['amaped-adventi-butykolde-2026-12-08','2026-12-08T15:00:00+01:00'],
  ['adventi-bazar-2026','2026-12-13T15:00:00+01:00'],
  ['amaped-karacsonyi-butykolde-2026-12-15','2026-12-15T16:00:00+01:00'],
  ['taltos-dob-es-oromzene-januar-10','2027-01-10T10:00:00+01:00'],
  ['lola-alomkepei-becsi-magyar-musical-tarsulat-mamut','2027-01-24T14:30:00+01:00'],
  ['taltos-dob-es-oromzene-februar-27','2027-02-27T15:00:00+01:00']
];
for (const path of ['/', '/en/', '/de/']) {
  const page = await ctx.newPage();
  const providerRequests=[];
  page.on('request',req=>{if(/(^|\.)(amaped\.at|ungarischlernen\.at)$/.test(new URL(req.url()).hostname))providerRequests.push(req.url())});
  await page.clock.setFixedTime(new Date('2026-12-03T08:00:00Z'));
  await page.goto(base + path, {waitUntil:'domcontentloaded'});
  const view = () => page.evaluate(() => ({
    ids: [...document.querySelectorAll('.hero-featured-item:not([hidden])')].map(a=>a.dataset.eventId||a.pathname.split('/').pop()),
    slots: [...document.querySelectorAll('.hero-featured-item:not([hidden]) time:not([hidden])')].map(t=>t.dateTime),
    providerLinks: [...document.querySelectorAll('.hero-featured-item[data-event-id]')].map(a=>({host:a.hostname,localized:a.pathname.startsWith('/de/')})),
    calendar: getComputedStyle(document.querySelector('[data-featured-calendar]')).display !== 'none',
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
  }));
  for (let expired=0; expired<=featuredSchedule.length; expired++) {
    if (expired) {
      await page.clock.setFixedTime(new Date(featuredSchedule[expired-1][1]));
      await page.evaluate(() => window.dispatchEvent(new Event('pageshow')));
    }
    const current=await view();
    const expected=featuredSchedule.slice(expired);
    if (current.ids.join(',')!==[...new Set(expected.map(([id])=>id))].join(',')
      || current.slots.join(',')!==expected.map(([,date])=>date).join(',')
      || current.providerLinks.length!==2
      || current.providerLinks.some(({host,localized})=>host!=='amaped.at'||localized!==(path==='/de/'))
      || current.calendar!==!expected.length || current.overflow>2 || providerRequests.length) {
      console.error('FEATURED_EVENTS_E2E_FAIL',path,{expired,current,expected,providerRequests});
      failed=true;
    }
  }
  await page.close();
}
for (const path of ['/foglalkozasok.html','/en/programs.html','/de/programs.html']) {
  const page=await ctx.newPage();
  const providerRequests=[];
  page.on('request',req=>{if(/(^|\.)(amaped\.at|ungarischlernen\.at)$/.test(new URL(req.url()).hostname))providerRequests.push(req.url())});
  await page.goto(base+path,{waitUntil:'domcontentloaded'});
  const data=await page.evaluate(()=>({
    count:window.BMI_EXTERNAL_EDUCATION.length,
    providerIds:['amaped-','schoolverein-'].every(prefix=>document.querySelector('[data-relationship="external-education"][id^="'+prefix+'"]')),
    overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth
  }));
  await page.clock.install({time:new Date('2026-12-05T12:00:00+01:00')});
  await page.reload({waitUntil:'domcontentloaded'});
  const combined=await page.evaluate(()=>{
    const locale=document.documentElement.lang;
    const collator=new Intl.Collator(locale,{numeric:true});
    const rows=[...document.querySelectorAll('#programList .program-card:not([hidden])')];
    const titles=rows.map(el=>el.querySelector('h3').textContent.trim());
    return {
      total:rows.length, city:rows.filter(el=>el.dataset.relationship==='city-programme').length,
      events:rows.filter(el=>el.dataset.relationship==='upcoming-event').length,
      sorted:titles.every((t,i)=>!i||collator.compare(titles[i-1],t)<=0),
      ids:new Set(rows.map(el=>el.id)).size,
      size:parseFloat(getComputedStyle(document.querySelector('.hero h1')).fontSize),
      blue:getComputedStyle(document.documentElement).getPropertyValue('--bmi-blue').trim().toUpperCase()
    };
  });
  await page.locator('#varosi-programok a').click();
  const cityOnly=await page.locator('#programList .program-card:not([hidden])').count();
  await page.reload({waitUntil:'domcontentloaded'});
  const cityAfterReload=await page.locator('#programList .program-card:not([hidden])').count();
  await page.locator('#filters [data-filter="upcoming-event"]').click();
  const upcomingOnly=await page.locator('#programList .program-card:not([hidden])').count();
  await page.clock.setSystemTime(new Date('2026-12-08T12:00:00+01:00'));
  await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
  const visibleEvents=page.locator('#programList .program-card[data-relationship="upcoming-event"]:not([hidden])');
  const remaining=await visibleEvents.count();
  const nextProvider=await visibleEvents.locator('h3 a[href^="https://amaped.at/"]').count();
  await page.clock.setSystemTime(new Date('2026-12-08T15:00:00+01:00'));
  await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
  const firstSeriesEventRemoved=await page.locator('#event-amaped-adventi-butykolde-2026-12-08:not([hidden])').count()===0;
  const secondSeriesEventKept=await page.locator('#event-amaped-karacsonyi-butykolde-2026-12-15:not([hidden])').count()===1;
  const taltosCard=page.locator('#event-taltos-dob-es-oromzene-januar-10:not([hidden])');
  const januaryEventLinked=await taltosCard.locator('a[href="https://www.magyariskola.at/event-details/taltos-dob-es-oromzene-januar-10"]').count()>0;
  await page.clock.setSystemTime(new Date('2027-01-10T10:00:00+01:00'));
  await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
  const januaryEventExpired=await taltosCard.count()===0;
  const februaryCard=page.locator('#event-taltos-dob-es-oromzene-februar-27:not([hidden])');
  const februaryEventLinked=await februaryCard.locator('a[href="https://www.magyariskola.at/event-details/taltos-dob-es-oromzene-februar-27"]').count()>0;
  await page.clock.setSystemTime(new Date('2027-02-27T15:00:00+01:00'));
  await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
  const februaryEventExpired=await februaryCard.count()===0;
  if(combined.total!==83||combined.city!==11||combined.events!==7||!combined.sorted||combined.ids!==83||combined.size>40||combined.blue!=='#0B5E81'||cityOnly!==11||cityAfterReload!==11||upcomingOnly!==7||remaining!==6||nextProvider!==2||!firstSeriesEventRemoved||!secondSeriesEventKept||!januaryEventLinked||!januaryEventExpired||!februaryEventLinked||!februaryEventExpired){
    console.error('UNIFIED_CATALOGUE_E2E_FAIL',path,{combined,cityOnly,cityAfterReload,upcomingOnly,remaining,nextProvider,firstSeriesEventRemoved,secondSeriesEventKept,januaryEventLinked,januaryEventExpired,februaryEventLinked,februaryEventExpired});failed=true;
  }
  await page.locator('#filters [data-filter="external-education"]').click();
  const visible=await page.locator('#programList .program-card:not([hidden])').count();
  const external=await page.locator('#programList .program-card[data-relationship="external-education"]:not([hidden])').count();
  if (data.count<2||data.overflow>2||!data.providerIds||external!==data.count||visible!==external||providerRequests.length) {
    console.error('EXTERNAL_EDUCATION_E2E_FAIL',path,{data,visible,external,providerRequests});failed=true;
  }
  await page.close();
}
await browser.close();
if (failed) process.exit(1);
console.log('PASS: mobile browser E2E, original BMI hero artwork, five-program Hungarian-language floating menu, zero automatic third-party requests, zero client storage/cookies, trust disclosure and finder runtime.');
