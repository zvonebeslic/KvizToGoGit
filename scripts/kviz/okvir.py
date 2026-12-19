"""Shared static navigation. Run generate.py after editing header.html or footer.html.

Render the links before any page scripts attach listeners. This also keeps the
navigation available to crawlers and to visitors without JavaScript.
"""
from pathlib import Path
from html import escape
import re

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
HEADER = (HERE/'header.html').read_text(encoding='utf8').strip()
FOOTER = (HERE/'footer.html').read_text(encoding='utf8').strip()

# Pages with their own scripts and layouts. Quiz pages provide their own back URL.
PAGES = {
    'index.html': None, 'podrska.html': './', 'legalno.html': './',
    'login.html': './', 'profil.html': './', 'reset-lozinke.html': 'login.html',
    'kvizovi/multiplayer.html': 'kvizovi/online-kviz.html',
    'kompletni-kvizovi/pub-kvizovi.html': '../kvizovi/online-kviz.html',
    'kompletni-kvizovi/grupni-kviz.html': 'pub-kvizovi.html',
    'kompletni-kvizovi/kviz-uzivo.html': 'pub-kvizovi.html',
    'kompletni-kvizovi/prijenos-pub-kvizova.html': 'pub-kvizovi.html',
}

def block(name, markup):
    return f'<!-- ktg:{name} -->\n{markup}\n<!-- /ktg:{name} -->'

def assets(asset, prefix=''):
    css = prefix+asset('kviz-assets/okvir.css')
    js = prefix+asset('kviz-assets/okvir.js')
    return block('assets', f'<link rel="stylesheet" href="{css}">\n<script src="{js}" defer></script>')

def header(back, page='', prefix='', scroll=False):
    source = HEADER.replace('class="brand-logo" href="./"', f'class="brand-logo" href="{prefix or "./"}"')
    # Keep the native studio and profile back handlers (saving and view changes).
    link = re.search(r'<a class="kt-return".*?</a>', source).group()
    def button(name):
        return link.replace('<a ', f'<button id="{name}" type="button" ').replace(' href="./"', '').replace('</a>', '</button>')
    target = link.replace('href="./"', f'href="{escape(back or "./")}"')
    if not back:
        source = source.replace('site-header kt-header','site-header kt-header kt-home')
        target = ''
    elif page == 'profil.html':
        target = button('back-btn')
    elif page == 'kviz-uzivo.html':
        target = button('topHome') + target
    source = source.replace(link, target)

    if prefix:
        # The pub quiz screens have no language switch.
        source = re.sub(r'    <div class="header-side header-side--left">.*?</div>\n', '', source, flags=re.S)
    elif scroll or page == 'reset-lozinke.html':
        source = source.replace('language-cycle-btn','langBtn' if scroll else 'lang-btn')
    # Keep existing signed-in profile checks where the page supplies them.
    if page in ('login.html','profil.html','reset-lozinke.html'):
        home = '''<a class="login-btn" href="./" id="home-btn" data-home aria-label="Početna">
        <svg class="login-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m3 12 9-8 9 8m-16-2v10h14V10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </a>'''
        source = re.sub(r'<button class="login-btn".*?</button>', home, source, flags=re.S)
    elif prefix or scroll or page == 'multiplayer.html':
        source = source.replace('<button class="login-btn" type="button"',f'<a class="login-btn" href="{prefix}profil.html"')
        source = source.replace('</svg>\n      </button>', '</svg>\n      </a>')
    return block('header.html', source)

def footer(prefix=''):
    return block('footer.html', re.sub(r'href="(?=podrska\.html|legalno\.html)', f'href="{prefix}', FOOTER))

def sync_pages(asset, save):
    for path, back in PAGES.items():
        # Online pages use a project-root <base>. Pub pages are directory-relative.
        prefix = '../' if path.startswith('kompletni-kvizovi/') else ''
        source = (ROOT/path).read_text(encoding='utf8')
        for key, markup in [('assets',assets(asset,prefix)),('header.html',header(back,Path(path).name,prefix)),('footer.html',footer(prefix))]:
            pattern = rf'<!-- ktg:{re.escape(key)} -->.*?<!-- /ktg:{re.escape(key)} -->'
            source, count = re.subn(pattern, lambda _:markup, source, flags=re.S)
            if count != 1:
                raise ValueError(f'Expected one {key} block in {path}')
        save(path,source)
