"""Regenerate public quiz pages with Python 3.9+ from the repository root.
Run python3 scripts/kviz/generate.py --date YYYY-MM-DD when publishing changes.
Edit header.html and footer.html here to update navigation across the site.
Quiz documents live in kvizovi/. Keep the clean production URLs in sync with .htaccess.
Keep the order and names of topics in teme.json and the page copy in sadrzaj.txt.
"""
from pathlib import Path
import okvir
import argparse, datetime, hashlib, json, re
from html import escape as e
from xml.etree import ElementTree as ET

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
HOST = 'https://kviztogo.com'
topics = json.loads((HERE/'teme.json').read_text(encoding='utf8'))
pages = {}
for line in (HERE/'sadrzaj.txt').read_text(encoding='utf8').splitlines():
    if not line or line.startswith('#'):
        continue
    address, title, intro = line.split('|')
    assert address not in pages and title and intro, address
    pages[address] = title, intro
def fragment(name):
    return (HERE/(name+'.tpl')).read_text(encoding='utf8').strip()
def asset(name):
    h = hashlib.sha256((ROOT/name).read_bytes()).hexdigest()[:10]
    # Resolve shared assets against the project root, also on GitHub Pages.
    return name+'?v='+h
def label(hr, en):
    return f'<span data-label-en="{e(en)}">{e(hr)}</span>'
def quiz_path(slug):
    return f'kvizovi/{slug}.html'

def href(slug, hr, en, css='', attrs=''):
    return f'<a href="{quiz_path(slug)}" class="{css}"{attrs}>{label(hr,en)}</a>'
def save(path, text):
    file = ROOT/path
    encoded = (text.rstrip()+'\n').encode()
    if file.exists() and file.read_bytes()==encoded:
        return False
    file.write_bytes(encoded)
    return True

# One quiz menu on the root page and three indexes with links to individual games.
groups = {
    'kviz': ('tematski-kvizovi','Tematski kvizovi','Themed quizzes'),
    'abc': ('abc-kviz','ABC pitanja','ABC questions'),
    'scroll': ('scroll-znanje','Scrollanjem do Znanja','Scroll to Knowledge')
}
special = {
    'blitz-kviz':('Blitz 60s','Blitz 60s','blitz60','jedno pitanje za drugim (igraj s prijateljima)','One question after another (play with friends)'),
    'kviz-bez-vremena':('Bez vremena','No timer','relax','Nasumična pitanja (igraj do besvijesti)','Random questions at your own pace'),
    'dnevnih-30':('Dnevnih 30','Daily 30','daily30','',''),
    'abc-blitz':('Blitz 60s','Blitz 60s','abc_blitz','Tri ponuđena odgovora po pitanju','Three choices per question'),
    'abc-bez-vremena':('Bezvremenski','Untimed','abc_relax','ABC pitanja bez odbrojavanja','Multiple choice without a timer'),
    'scroll-beskrajni-niz':('Beskrajni niz','Endless stream','all','Pitanja iz različitih tema','A mix of topics'),
    'scroll-nasumicnih-50':('Nasumičnih 50','Random 50','50','Za vježbu ili igru s ekipom','Practise alone or with friends')
}
indexes = ['online-kviz']+[row[0] for row in groups.values()]
entries = {}
for slug,(hr,en,mode,_,_) in special.items():
    group = 'scroll' if slug.startswith('scroll-') else 'abc' if slug.startswith('abc-') else 'main'
    entries[slug]=(group,mode,'',hr,en,'mode='+mode)
for group in groups:
    ordering = topics if group!='scroll' else sorted((k for k,t in topics.items() if t.get('scroll')),key=lambda k: topics[k]['order'])
    for key in ordering:
        t = topics[key]
        if group != "abc" and t.get("abc_only"): continue
        slug=group+'-'+t['slug']
        mode={'abc':'abc_themed','kviz':'themed','scroll':'topic'}[group]
        param='abc_topic=' if group=='abc' else 'topic='
        if group=='scroll':
            entries[slug]=(group,mode,key,t['scroll'],t['scroll_en'],param+('povijest' if key=='Povijest' else key)+'.json')
        else:
            entries[slug]=(group,mode,key,t['name'],t['en'],param+key)
