import json, html, pathlib, re
P=pathlib.Path(__file__).resolve().parent
OUT=P/'public'
games=json.loads((P/'games.json').read_text())
portraits=json.loads((P/'game-portraits.json').read_text())
comics=json.loads((P/'comics.json').read_text())
chars=[]
for line in (P/'characters.tsv').read_text().splitlines():
    slug,name,identity,role,description,keys=line.split('|')
    chars.append(dict(slug=slug,name=name,identity=identity,role=role,description=description,games=keys.split()))
esc=lambda s:html.escape(str(s),quote=True)
dc='https://static.dc.com/dc/files/default_images/'
steam='https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/'
def cover(g):return g.get('cover',steam+str(g.get('appid'))+'/library_600x900.jpg')
def hero(g):return g.get('hero',steam+str(g.get('appid'))+'/library_hero.jpg')
def store(g):return g.get('store','https://store.steampowered.com/app/'+str(g.get('appid'))+'/')
def platforms(g):
    return '<div class="platforms" aria-label="Released platforms">'+''.join(f'<span title="{esc(p)}"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">{platform_icon(p)}</svg>{esc(p)}</span>' for p in g['platforms'])+'</div>'
def platform_icon(p):
    if 'VR' in p or 'Quest' in p:return '<rect x="3" y="7" width="18" height="10" rx="3"/><path d="M8 12h2m4 0h2M3 10H1m22 0h-2"/>'
    if p in ('PC','macOS'):return '<rect x="3" y="4" width="18" height="13" rx="1"/><path d="M8 21h8m-4-4v4"/>'
    if 'Switch' in p or p in ('3DS','PS Vita'):return '<rect x="2" y="6" width="20" height="12" rx="3"/><path d="M8 6v12m8-12v12M5 11v2m14-2v2"/>'
    return '<path d="M7 8h10c2 0 3 1 4 5l1 4c.5 2-2 3-3.5 1L16 15H8l-2.5 3C4 20 1.5 19 2 17l1-4c1-4 2-5 4-5Z"/><path d="M6 11h4m-2-2v4m8-2h.01m3 2h.01"/>'
def nav():
    return '<header class="site-header"><a class="brand" href="/" aria-label="Arkham home"><span class="brand-mark">A<span>.</span></span><span>ARKHAM<span class="brand-caption">THE DARK KNIGHT SAGA</span></span></a><button class="menu-toggle" type="button" aria-controls="nav" aria-expanded="false">Menu<span></span></button><nav id="nav" aria-label="Main navigation"><a href="/#games">The games</a><a href="/characters/">Characters</a><a href="/#timeline">Timeline</a><a href="/comics/">Comics</a><a href="/#beyond">Beyond the saga</a></nav></header>'
def footer():return '<footer class="footer"><div><a class="brand" href="/"><span class="brand-mark">A<span>.</span></span>ARKHAM</a><p>An independent, noncommercial fan tribute.</p></div><p>Batman, Arkham and related artwork belong to their respective rights holders. Not affiliated with DC, Warner Bros. Games or the developers.</p><a href="/">Home</a></footer>'
def page(title,desc,body):
    return f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0c1013"><meta name="description" content="{esc(desc)}"><title>{esc(title)} | ARKHAM</title><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/expansion.css"><link rel="icon" href="/favicon.svg"></head><body><a class="skip" href="#main">Skip to content</a>{nav()}<main id="main">{body}</main>{footer()}<script src="/site.js" defer></script></body></html>'
def write(route,title,desc,body):
    d=OUT/route.strip('/');d.mkdir(parents=True,exist_ok=True);(d/'index.html').write_text(page(title,desc,body))
