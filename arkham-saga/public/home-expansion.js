'use strict';
(async()=>{
  const heroPlatforms=document.getElementById('heroPlatforms');
  if(!heroPlatforms)return;
  document.querySelectorAll('.beyond-cover img').forEach(img=>{const fail=()=>img.classList.add('image-failed');img.addEventListener('error',fail);if(img.complete&&!img.naturalWidth)fail()});
  let catalog;try{const res=await fetch('/catalog.json');catalog=await res.json();}catch{return}
  const games=catalog.games;
  function drawPlatforms(node,key){
    const gs=games[key];if(!gs)return;
    node.replaceChildren(...gs.platforms.map(p=>{
      const span=document.createElement('span');span.title='Released on '+p;
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.6');svg.setAttribute('aria-hidden','true');
      let markup;
      if(p.includes('VR')||p.includes('Quest'))markup='<rect x="3" y="7" width="18" height="10" rx="3"/><path d="M8 12h2m4 0h2M3 10H1m22 0h-2"/>';
      else if(p==='PC'||p==='macOS')markup='<rect x="3" y="4" width="18" height="13" rx="1"/><path d="M8 21h8m-4-4v4"/>';
      else if(['Switch','3DS','PS Vita'].includes(p))markup='<rect x="2" y="6" width="20" height="12" rx="3"/><path d="M8 6v12m8-12v12M5 11v2m14-2v2"/>';
      else markup='<path d="M7 8h10c2 0 3 1 4 5l1 4c.5 2-2 3-3.5 1L16 15H8l-2.5 3C4 20 1.5 19 2 17l1-4c1-4 2-5 4-5Z"/><path d="M6 11h4m-2-2v4m8-2h.01m3 2h.01"/>';
      svg.innerHTML=markup;span.append(svg,document.createTextNode(p));return span;
    }))
  }
  let active=document.querySelector('.chapter[aria-pressed=true]')?.dataset.game||'knight';drawPlatforms(heroPlatforms,active);
  document.querySelectorAll('[data-platforms]').forEach(n=>drawPlatforms(n,n.dataset.platforms));
  document.addEventListener('arkham:game',e=>drawPlatforms(heroPlatforms,e.detail));
})();
