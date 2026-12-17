'use strict';
const catalog = require('../catalog.json');
const titles={batman:'Batman',joker:'Joker',penguin:'Penguin',gordon:'James Gordon',alfred:'Alfred Pennyworth','wayne-parents':'Thomas Wayne','mr-freeze':'Mr. Freeze','ras-al-ghul':"Ra's al Ghul",'talia-al-ghul':"Talia al Ghul",shiva:'Shiva',tweedles:'Tweedledum and Tweedledee',loeb:'Gillian B. Loeb',tracey:'Tracey Buxton','fire-chief':'Raymond Underhill','loose-lips':'Ricky LeBlanc',oracle:'Oracle','barbara-gordon':'Oracle','batgirl':'Oracle','red-hood':'Jason Todd','rat-king':'Rat King','arkham-knight':'Arkham Knight'};
async function json(url) {
  const r=await fetch(url,{signal:AbortSignal.timeout(8000),headers:{'User-Agent':'ArkhamSagaFanArchive/2.0 (noncommercial fan website)','Accept':'application/json'}});
  if(!r.ok) throw new Error('upstream '+r.status);
  return r.json();
}
function validImage(url){try{return new URL(url).protocol==='https:';}catch{return false;}}
module.exports=async function handler(req,res){
  if(req.method!=='GET'){res.status(405).json({error:'Method not allowed'});return;}
  const {game,character}=req.query||{};
  try{
    if(typeof game==='string'&&Object.hasOwn(catalog.games,game)){
      const g=catalog.games[game];
      if(g.screens){res.setHeader('Cache-Control','public, s-maxage=86400');res.json({screens:g.screens});return;}
      if(!g.appid){res.status(404).json({screens:[]});return;}
      const data=await json('https://store.steampowered.com/api/appdetails?appids='+g.appid+'&filters=screenshots');
      const screens=(data[g.appid]?.data?.screenshots||[]).map(s=>s.path_full).filter(validImage).slice(0,12);
      res.setHeader('Cache-Control','public, s-maxage=86400, stale-while-revalidate=604800');res.json({screens});return;
    }
    if(typeof character==='string'){
      const c=catalog.characters.find(x=>x.slug===character);
      if(!c){res.status(404).json({error:'Unknown character'});return;}
      const title=titles[character]||c.name;
      const params=new URLSearchParams({action:'query',titles:title,prop:'pageimages',pithumbsize:'600',pilimit:'1',piprop:'thumbnail',redirects:'1',format:'json'});
      let img;
      try{const data=await json('https://arkhamcity.fandom.com/api.php?'+params);img=Object.values(data.query?.pages||{})[0]?.thumbnail?.source;}catch{}
      if(!validImage(img)){
        try{const data=await json('https://arkham.wiki/w/api.php?'+params);img=Object.values(data.query?.pages||{})[0]?.thumbnail?.source;}catch{}
      }
      if(!validImage(img)&&catalog.portraits[character])img='https://static.dc.com/dc/files/default_images/'+catalog.portraits[character]+'?w=400';
      if(!validImage(img)){res.status(404).json({image:null});return;}
      res.setHeader('Cache-Control','public, s-maxage=86400, stale-while-revalidate=604800');res.json({image:img});return;
    }
    res.status(400).json({error:'Unknown media request'});
  }catch{res.status(502).json({error:'Media source temporarily unavailable'});}
};
