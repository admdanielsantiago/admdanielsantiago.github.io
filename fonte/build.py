#!/usr/bin/env python3
"""Gera o site em páginas separadas a partir do HTML único (SPA).

Uso: python3 build.py <spa.html> <pasta do repositório>

- Cada página do SPA vira <slug>/index.html, com título, descrição e
  endereço próprios; a página inicial vira index.html.
- Menu, rodapé, estilos e scripts vêm do mesmo HTML único: muda-se lá,
  e todas as páginas mudam juntas.
- Os estilos e o script vão para arquivos compartilhados com um código
  no nome, para o navegador não guardar a versão antiga.
"""
import sys, re, os, glob, hashlib, html as H, datetime

src, repo = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
SITE = 'https://dsantiago.com.br'

SLUG = {
    'home': '', 'sobre': 'quem-sou-eu', 'gestor': 'gestor-publico',
    'carteira': 'carteira-de-projetos', 'compliance': 'integridade',
    'inovacao': 'inovacao', 'sustentabilidade': 'sustentabilidade',
    'relatorios': 'relatorios', 'voluntariado': 'voluntariado',
    'docencia': 'docencia', 'avaliador-bancas': 'bancas-avaliadoras',
    'palestras': 'palestras', 'mentoria': 'mentoria',
    'cursos-workshops': 'cursos-e-workshops', 'pesquisa': 'pesquisa',
    'publicacoes-cientificas': 'publicacoes-cientificas', 'livros': 'livros',
    'artigos-opiniao': 'artigos-de-opiniao', 'pareceres': 'pareceres',
    'reconhecimentos': 'reconhecimentos', 'premios': 'premios',
    'na-midia': 'na-midia', 'privacidade': 'privacidade', 'contato': 'contato',
}
def url(pid):
    return '/' if pid == 'home' else '/' + SLUG[pid] + '/'

# ── partes do documento ─────────────────────────────────────────────
head_open = s[:s.find('</head>')]
body_tag = re.search(r'<body[^>]*>', s)
main_tag = re.search(r'<main[^>]*>', s)
main_end = s.find('</main>')
prefix = s[body_tag.end():main_tag.start()]          # skip link, menu, menu do celular
pages_html = s[main_tag.end():main_end]
after_main = s[main_end + len('</main>'):s.rfind('</body>')]

starts = [(m.start(), m.group(1)) for m in re.finditer(r'<div class="page[^"]*" id="page-([\w-]+)"', pages_html)]
assert set(p for _, p in starts) == set(SLUG), set(p for _, p in starts) ^ set(SLUG)
PAGES = {}
for k, (a, pid) in enumerate(starts):
    b = starts[k + 1][0] if k + 1 < len(starts) else len(pages_html)
    seg = pages_html[a:b]
    seg = re.sub(r'\n<!-- [^\n]*-->\s*$', '\n', seg.rstrip()) + '\n'
    seg = re.sub(r'^<div class="page([^"]*)"', lambda m: '<div class="page' + ('' if 'active' in m.group(1).split() else ' active') + m.group(1).replace(' active', '') + ('' if 'active' not in m.group(1).split() else ' active') + '"', seg)
    PAGES[pid] = seg

# ── estilos e script compartilhados ────────────────────────────────
styles = list(re.finditer(r'<style>([\s\S]*?)</style>', head_open))
main_css = styles[-1]
css = main_css.group(1).strip() + '\n'
scripts = list(re.finditer(r'<script>([\s\S]*?)</script>', after_main))
assert len(scripts) == 1
js = scripts[0].group(1)

def must(old, new):
    global js
    assert js.count(old) == 1, old[:60]
    js = js.replace(old, new)

PAGE_URL = '{' + ','.join(f"'{k}':'{url(k)}'" for k in SLUG) + '}'
# contagem de visitas pelo endereço real da página
must("sc.onload=()=>{ const p=document.body.getAttribute('data-page')||'home'; gcCount(p==='home'?'/':'/'+p, document.title); };",
     "sc.onload=()=>{ gcCount(location.pathname, document.title); };")
# showPage agora abre a página pelo endereço
a = js.find('function showPage(id){'); b = js.find('function toSec(sec){')
js = js[:a] + ("const PAGE_URL=" + PAGE_URL + ";\n"
    "const CURRENT=document.body.getAttribute('data-page')||'home';\n"
    "function showPage(id){\n"
    "  if(id===CURRENT){ try{ window.scrollTo({top:0,behavior:scrollBeh()}); }catch(e){ window.scrollTo(0,0); } focusHeading(document.querySelector('.page.active')); return; }\n"
    "  if(PAGE_URL[id]) location.href=PAGE_URL[id];\n"
    "}\n") + js[b:]