assert set(pages)==set(indexes)|set(entries),set(pages)^(set(indexes)|set(entries))

# Profile discovery progress uses all question IDs even when only one theme loads.
def count_ids():
    ids=set()
    for key,slug in [(k,t['slug']) for k,t in topics.items()]+[('Svastara','svastara'),('questions-blitz','questions-blitz')]:
        file=('povijest' if key=='Povijest' else key)+'.json'
        prefix={'FloraFauna':'flora','questions-blitz':'blitz'}.get(key,key[:1].lower()+key[1:])
        for abc in ([True] if topics.get(key, {}).get("abc_only") else [False,True]):
            bank=ROOT/('ABC pitanja' if abc else 'pitanja')/file
            for i,q in enumerate(json.loads(bank.read_text(encoding='utf-8-sig'))):
                qid=q.get('id')
                if abc: ids.add('abc-'+slug+'-'+str(i if qid is None else qid))
                else: ids.add(prefix+'-'+str(i) if qid is None else str(qid))
    return len(ids)
TOTAL=count_ids()
# Original, small line icons are shared by all three navigation grids.
symbols={
'AntickiRim':'M3 9h18L12 3 3 9zm2 3v6m5-6v6m4-6v6m5-6v6M3 21h18',
'AmerickiPredsjednici':'M5 22V3m0 1c6-4 9 4 15 0v11c-6 4-9-4-15 0',
'Zemljopis':'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c6 5 6 15 0 20-6-5-6-15 0-20',
'Nogomet':'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 7l5 4-2 5H9l-2-5zM12 7V2m5 9 5-1m-7 6 3 4m-9-4-3 4m1-9-5-1',
'FloraFauna':'M20 3C17 6 3 3 4 14a7 7 0 0 0 7 6c10 0 10-12 9-17zM3 22l12-12',
'Film':'M3 10h18v11H3zm0 0L2 6l18-4 1 4-18 4zm5-1L5 6m9 2-3-3m9 1-3-3',
'Znanost':'M9 3h6m-5 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15h10',
'Glazba':'M9 18V6l11-3v12M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0m11-3a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
'Umjetnost':'M3 4h18v16H3zM6 16l4-5 3 3 3-4 3 6M8 8h.01',
'Knjizevnost':'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
'Povijest':'M5 3h14M5 21h14M7 3v4l5 5-5 5v4m10-18v4l-5 5 5 5v4',
'Gaming':'M7 6h10c4 0 4 6 5 11q-1 5-6-1H8q-5 6-6 1C3 12 3 6 7 6zM6 11h4m-2-2v4m7-1h.2M18 10h.2',
'Moreplovci':'M12 8a3 3 0 1 1 0-6 3 3 0 1 1 0 6v14M7 11h10M2 15q10 14 20 0m-20 4v-4h4m12 0h4v4',
'Sport':'M7 3h10v6c0 8-10 8-10 0zM7 5H3q0 7 5 7m9-7h4q0 7-5 7m-4 3v6m-5 0h10',
'Brendovi':'M3 3h9l10 10-9 9L3 12zM9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
'Showbiz':'m12 2 3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',
'abc':'M2 17l3-10 3 10M3 14h4m4-7h2a2.5 2.5 0 0 1 0 5h-2 2a2.5 2.5 0 0 1 0 5h-2V7m11 1a3 3 0 0 0-4 2v4a3 3 0 0 0 4 2',
'duel':'M9 13A4 4 0 1 0 9 5a4 4 0 1 0 0 8ZM2 21v-2c0-7 14-7 14 0v2M16 5a4 4 0 0 1 0 8m2 2c3 0 4 2 4 5',
'calendar':'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4M8 14h2m4 0h2m-8 3h2',
'flash':'M14 2 4 14h7l-1 8 10-13h-7z',
'infinity':'M12 12C7 2-2 8 3 15c3 4 6 1 9-3 5-10 14-4 9 3-3 4-6 1-9-3',
'cards':'M3 3h18v7H3zm0 11h18v7H3z',
'stack':'M3 5h14v12H3zm4 16h14V9'}
def icon(key):
    return f'<svg class="kt-icon" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="{symbols[key]}"/></svg>'
