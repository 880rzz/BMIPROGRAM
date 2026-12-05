(function(){
'use strict';
var cfg=window.BMI_FINDER;
var source=window.BMI_EXTERNAL_EDUCATION;
if(!cfg||!Array.isArray(cfg.programs)||!Array.isArray(source))return;
var lang=(document.documentElement.lang||'hu').toLowerCase().split('-')[0];
var locale=['en','de'].indexOf(lang)!==-1?lang:'hu';
var providers={
  amaped:{name:'AMAPED',url:'https://amaped.at/'},
  schoolverein:{name:locale==='hu'?'Bécsi Magyar Iskolaegyesület':'Wiener Ungarischer Schulverein',url:'https://ungarischlernen.at/'}
};
var verify={
  hu:'A részvételt, a helyszínt és az aktuális időpontot a szervezőnél ellenőrizd.',
  en:'Check current times, venue and participation with the organiser.',
  de:'Aktuelle Zeiten, den Ort und die Teilnahme bitte beim Veranstalter prüfen.'
};
var hungarian={hu:'Magyar',en:'Hungarian',de:'Ungarisch'};
var localeLanguage={hu:'A foglalkozás szerint',en:'See the course details',de:'Siehe Kursbeschreibung'};
var needs={
  nyelv:['magyar-nyelv','kozosseg-identitas'],
  mozgas:['mozgas-fejlodes','tanc-hagyomany'],
  jollet:['magyar-nyelv'],
  alkotas:['kreativ-alkotas']
};
source.forEach(function(row){
  var key=row.id.split('-')[0],provider=providers[key],copy=row.copy[locale]||row.copy.hu;
  if(!provider||cfg.programs.some(function(p){return p.id===row.id}))return;
  var hasAge=Array.isArray(row.ages)&&row.ages.length===2;
  var weekdays=row.weekdays.slice(),location=copy.location||row.location;
  cfg.programs.push({
    id:row.id,name:copy.name,why:copy.why,outcome:copy.outcome||'',ageText:copy.ageText,
    minAge:hasAge?row.ages[0]:null,maxAge:hasAge?row.ages[1]:null,ageRangeVerified:hasAge,
    interests:[row.category],needs:row.needs||needs[row.category],primaryCategory6:row.category,
    weekday:weekdays[0]||null,weekdays:weekdays,day:weekdays.length===1&&['szombat','vasarnap'].includes(weekdays[0])?weekdays[0]:weekdays.length?'hetkoznap':'rugalmas',
    pace:row.pace,scheduleMode:weekdays.length?'fixed':'appointment',exactTodayEligible:false,
    when:copy.when,period:verify[locale],location:location,routeLocation:row.routeLocation||'',
    language:copy.language||(row.category==='nyelv'&&!row.nonHungarian?hungarian[locale]:localeLanguage[locale]),
    fee:copy.fee||'',enrollment:copy.enrollment||'',provider:provider.name,providerUrl:provider.url,
    relationship:'external-education',sourceType:'organiser education catalogue',url:row.url
  });
});
function showCounts(){document.querySelectorAll('[data-overall-program-count]').forEach(function(el){el.textContent=String(cfg.programs.length)})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',showCounts,{once:true});else showCounts();
})();