# goSection: abre a outra página já na seção
a = js.find('function goSection(id,sec){'); b = js.find('// ─── Copiar com formatação')
js = js[:a] + ("function goSection(id,sec){\n"
    "  if(id===CURRENT){ toSec(sec); return; }\n"
    "  if(PAGE_URL[id]) location.href=PAGE_URL[id]+'#'+sec;\n"
    "}\n") + js[b:]
# formulário só existe na página de contato
must("document.querySelectorAll('input[name=\"cf-motivo\"]').forEach(r=>r.addEventListener('change',()=>{ cfEscolhaManual=true; cfAtualizaMotivo(); }));",
     "if(document.getElementById('cf-form')){\ndocument.querySelectorAll('input[name=\"cf-motivo\"]').forEach(r=>r.addEventListener('change',()=>{ cfEscolhaManual=true; cfAtualizaMotivo(); }));")
must("['cf-nome','cf-email','cf-msg'].forEach(id=>document.getElementById(id).addEventListener('input',()=>cfLimpaErro(id)));",
     "['cf-nome','cf-email','cf-msg'].forEach(id=>document.getElementById(id).addEventListener('input',()=>cfLimpaErro(id)));\n"
     "// motivo sugerido conforme a página de onde a pessoa veio\n"
     "try{ if(document.referrer){ const r=new URL(document.referrer); if(r.origin===location.origin){ for(const k in PAGE_URL){ if(PAGE_URL[k]===r.pathname){ cfSugereMotivo(k); break; } } } } }catch(e){}\n"
     "}")
js += ("\n// iframes da página carregam ao abrir\n"
       "document.querySelectorAll('.page.active iframe[data-src]').forEach(f=>{ if(!f.getAttribute('src')) f.setAttribute('src',f.getAttribute('data-src')); });\n")
js = js.strip() + '\n'

def h8(t): return hashlib.sha1(t.encode()).hexdigest()[:8]
for d in ('assets/css', 'assets/js'):
    os.makedirs(os.path.join(repo, d), exist_ok=True)
for f in glob.glob(os.path.join(repo, 'assets/css/site.*.css')) + glob.glob(os.path.join(repo, 'assets/js/site.*.js')):
    os.remove(f)
css_path = f'/assets/css/site.{h8(css)}.css'
js_path = f'/assets/js/site.{h8(js)}.js'
open(repo + css_path, 'w', encoding='utf-8').write(css)
open(repo + js_path, 'w', encoding='utf-8').write(js)

head_base = head_open[:main_css.start()] + f'<link rel="stylesheet" href="{css_path}">\n' + head_open[main_css.end():]
foot = after_main[:scripts[0].start()] + f'<script src="{js_path}"></script>\n' + after_main[scripts[0].end():]

# ── links: onclick vira endereço de verdade ─────────────────────────
def linkify(chunk, current, nav=False):
    def fix(m):
        tag = m.group(0)
        oc = re.search(r' onclick="([^"]*)"', tag).group(1)
        g = re.match(r"goSection\('([\w-]+)','([\w-]+)'\)", oc)
        p = re.match(r"showPage\('([\w-]+)'\)", oc)
        if g: href = url(g.group(1)) + '#' + g.group(2); target = g.group(1)
        elif p: href = url(p.group(1)); target = p.group(1)
        else: return tag
        t = re.sub(r' onclick="[^"]*"', '', tag)
        t = t.replace(' role="link"', '').replace(' tabindex="0"', '')
        t = '<a href="' + href + '"' + t[2:]
        if nav and target == current and not g:
            t = t[:-1] + ' aria-current="page">'
        return t
    return re.sub(r'<a\b[^>]*\bonclick="(?:showPage|goSection)\([^"]*"[^>]*>', fix, chunk)

# ── cabeçalho de cada página ───────────────────────────────────────
TITLES = dict(re.findall(r"'?([\w-]+)'?:'([^']+)'", re.search(r'const PAGE_TITLES=\{([^}]*)\}', s).group(1)))
home_title = re.search(r'<title>(.*?)</title>', s).group(1)
home_desc = re.search(r'<meta name="description" content="([^"]*)"', s).group(1)
ld = re.findall(r'<script type="application/ld\+json">[\s\S]*?</script>\n?', head_base)
LD_PERSON, LD_PUBS = ld[0], ld[1]
LD_PAGES = {'home': [LD_PERSON, LD_PUBS], 'sobre': [LD_PERSON], 'pesquisa': [LD_PUBS], 'publicacoes-cientificas': [LD_PUBS]}