def card(slug):
    group,mode,key,hr,en,param=entries[slug]
    attrs=f'id="{slug}" data-entry="{param}"'
    if key:
        return f'<a class="kt-topic" href="{quiz_path(slug)}" {attrs}>{icon(key)}{label(hr,en)}</a>'
    _,_,_,desc,desc_en=special[slug]
    sym={'all':'cards','50':'stack','blitz60':'flash','abc_blitz':'flash'}.get(mode,'infinity')
    return f'<a class="kt-option" href="{quiz_path(slug)}" {attrs}>{icon(sym)}<span><strong>{label(hr,en)}</strong><small>{label(desc,desc_en)}</small></span></a>'
def group_grid(group,heading=True):
    index,hr,en=groups[group]
    result=f'<section class="kt-group kt-{group}" id="izbor-{group}">'
    if heading: result+=f'<h2>{href(index,hr,en,"kt-index")}</h2>'
    games=[slug for slug,entry in entries.items() if entry[0]==group]
    result+=''.join(card(k) for k in games if k in special)
    if group!='kviz':
        tag='h3' if heading else 'h2'
        result+=f'<{tag} class="kt-sub">'+label('Tematike','Topics')+f'</{tag}>'
    result+='<div class="kt-grid">'+'\n'.join(card(k) for k in games if k not in special)+'</div></section>'
    return result

