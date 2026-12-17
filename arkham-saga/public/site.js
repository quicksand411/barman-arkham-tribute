'use strict';
const api = async (query) => {const r=await fetch('/api/media?'+query);if(!r.ok) throw Error('Media unavailable');return r.json()};
document.querySelectorAll('.comic-cover img,.beyond-cover img').forEach(im=>im.addEventListener('error',()=>im.classList.add('image-failed')));
const toggle = document.querySelector('.menu-toggle'), nav=document.getElementById('nav');
if(toggle&&nav){const close=()=>{toggle.setAttribute('aria-expanded','false');nav.classList.remove('open')};toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){close();toggle.focus()}})}
const portraitImgs=[...document.querySelectorAll('[data-portrait]')];
const portraitCache=new Map();
function loadPortrait(img){
  if(img.dataset.loaded) return;
  img.dataset.loaded='1';
  img.addEventListener('error',()=>img.classList.add('image-failed'));
  img.addEventListener('load',()=>img.classList.remove('image-failed'));
  if(img.complete&&img.getAttribute('src')&&!img.naturalWidth)img.classList.add('image-failed');
  if(img.dataset.keep) return;
  const key=img.dataset.portrait;
  if(!portraitCache.has(key))portraitCache.set(key,api('character='+encodeURIComponent(key)).catch(()=>null));
  portraitCache.get(key).then(data=>{if(data?.image&&data.image!==img.src){const test=new Image();test.onload=()=>{img.src=data.image;img.classList.remove('image-failed')};test.src=data.image;}});
}
if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){observer.unobserve(e.target);loadPortrait(e.target)}}),{rootMargin:'200px'});portraitImgs.forEach(im=>observer.observe(im))}else portraitImgs.forEach(loadPortrait);
const search=document.querySelector('[data-filter-search]'),role=document.querySelector('[data-filter-role]'),cards=[...document.querySelectorAll('.character-card')];
function filter(){let n=0;const term=(search?.value||'').toLowerCase().trim(),r=role?.value||'';cards.forEach(c=>{const show=(!r||r===c.dataset.role)&&c.dataset.search.toLowerCase().includes(term);c.hidden=!show;if(show)n++});const count=document.querySelector('.filter-count'),empty=document.querySelector('.empty-results');if(count)count.textContent=n+' characters';if(empty)empty.hidden=n!==0;}
search?.addEventListener('input',filter);role?.addEventListener('change',filter);if(cards.length)filter();
document.querySelectorAll('[data-gallery]').forEach(async gallery=>{
  const img=gallery.querySelector('.screen-image'),previous=gallery.querySelector('[data-prev]'),next=gallery.querySelector('[data-next]'),counter=gallery.querySelector('[data-counter]'),thumbs=gallery.querySelector('[data-thumbs]'),missing=gallery.querySelector('.screen-missing');
  let screens=[];try{screens=JSON.parse(gallery.dataset.screens||'[]')}catch{}
  if(!screens.length){try{const result=await api('game='+encodeURIComponent(gallery.dataset.key));screens=Array.isArray(result.screens)?result.screens:[]}catch{}}
  screens=screens.filter(s=>typeof s==='string'&&s.startsWith('https://'));
  if(!screens.length){counter.textContent='Promotional artwork · screenshots unavailable';if(img.complete&&!img.naturalWidth)missing.hidden=false;img.addEventListener('error',()=>{missing.hidden=false});return;}
  let index=0;
  function render(){missing.hidden=true;img.src=screens[index];img.alt='Game screenshot '+(index+1);counter.textContent=(index+1)+' / '+screens.length+' · Screenshot';previous.disabled=screens.length<2;next.disabled=screens.length<2;thumbs.replaceChildren(...screens.slice(Math.floor(index/4)*4,Math.floor(index/4)*4+4).map((src,j)=>{const pos=Math.floor(index/4)*4+j,b=document.createElement('button'),t=document.createElement('img');b.type='button';b.setAttribute('aria-label','Screenshot '+(pos+1));b.setAttribute('aria-pressed',String(index===pos));t.src=src;t.alt='';t.loading='lazy';b.append(t);b.onclick=()=>{index=pos;render()};return b}));}
  img.addEventListener('error',()=>{missing.hidden=false});previous.addEventListener('click',()=>{index=(index+screens.length-1)%screens.length;render()});next.addEventListener('click',()=>{index=(index+1)%screens.length;render()});gallery.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();next.click()}if(e.key==='ArrowLeft'){e.preventDefault();previous.click()}});render();
});