def portrait(c,key):
    entry=portraits.get(key,{}).get(c['slug'],{})
    src=entry.get('image','')
    kind=entry.get('kind','missing')
    attr=f' src="{esc(src)}"' if src else ''
    return f'<div class="portrait portrait-{esc(key)}" data-image-kind="{esc(kind)}"><span class="portrait-fallback">{esc(c["name"])}<small>Game portrait unavailable</small></span><img{attr} data-portrait="{esc(c["slug"])}" data-game="{esc(key)}" alt="{esc(c["name"])} — {esc(games[key]["title"])}" loading="lazy"></div>'
def linkchar(key,c):return f'/games/{key}/characters/{c["slug"]}/'
def card(key,c):
    return f'<a class="character-card" data-role="{esc(c["role"])}" data-search="{esc(c["name"]+" "+c["identity"])}" href="{linkchar(key,c)}">{portrait(c,key)}<div><span class="category">{esc(c["role"])}</span><h3>{esc(c["name"])}</h3><p>{esc(c["identity"])}</p></div></a>'
def roster_controls():
    return '<div class="roster-tools"><label>Search characters <input type="search" data-filter-search placeholder="Name or alias"></label><label>Role <select data-filter-role><option value="">All roles</option>'+''.join(f'<option>{r}</option>' for r in ('Hero','Ally','Antihero','Villain','Antagonist','Civilian','Reference','Equipment'))+'</select></label></div><p class="filter-count" aria-live="polite"></p>'
references={
'asylum':set('catwoman penguin two-face prometheus great-white-shark ventriloquist hugo-strange black-mask calendar-man maxie-zeus ras-al-ghul killer-moth ratcatcher firefly amadeus-arkham wayne-parents mr-freeze scarface hush mad-hatter clayface humpty-dumpty tweedles spirit-of-arkham alfred'.split()),
'city':set('black-mask nightwing'.split()),
'knight':set('wayne-parents calendar-man batgirl'.split()),
'vr':set('mr-freeze mad-hatter'.split())
}
for key,g in games.items():
    cast=[c for c in chars if key in c['games']]
    cast.sort(key=lambda c:(c['slug']!='batman',c['role'] not in ('Hero','Ally','Antihero','Equipment'),c['name']))
    imgs=g.get('screens',[])
    gallery=f'<div class="game-gallery" data-gallery data-key="{key}" data-appid="{g.get("appid","")}" data-screens="{esc(json.dumps(imgs))}"><div class="screen-frame"><img class="screen-image" src="{esc(hero(g))}" alt="{esc(g["title"])} promotional artwork"><div class="screen-missing" hidden>Image unavailable</div></div><div class="gallery-bar"><button type="button" data-prev aria-label="Previous screenshot" disabled>‹</button><span data-counter aria-live="polite">Loading screenshots…</span><button type="button" data-next aria-label="Next screenshot" disabled>›</button></div><div class="gallery-thumbs" data-thumbs></div><a class="gallery-source" href="{esc(store(g))}" target="_blank" rel="noopener">Official game gallery</a></div>'
    body=f'<section class="game-detail"><div class="game-inner"><div class="game-copy"><a class="breadcrumb" href="/#games">All games</a><div class="feature-meta"><span>{g["year"]}</span><span class="rule"></span><span>{esc(g["studio"])}</span></div><h1>BATMAN<br><span>{esc(g["title"]).upper()}</span></h1><p>{esc(g["synopsis"])}</p><p>{esc(g["story"])}</p>{platforms(g)}<div class="hero-actions"><a class="action" href="{esc(store(g))}" target="_blank" rel="noopener">OFFICIAL GAME PAGE</a><a class="text-link" href="#cast">Explore the cast</a></div></div>{gallery}</div></section><section class="section cast-section" id="cast"><div class="section-intro"><h2>THE<br><em>CAST.</em></h2><p>Characters, allies, adversaries and notable references associated with {esc(g["title"])}. Includes selected DLC and biography-only entries.</p></div>{roster_controls()}<div class="character-grid">'+''.join(card(key,c) for c in cast)+'</div><p class="empty-results" hidden>No matching characters. Try another search.</p></section>'
    write(f'games/{key}',g['title'],g['synopsis'],body)
    for c in cast:
        note='Biography or reference entry; not necessarily a physical appearance in this game.' if c['slug'] in references.get(key,set()) else f'Associated with {g["title"]}; may appear in the main story, optional missions, DLC or supporting material.'
        if c['slug']=='batmobile':note='Honorary character — the playable vehicle introduced in Arkham Knight.'
        if c['slug']=='batman':
            note={'asylum':'The island becomes a hostile maze as Batman investigates the takeover.','city':'Batman investigates the prison district and Hugo Strange’s plans.','origins':'An inexperienced Batman faces assassins and learns to trust allies.','knight':'Batman confronts Scarecrow, the Arkham Knight and his own past.','blackgate':'Batman investigates the prison uprising after Origins.','vr':'Batman follows forensic evidence in a first-person mystery.','shadow':'Batman investigates the Rat King and the unrest in Gotham.'}[key]
        others=''.join(f'<a href="{linkchar(k,c)}">{esc(games[k]["title"])}</a>' for k in c['games'] if k!=key)
        body=f'<section class="dossier"><div class="dossier-image">{portrait(c,key)}</div><div class="dossier-copy"><a class="breadcrumb" href="/games/{key}/#cast">{esc(g["title"])} / Cast</a><span class="category">{esc(c["role"])}</span><h1>{esc(c["name"]).upper()}</h1><span class="identity">{esc(c["identity"])}</span><p>{esc(c["description"])}</p><h2>In {esc(g["title"])}</h2><p>{esc(note)}</p><p class="image-note">Images show the corresponding game’s character artwork or in-game dossier. If no game-specific image is available, the portrait stays unfilled.</p><div class="other-games">{others}</div><a class="action" href="/games/{key}/#cast">BACK TO CAST</a></div></section>'
        write(f'games/{key}/characters/{c["slug"]}',c['name']+' — '+g['title'],c['description'],body)