def next_quiz(abc_mode=False):
    # Use the same topic keys and destinations as the quiz menu.
    catalog = [[k,t['slug']] for k,t in topics.items() if abc_mode or not t.get('abc_only')]
    catalog += [["Procjena","procjena","special"],["Izbaci uljeza","izbaci-uljeza","special"]]
    data = json.dumps(catalog,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
    return f'''<section class="kt-next" id="kt-next" hidden aria-labelledby="kt-next-title">
<h2 id="kt-next-title" data-label-en="Play next">Odigraj sljedeće</h2>
<div class="kt-next-list"></div>
<script type="application/json">{data}</script>
</section>'''

def wheel():
    # Direct game links and jumps to all three existing sections.
    items = [
        ('kviz-znanost','Znanost','Znanost kviz','Science quiz','blue'),
        ('abc-glazba','Glazba','ABC · Glazba','ABC · Music','mint'),
        ('multiplayer','duel','Multiplayer','Multiplayer','purple'),
        ('kviz-nogomet','Nogomet','Nogomet kviz','Football quiz','mint'),
        ('scroll-nasumicnih-50','stack','Nasumičnih 50','Random 50','purple'),
        ('abc-anticki-rim','AntickiRim','ABC · Antički Rim','ABC · Ancient Rome','gold'),
        ('#izbor-kviz','cards','Tematski kvizovi','Themed quizzes','blue'),
        ('blitz-kviz','flash','Blitz 60s','Blitz 60s','gold'),
        ('#izbor-abc','abc','ABC pitanja','ABC questions','mint'),
        ('dnevnih-30','calendar','Dnevnih 30','Daily 30','blue'),
        ('#izbor-scroll','stack','Scrollanjem do Znanja','Scroll to Knowledge','purple'),
        ('kviz-bez-vremena','infinity','Bez vremena','No timer','blue'),
        ('abc-film','Film','ABC · Film','ABC · Film','mint'),
        ('kviz-gaming','Gaming','Svijet Gaminga','World of Gaming','purple'),
        ('abc-blitz','flash','ABC · Blitz 60s','ABC · Blitz 60s','gold'),
        ('scroll-zemljopis','Zemljopis','Scroll · Zemljopis','Scroll · Geography','purple'),
        ('kviz-sport','Sport','Sport kviz','Sports quiz','blue'),
    ]
    def arrow(direction,hr,en):
        return f'<button type="button" class="kt-turn kt-{direction}" aria-label="{hr}" data-aria-en="{en}" aria-controls="kt-track"><svg aria-hidden="true" viewBox="0 0 20 20"><path d="m12 4-6 6 6 6"/></svg></button>'
    links=[]
    for slug,symbol,hr,en,color in items:
        if not slug.startswith('#') and slug not in entries and slug!='multiplayer':
            raise ValueError(slug)
        dest=quiz_path('online-kviz')+slug if slug.startswith('#') else quiz_path(slug)
        start=' data-start' if slug=='blitz-kviz' else ''
        links.append(f'<div class="kt-slot"><a href="{dest}" class="kt-choice kt-{color}"{start}>{icon(symbol)}{label(hr,en)}</a></div>')
    return '\n'.join([
        '<nav class="kt-wheel" aria-label="Brzi odabir kviza" data-aria-en="Quick quiz picker">',
        '<div class="kt-scale" aria-hidden="true"></div>',
        arrow('prev','Prethodni izbor','Previous choice'),
        '<div class="kt-track" id="kt-track">',*links,'</div>',
        arrow('next-choice','Sljedeći izbor','Next choice'),'</nav>',script('kviz-assets/kolo.js')])

def metadata(slug,scroll):
    title,lead=pages[slug]
    canonical=HOST+'/'+slug
    name=title+' | KvizToGo'
    schema={'@context':'https://schema.org','@type':'CollectionPage' if slug in indexes else 'WebPage','name':title,'description':lead,'url':canonical,'inLanguage':'hr','isPartOf':{'@type':'WebSite','name':'KvizToGo','@id':HOST+'/#web','url':HOST+'/'}}
    css=['kviz-assets/scroll.css'] if scroll else ['kviz-assets/igra.css','daily30.css']
    if slug=='online-kviz': css.append('kviz-assets/kolo.css')
    styles=''.join(f'<link rel="stylesheet" href="{asset(file)}">\n' for file in [*css,'kviz-assets/izbor.css'])
    return f'''<!doctype html>
<html lang="hr">
<head>
<meta charset="UTF-8">
<base href="../">
<meta name="viewport" content="width=device-width,initial-scale=1.0,interactive-widget=resizes-content">
<title>{e(name)}</title>
<meta name="description" content="{e(lead)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<link rel="canonical" href="{canonical}">
<meta name="theme-color" content="#0b1220">
<link rel="icon" type="image/png" href="images/KvizToGo-online-kviz-pitanja.png">
<link rel="apple-touch-icon" href="images/KvizToGo-online-kviz-pitanja.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="KvizToGo">
<meta property="og:locale" content="hr_HR">
<meta property="og:title" content="{e(name)}">
<meta property="og:description" content="{e(lead)}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{HOST}/images/KvizToGo-kvizovi-i-kviz-pitanja.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(name)}">
<meta name="twitter:description" content="{e(lead)}">
<meta name="twitter:image" content="{HOST}/images/KvizToGo-kvizovi-i-kviz-pitanja.png">
<script type="application/ld+json">{json.dumps(schema,ensure_ascii=False)}</script>
{styles}{okvir.assets(asset)}
<script src="christmas.js" defer></script>
</head>'''

def heading(slug):
    title,lead=pages[slug]
    if slug=='online-kviz':
        en='Online quizzes and trivia questions'
        desc='Type your answers, pick A, B or C, or scroll through trivia. Challenge a friend or try the same Daily 30 as everyone else.'
    elif slug in indexes:
        en=next(v[2] for v in groups.values() if v[0]==slug)
        desc={'tematski-kvizovi':'Pick a topic and type your answers at your own pace.','abc-kviz':'Pick one of three answers. Play against the clock, take your time or choose a topic.','scroll-znanje':'Scroll through questions in any order. Check each answer or share a card with a friend.'}[slug]
    else:
        group,mode,key,hr,en,param=entries[slug]
        if key:
            en={'abc':'ABC · ','kviz':'','scroll':'Scroll · '}[group]+en
        elif group=='abc':en='ABC · '+en
        desc={'daily30':'Everyone gets the same 30 questions. Your first attempt today counts. Select a past quiz for practice.','blitz60':'How many correct answers can you type in one minute?','relax':'Type answers to random questions at your own pace.','abc_blitz':'Choose A, B or C before the minute runs out.','abc_relax':'Choose one of three answers at your own pace.','themed':'Test your knowledge of this topic. Type each answer without a time limit.','abc_themed':'Choose one of three answers to each question in this topic.','all':'Scroll through a mix of topics and check your answers one at a time.','50':'Try 50 random questions and check each answer.','topic':'Scroll through a single topic, check each answer and share cards with friends.'}[mode]
    return en, f'<div class="kt-heading"><h1 id="pageHeading" data-label-en="{e(en)}">{e(title)}</h1><p id="pageCopy" data-label-en="{e(desc)}">{e(lead)}</p></div>'

def script(name):return f'<script src="{asset(name)}"></script>'
SUPABASE='<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>'
def page(slug):
    hub=slug in indexes
    main=slug=='online-kviz'
    group,mode,key,hr,en,param=entries.get(slug,('','menu','','','',''))
    scroll=group=='scroll' or slug=='scroll-znanje'
    name,heading_html=heading(slug)
    back='./' if main else quiz_path('online-kviz')+(('#'+slug) if not hub else '')
    source=f' data-scroll-source="{("povijest" if key=="Povijest" else key)}.json"'+(' data-scroll-topic="Povijest"' if key=='Povijest' else '') if mode=='topic' else ''
    attrs=f'data-scroll-mode="{mode}"{source}' if scroll else f'data-quiz-mode="{mode}" data-quiz-topic="{key}" data-question-total="{TOTAL}"'
    head=metadata(slug,scroll)
    if main:head=head.replace('</head>',f'<link rel="stylesheet" href="{asset('kviz-assets/posebni.css')}">\n<link rel="stylesheet" href="{asset('kompletni-kvizovi/moji-grupni-kvizovi.css')}">\n</head>')
    body=[head,f'<body {attrs} data-title-en="{e(name)} | KvizToGo" class="kt-{"hub" if hub else "play"} kt-{group or "menu"}">']
    body.append(okvir.header(back,scroll=scroll))
    if scroll:
        body+=['<main class="wrap">',heading_html]
        if hub:body+=['<div data-scroll-choices>',group_grid('scroll',False),'</div>',script('kviz-assets/stare-veze.js')]
        body+=['<noscript>Za igranje uključi JavaScript.</noscript>','<section class="feed" id="feed"></section><div id="sentinel"></div>']
        if not hub:body.extend([next_quiz(),script('kviz-assets/sljedece.js')])
        body+=['</main>',okvir.footer(),script('kviz-assets/scroll.js'),SUPABASE,script('scroll-tracking.js')]
    else:
        body+=['<main class="page-wrap">']
        if main:body.append('<div id="ktgUpcomingGroupQuizzes" hidden aria-label="Moji grupni kvizovi"></div>')
        body.append(heading_html)
        if main:
            body+=[wheel(),
                   '<div class="mode-pills" id="mode-pills">',fragment('featured'),fragment('daily-choice'),'</div>',
                   '<div class="kt-standards">'+card('blitz-kviz')+card('kviz-bez-vremena')+'</div>',fragment('special-cards')]
            body += [group_grid(k) for k in groups]
            body += [script('kviz-assets/stare-veze.js'),fragment('future')]
        elif hub:
            body += [group_grid('abc' if slug=='abc-kviz' else 'kviz',False)]
        else:
            if mode=='daily30':
                body+=['<div class="kt-countdown">Dnevnih 30 · ⏳ <strong id="daily30-countdown">--:--:--</strong></div>',fragment('daily')]
            game=fragment('game').replace('>Blitz kviz</h2>',f'>{e(hr)}</h2>').replace('Brza pitanja u 60 sekundi','ABC pitanja' if group=='abc' else 'KvizToGo')
            if mode not in ('blitz60','abc_blitz'): game=game.replace('>60.0</span>','>0:00</span>' if mode=='daily30' else '>∞</span>')
            # The grid is the scrollable window while the player is on a phone.
            game=game.replace('<!--NEXT-->',next_quiz(group=='abc'))
            body+=['<noscript>Za igranje uključi JavaScript.</noscript>',game,script('kviz-assets/sljedece.js')]
        if main or mode=='daily30':body.append(fragment('leaderboard'))
        if main:body.append(fragment('how'))
        body+=['</main>',okvir.footer(),SUPABASE,script('kviz-assets/profil.js'),script('daily30.js'),script('leaderboards.js'),script('moderation-messages.js'),script('push-notifications.js'),script('kviz-assets/igra.js')]
        if main:body.append(f'<script src="{asset('kompletni-kvizovi/moji-grupni-kvizovi.js')}" defer></script>')
    return '\n'.join([*body,'</body>','</html>'])

def build(date):
    (ROOT/'kvizovi').mkdir(exist_ok=True)
    okvir.sync_pages(asset,save)
    assert len({p[0] for p in pages.values()}) == len(pages), 'Duplicate title'
    assert len({p[1] for p in pages.values()}) == len(pages), 'Duplicate introduction'
    assert len({entry[-1] for entry in entries.values()}) == len(entries), 'Duplicate game link'
    changed=set()
    for slug in pages:
        output=page(slug)
        if re.search(r"""(?:href|src)\s*=\s*["']/""",output,re.I):
            raise ValueError(f'Root-relative link would leave the project directory in {slug}.html')
        if save(quiz_path(slug),output):changed.add(slug)
    for slug in ('procjena','izbaci-uljeza'):
        path = quiz_path(slug)
        output = (ROOT/path).read_text(encoding='utf8')
        styles = '\n'.join(f'<link rel="stylesheet" href="{asset(name)}">' for name in
                           ('kviz-assets/igra.css','kviz-assets/izbor.css','kviz-assets/posebni.css'))
        special_scripts = '\n'.join(f'<script src="{asset(name)}" defer></script>' for name in
                                    ('kviz-assets/sljedece.js','kviz-assets/posebni-tracking.js','kviz-assets/posebni.js'))
        for key, markup in [('special-assets',styles+'\n'+'<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.118.0" defer></script>'+'\n'+special_scripts),
                            ('special-history',fragment('special-history')),
                            ('special-next',next_quiz())]:
            output, count = re.subn(rf'<!-- ktg:{key} -->.*?<!-- /ktg:{key} -->',
                                    lambda _:okvir.block(key,markup),output,flags=re.S)
            if count != 1: raise ValueError(f'Expected one {key} block in {path}')
        if save(path,output):changed.add(slug)
    # GitHub Pages has no server rewrites. Resolve bookmarks to moved files only.
    old_names = json.dumps(sorted([*pages,'multiplayer','procjena','izbaci-uljeza','zastave-grbovi','prepoznaj-zastavu-drzave']),separators=(',',':'))
    save('404.html',fragment('404').replace('<!--QUIZ_NAMES-->',old_names))
    # Keep unrelated URLs and their timestamps. Quiz canonical URLs follow the existing Hostinger redirect.
    sm=ROOT/'sitemap.xml'
    doc=ET.parse(sm)
    urls={}
    for item in doc.getroot():
        loc=item.find('{*}loc').text
        key=loc.removeprefix(HOST+'/').removesuffix('.html')
        if key in pages or key in ('multiplayer','podrska','legalno'): loc=HOST+'/'+key
        urls[loc]=item.findtext('{*}lastmod')
    for key in [*pages,'multiplayer','kompletni-kvizovi/pub-kvizovi','procjena','izbaci-uljeza','zastave-grbovi','prepoznaj-zastavu-drzave']:
        loc=HOST+'/'+key
        if loc not in urls or key in changed:urls[loc]=date
    xml=['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for loc,mod in urls.items():
        tag=f'<lastmod>{mod}</lastmod>' if mod else ''
        xml.append(f'  <url><loc>{e(loc)}</loc>{tag}</url>')
    save('sitemap.xml','\n'.join(xml+['</urlset>']))
    print(f'{len(pages)} pages, {len(changed)} updated, {len(urls)} sitemap entries, {TOTAL} question IDs')
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--date',type=datetime.date.fromisoformat,default=datetime.date.today())
    build(parser.parse_args().date.isoformat())