def describe(pid):
    if pid == 'home': return home_desc
    m = re.search(r'<p class="hm-lead">([\s\S]*?)</p>', PAGES[pid])
    t = H.unescape(re.sub(r'<[^>]+>', '', m.group(1))) if m else home_desc
    t = re.sub(r'\s+', ' ', t).strip()
    if len(t) > 160:
        t = t[:157].rsplit(' ', 1)[0].rstrip(',;:') + '…'
    return t

def head_for(pid, title, desc, canon, robots='index, follow'):
    h = head_base
    for l in ld: h = h.replace(l, '')
    e = lambda x: H.escape(x, quote=True)
    rep = [
        (r'<title>.*?</title>', f'<title>{e(title)}</title>'),
        (r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{e(desc)}">'),
        (r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{e(title)}">'),
        (r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{e(desc)}">'),
        (r'<meta name="twitter:title" content="[^"]*">', f'<meta name="twitter:title" content="{e(title)}">'),
        (r'<meta name="twitter:description" content="[^"]*">', f'<meta name="twitter:description" content="{e(desc)}">'),
        (r'<meta name="robots" content="[^"]*">', f'<meta name="robots" content="{robots}">'),
    ]
    for pat, new in rep:
        assert len(re.findall(pat, h)) == 1, pat
        h = re.sub(pat, lambda m: new, h)
    if canon:
        h = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{SITE}{canon}">', h)
        h = re.sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{SITE}{canon}">', h)
    else:
        h = re.sub(r'<link rel="canonical" href="[^"]*">\n?', '', h)
        h = re.sub(r'<meta property="og:url" content="[^"]*">\n?', '', h)
    extra = ''.join(LD_PAGES.get(pid, []))
    return h.rstrip() + '\n' + extra + '</head>\n'

def page_doc(pid, content, title, desc, canon, robots='index, follow'):
    body = body_tag.group(0).replace('data-page="home"', f'data-page="{pid}"')
    return (head_for(pid, title, desc, canon, robots) + body
            + linkify(prefix, pid, nav=True) + main_tag.group(0) + '\n'
            + linkify(content, pid) + '\n</main>' + linkify(foot, pid) + '</body>\n</html>\n')

written = []
for pid in SLUG:
    title = home_title if pid == 'home' else TITLES[pid] + ' — Daniel Santiago'
    doc = page_doc(pid, PAGES[pid], title, describe(pid), url(pid))
    path = os.path.join(repo, 'index.html' if pid == 'home' else SLUG[pid] + '/index.html')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w', encoding='utf-8').write(doc)
    written.append((pid, path, len(doc)))

# ── página 404 ─────────────────────────────────────────────────────
nf = ('<div class="page active" id="page-erro">\n  <section class="hm hm-hero tp-hero">\n    <div class="hm-wrap">\n'
      '      <div class="hm-hero-copy">\n        <p class="hm-kicker"><span>Erro 404</span></p>\n'
      '        <h1>Página não <em>encontrada.</em></h1>\n'
      '        <p class="hm-lead">O endereço pode ter mudado. Comece pela página inicial ou escolha um tema no menu.</p>\n'
      '        <p><a href="/" class="hm-btn">Ir para a página inicial</a></p>\n'
      '      </div>\n    </div>\n  </section>\n</div>\n')
open(os.path.join(repo, '404.html'), 'w', encoding='utf-8').write(
    page_doc('erro', nf, 'Página não encontrada — Daniel Santiago', home_desc, None, 'noindex'))

# ── mapa do site ───────────────────────────────────────────────────
today = datetime.date.today().isoformat()
sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for pid in SLUG:
    sm.append(f'  <url><loc>{SITE}{url(pid)}</loc><lastmod>{today}</lastmod></url>')
sm.append('</urlset>')
open(os.path.join(repo, 'sitemap.xml'), 'w').write('\n'.join(sm) + '\n')

print('css', css_path, len(css)//1024, 'KB · js', js_path, len(js)//1024, 'KB')
for pid, path, n in written:
    print(f'{url(pid):32s} {n//1024:4d} KB')