# Global roster: one card per character with a path to its first game
global_section='<section class="section"><div class="section-intro"><h2>GOTHAM<br><em>ARCHIVE.</em></h2><p>Explore '+str(len(chars))+' featured dossiers across the Arkham games. Choose a game from the navigation or search a name here.</p></div>'+roster_controls()+'<div class="character-grid">'+''.join(card(c['games'][0],c) for c in sorted(chars,key=lambda c:c['name']))+'</div><p class="empty-results" hidden>No matching characters.</p></section>'
write('characters','Character archive','Explore the characters of the Arkham saga.',global_section)
comic_html=''
for name,year,desc,img,url in comics:
    im=f'<img loading="lazy" src="{esc(dc+img+"?w=400")}" alt="{esc(name)} cover">' if img else ''
    comic_html+=f'<article class="comic-card"><a class="comic-cover" href="{esc(url)}" target="_blank" rel="noopener">{im}<span>{esc(name)}</span></a><div><span class="category">{esc(year)}</span><h3>{esc(name)}</h3><p>{esc(desc)}</p><a href="{esc(url)}" target="_blank" rel="noopener">Publisher page</a></div></article>'
write('comics','Comics','Discover the official tie-in comics and collections of the Arkham universe.',f'<section class="section"><div class="section-intro"><h2>BEYOND<br><em>THE SCREEN.</em></h2><p>The Arkham stories continued in comics. Discover official tie-ins and collected editions. Some entries contain spoilers or continuity differences.</p></div><div class="comics-grid">{comic_html}</div></section>')
# public data for homepage + serverless allowlist
catalog={'games':games,'characters':chars,'gamePortraits':portraits}
(P/'catalog.json').write_text(json.dumps(catalog,ensure_ascii=False))
(OUT/'catalog.json').write_text(json.dumps(catalog,ensure_ascii=False))
print(f'Generated {len(games)} games, {len(chars)} characters and {sum(len(c["games"]) for c in chars)} game-specific dossiers.')
