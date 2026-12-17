'use strict';
const games = {
  asylum: {year:'2009',title:'ASYLUM',studio:'Rocksteady Studios',location:'ARKHAM ISLAND',id:35140,version:'1794604349',description:'A night of terror unfolds within Arkham Asylum. Cut off from the outside world, Batman must outwit the Joker and the inmates now running the institution.'},
  city: {year:'2011',title:'CITY',studio:'Rocksteady Studios',location:'ARKHAM CITY',id:200260,version:'1794604828',description:'Gotham’s criminal underworld is confined behind enormous walls. When Bruce Wayne is taken inside, Batman uncovers a plot hidden within the sprawling prison district.'},
  origins: {year:'2013',title:'ORIGINS',studio:'WB Games Montréal',location:'GOTHAM CITY · CHRISTMAS EVE',id:209000,version:'1746562474',description:'Before the legend was fully formed, a young Batman faces a bounty on his head and a city that has yet to understand what he represents.'},
  knight: {year:'2015',title:'KNIGHT',studio:'Rocksteady Studios',location:'GOTHAM CITY',id:208650,version:'1794605442',description:'Gotham faces its darkest night. With the city evacuated and Scarecrow closing in, the Dark Knight confronts an enemy who knows his every move.'}
};
const releaseOrder = ['asylum','city','origins','knight'];
const storyOrder = ['origins','asylum','city','knight'];
const $ = id => document.getElementById(id);
const chapters = [...document.querySelectorAll('.chapter')];
const art = $('heroImage');
let active = 'knight', request = 0;
function setGame(key) {
  if (!games[key] || key === active) return;
  active = key;
  const g = games[key], serial = ++request;
  $('heroTitle').replaceChildren(document.createTextNode('ARKHAM'),document.createElement('br'),document.createTextNode(g.title));
  $('heroYear').textContent = g.year;
  $('heroStudio').textContent = g.studio.toUpperCase();
  $('heroDescription').textContent = g.description;
  $('heroLocation').textContent = g.location;
  $('heroIndex').textContent = String(releaseOrder.indexOf(key)+1).padStart(2,'0') + ' / 04';
  $('gameLink').href = '/games/'+key+'/';
  document.dispatchEvent(new CustomEvent('arkham:game',{detail:key}));
  chapters.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.game===key)));
  $('announcement').textContent = 'Now showing Batman: Arkham '+g.title.toLowerCase()+', '+g.year;
  art.classList.add('loading');
  const src = 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/'+g.id+'/library_hero.jpg?t='+g.version;
  const next = new Image();
  next.onload = () => {if(serial===request){art.src=src;art.style.visibility='visible';art.classList.remove('loading');}};
  next.onerror = () => {if(serial===request){art.style.visibility='hidden';art.classList.remove('loading');}};
  next.src=src;
}
art.addEventListener('error',()=>{art.style.visibility='hidden';});
chapters.forEach((button,index)=>{
  button.addEventListener('click',()=>setGame(button.dataset.game));
  button.addEventListener('keydown',event=>{
    const move = event.key==='ArrowRight'?1:event.key==='ArrowLeft'?-1:0;
    if(move){event.preventDefault();const next=chapters[(index+move+chapters.length)%chapters.length];next.focus();setGame(next.dataset.game);}
  });
});
document.querySelectorAll('[data-feature]').forEach(link=>link.addEventListener('click',()=>setGame(link.dataset.feature)));
const orderButtons = [...document.querySelectorAll('[data-order]')];
orderButtons.forEach(button=>button.addEventListener('click',()=>{
  orderButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  const order=button.dataset.order==='story'?storyOrder:releaseOrder;
  $('timelineList').replaceChildren(...order.map((key)=>{
    const g=games[key],li=document.createElement('li'),year=document.createElement('span'),title=document.createElement('span'),studio=document.createElement('small');
    year.textContent=g.year;title.textContent='Arkham '+g.title.toLowerCase().replace(/^./,c=>c.toUpperCase());studio.textContent=g.studio;li.append(year,title,studio);return li;
  }));
}));
const toggle=document.querySelector('.menu-toggle'), nav=$('nav');
function closeMenu(){toggle.setAttribute('aria-expanded','false');nav.classList.remove('open');}
toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){closeMenu();toggle.focus();}});
