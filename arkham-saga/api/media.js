'use strict';
const catalog=require('../catalog.json');
const aliases={batman:['Batman'],joker:['Joker'],penguin:['Penguin'],gordon:['James Gordon'],alfred:['Alfred Pennyworth'],'wayne-parents':['Thomas and Martha Wayne','Thomas Wayne'],'mr-freeze':['Mr. Freeze','Mister Freeze'],'ras-al-ghul':["Ra's al Ghul"],'talia-al-ghul':['Talia al Ghul'],shiva:['Shiva','Lady Shiva'],tweedles:['Tweedledum and Tweedledee'],loeb:['Gillian B. Loeb'],tracey:['Tracey Buxton'],'fire-chief':['Raymond Underhill'],'loose-lips':['Ricky LeBlanc'],oracle:['Oracle','Barbara Gordon'],'barbara-gordon':['Barbara Gordon','Oracle'],batgirl:['Batgirl','Oracle'],'red-hood':['Red Hood','Jason Todd'],'arkham-knight':['Arkham Knight'],'rat-king':['Rat King']};
const labels={
  asylum:['asylum','arkham asylum','batman arkham asylum','baa','aa'],
  city:['city','arkham city','batman arkham city','bac','ac'],
  origins:['origins','arkham origins','batman arkham origins','bao','ao'],
  knight:['knight','arkham knight','batman arkham knight','bak','ak'],
  blackgate:['blackgate','arkham origins blackgate','arkham blackgate','batman arkham origins blackgate','baob','aob'],
  vr:['vr','arkham vr','batman arkham vr','bavr','avr'],
  shadow:['shadow','arkham shadow','batman arkham shadow','bas']
};
const filenameGame={
  asylum:/^(?:baa|arkhamasylum)|arkham[_ -]?asylum|bioaa\./i,
  city:/^(?:bac|arkhamcity)|arkham[_ -]?city|bioac\./i,
  origins:/^(?:bao(?!b)|arkhamorigins(?!blackgate))|arkham[_ -]?origins(?![_ -]?blackgate)/i,
  knight:/^(?:bak|arkhamknight)|arkham[_ -]?knight|bak\./i,
  blackgate:/^(?:baob)|blackgate/i,
  vr:/^(?:bavr|arkhamvr)|arkham[_ -]?vr/i,
  shadow:/^(?:bas|arkhamshadow)|arkham[_ -]?shadow/i
};
async function json(url){
  const r=await fetch(url,{signal:AbortSignal.timeout(7000),headers:{'User-Agent':'ArkhamSagaFanArchive/2.2 (noncommercial fan website)','Accept':'application/json'}});
  if(!r.ok)throw Error('upstream '+r.status);
  return r.json();
}
function validImage(url){try{return new URL(url).protocol==='https:';}catch{return false}}
function unescapeAttr(s){return String(s||'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&#x27;/g,"'")}
function attr(tag,name){const m=tag.match(new RegExp('\\s'+name+'\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\')','i'));return unescapeAttr(m?.[1]??m?.[2]??'')}
function normalLabel(s){return s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function safeWikiImage(raw){
  try{
    const url=new URL(raw);
    if(url.protocol!=='https:'||url.hostname!=='static.wikia.nocookie.net'||!url.pathname.startsWith('/arkhamcity/images/'))return null;
    if(!/\.(?:jpe?g|png|webp)(?:\/|$)/i.test(url.pathname))return null;
    return url.href;
  }catch{return null}
}
// A source is accepted only when its infobox tab or filename identifies the
// requested game. Generic page thumbnails, comics and other games never qualify.
function exactGameImage(html,game){
  const list=[];
  for(const block of html.matchAll(/<aside\b[^>]*>[\s\S]*?<\/aside>/gi)){
    for(const match of block[0].matchAll(/<img\b[^>]+>/gi)){
      const tag=match[0],alt=normalLabel(attr(tag,'alt')),src=safeWikiImage(attr(tag,'data-src')||attr(tag,'src'));
      if(!src)continue;
      const filename=decodeURIComponent(new URL(src).pathname.split('/')[5]||'');
      const context=alt+' '+filename;
      if(/comic|assault.on.arkham|ssktjl|suicide.squad|ktjl|fanart|fan.art|cosplay|injustice|lego/i.test(context))continue;
      if(game==='origins'&&/blackgate/i.test(context))continue;
      const explicit=labels[game].includes(alt);
      // Avoid mismatched explicitly labeled tabs even when a filename happens
      // to have another game's abbreviation.
      const other=Object.keys(labels).some(key=>key!==game&&labels[key].includes(alt));
      if(explicit||(!other&&filenameGame[game].test(filename)))list.push({src,score:explicit?2:1});
    }
  }
  return list.sort((a,b)=>b.score-a.score)[0]?.src||null;
}
async function lookupGameImage(c,game){
  const names=aliases[c.slug]||[c.name];
  for(const title of names.slice(0,2)){
    const params=new URLSearchParams({action:'parse',page:title,prop:'text',redirects:'1',format:'json',formatversion:'2'});
    try{
      const data=await json('https://arkhamcity.fandom.com/api.php?'+params);
      const html=typeof data.parse?.text==='string'?data.parse.text:data.parse?.text?.['*'];
      if(typeof html==='string'){
        const image=exactGameImage(html,game);
        if(image)return {image,kind:'render',source:'Arkham Wiki infobox'};
      }
    }catch{}
  }
  return null;
}
module.exports=async function handler(req,res){
  if(req.method!=='GET'){res.status(405).json({error:'Method not allowed'});return}
  const {game,character}=req.query||{};
  try{
    if(typeof character==='string'){
      const c=catalog.characters.find(x=>x.slug===character);
      if(!c||typeof game!=='string'||!c.games.includes(game)||!Object.hasOwn(catalog.games,game)){res.status(404).json({error:'Unknown game character'});return}
      const known=catalog.gamePortraits?.[game]?.[character];
      const result=(known?.kind==='render'?known:await lookupGameImage(c,game)||known)||{image:null,kind:'missing'};
      res.setHeader('Cache-Control',result.image?'public, s-maxage=86400, stale-while-revalidate=604800':'public, s-maxage=600');
      res.json({...result,game,character});return;
    }
    if(typeof game==='string'&&Object.hasOwn(catalog.games,game)){
      const g=catalog.games[game];
      if(g.screens){res.setHeader('Cache-Control','public, s-maxage=86400');res.json({screens:g.screens});return}
      if(!g.appid){res.status(404).json({screens:[]});return}
      const data=await json('https://store.steampowered.com/api/appdetails?appids='+g.appid+'&filters=screenshots');
      const screens=(data[g.appid]?.data?.screenshots||[]).map(s=>s.path_full).filter(validImage).slice(0,12);
      res.setHeader('Cache-Control','public, s-maxage=86400, stale-while-revalidate=604800');res.json({screens});return;
    }
    res.status(400).json({error:'Unknown media request'});
  }catch{res.status(502).json({error:'Media source temporarily unavailable'})}
};
module.exports.exactGameImage=exactGameImage;
