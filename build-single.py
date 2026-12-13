#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Construiește index.html (un singur fișier) din src/ și îl semnează cu kitul FFF.

Pași: inline CSS/JS -> kit FFF (vendor/) -> meta pentru distribuire -> CSP cu hash-uri
-> fff-info (dimensiune, SHA-256 canonic) -> data-fff-hash.
Rulare: python3 build-single.py [fișier_ieșire]   (implicit index.html)
"""
import base64, hashlib, json, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'src') + '/'
SLUG = 'cantatot'
NAME = 'CantaTot'
VERSION = '1.1.0'
UPDATED = '2026-12-13'
HOST = 'https://cantatot.chiuta.ro/'
TITLE = 'CantaTot — învață să cânți la 90 de instrumente'
DESC = ('Școală de muzică interactivă: lecții pas cu pas, instrumente virtuale pe care le cânți în pagină '
        'și un plan de exersare personalizat, pentru 90 de instrumente. Un singur fișier HTML, funcționează offline.')
MODULES = 'core,store,dialog,exit,view,a11y,share,ux,label,bundle,qr,p2p,sync,history,tts'.split(',')


def read(p):
    return open(p, encoding='utf-8').read()


def js(p):
    return read(SRC + p).replace('</script', '<\\/script')


html = read(SRC + 'index.html')
html = html.replace('<link rel="stylesheet" href="css/app.css">', '<style>\n' + read(SRC + 'css/app.css') + '\n</style>')
html, n_scripts = re.subn(r'<script src="(js/[^"]+)"></script>', lambda m: '<script>\n' + js(m.group(1)) + '\n</script>', html)
html = html.replace('{{VERSION}}', VERSION).replace('{{UPDATED}}', UPDATED)

kit = read(os.path.join(ROOT, 'vendor', 'fff-kit-1.8.2.html')).replace('{{SLUG}}', SLUG)


def extend_kit(kit):
    """Adaugă limbile suplimentare (tools/i18n/kit-<cod>.json) la kitul FFF: lista SUP, LOC și JSON-ul fff-i18n."""
    LOC = {'zh': 'zh-CN', 'hi': 'hi-IN', 'ar': 'ar-SA', 'bn': 'bn-BD', 'ru': 'ru-RU', 'ja': 'ja-JP', 'ur': 'ur-PK', 'id': 'id-ID', 'tr': 'tr-TR',
           'ko': 'ko-KR', 'vi': 'vi-VN', 'pl': 'pl-PL', 'uk': 'uk-UA', 'nl': 'nl-NL', 'el': 'el-GR', 'cs': 'cs-CZ', 'sv': 'sv-SE', 'th': 'th-TH', 'fa': 'fa-IR'}
    m = re.search(r'(<script type="application/json" id="fff-i18n">)(.*?)(</script>)', kit, re.S)
    data = json.loads(m.group(2)); added = []
    for code in LOC:
        p = os.path.join(ROOT, 'tools', 'i18n', 'kit-%s.json' % code)
        if not os.path.exists(p): continue
        tr = json.load(open(p, encoding='utf-8'))
        for mod in data:
            data[mod][code] = dict(data[mod]['en'], **tr.get(mod, {}))
        added.append(code)
    if not added: return kit
    kit = kit[:m.start(2)] + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + kit[m.end(2):]
    kit = kit.replace("var SUP = ['ro', 'en', 'fr', 'it', 'es', 'pt', 'hu', 'de'];", "var SUP = ['ro', 'en', 'fr', 'it', 'es', 'pt', 'hu', 'de'%s];" % ''.join(", '%s'" % c for c in added), 1)
    kit = kit.replace("hu: 'hu-HU'};", "hu: 'hu-HU'%s};" % ''.join(", %s: '%s'" % (c, LOC[c]) for c in added), 1)
    return kit


kit = extend_kit(kit)

jsonld = {
    '@context': 'https://schema.org', '@type': 'WebApplication', 'name': NAME, 'description': DESC, 'url': HOST,
    'applicationCategory': 'EducationalApplication', 'operatingSystem': 'Any', 'browserRequirements': 'Requires JavaScript',
    'inLanguage': 'ro', 'isAccessibleForFree': True, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'EUR'},
    'license': 'https://www.apache.org/licenses/LICENSE-2.0', 'image': HOST + 'screenshot.png',
    'author': {'@type': 'Person', 'name': 'chiuta.ro', 'url': 'https://chiuta.ro/'},
}
SW_REG = ("if('serviceWorker' in navigator&&window.isSecureContext&&/^https?:$/.test(location.protocol))addEventListener('load',function(){"
          "var s=navigator.serviceWorker;s.register('./sw.js',{updateViaCache:'none'}).catch(function(){});"
          "s.ready.then(function(r){if(s.controller)return r.update()}).catch(function(){})})")
meta = '\n'.join([
    kit,
    '<meta name="application-version" content="%s">' % VERSION,
    '<meta name="last-updated" content="%s">' % UPDATED,
    '@@CSP@@',
    '<meta name="theme-color" content="#14201d">',
    '<!--fff:pwa:start-->',
    '<link rel="manifest" href="manifest.webmanifest">',
    '<link rel="icon" type="image/png" href="icon-192.png">',
    '<link rel="apple-touch-icon" href="icon-192.png">',
    '<script>' + SW_REG + '</script>',
    '<!--fff:pwa:end-->',
    '<meta name="description" content="%s">' % DESC,
    '<meta name="author" content="chiuta.ro">',
    '<link rel="canonical" href="%s">' % HOST,
    '<link rel="license" href="https://www.apache.org/licenses/LICENSE-2.0">',
    '<meta name="referrer" content="strict-origin-when-cross-origin">',
    '<meta property="og:type" content="website">',
    '<meta property="og:title" content="%s">' % TITLE,
    '<meta property="og:description" content="%s">' % DESC,
    '<meta property="og:url" content="%s">' % HOST,
    '<meta property="og:site_name" content="%s">' % NAME,
    '<meta property="og:locale" content="ro_RO">',
    '<meta property="og:image" content="%sscreenshot.png">' % HOST,
    '<meta property="og:image:width" content="1280">',
    '<meta property="og:image:height" content="800">',
    '<meta property="og:image:alt" content="CantaTot: 90 de instrumente, lecții și instrumente virtuale">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:image" content="%sscreenshot.png">' % HOST,
    '<script type="application/ld+json">%s</script>' % json.dumps(jsonld, ensure_ascii=False, separators=(',', ':')),
])
html = html.replace('<html lang="ro">', '<html lang="ro" data-fff-hash="">')
html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + meta, 1)
html = re.sub(r'<title>.*?</title>', '<title>%s</title>' % TITLE, html, count=1)
html = re.sub(r'<meta name="claude:search" content="[^"]*">', '<meta name="claude:search" content="%s">' % DESC.replace('"', '&quot;'), html, count=1)

# fff-info: după kit, înainte de aplicație
info = {
    'schema': 1, 'slug': SLUG, 'name': 'CantaTot — learn to play 90 instruments', 'version': VERSION, 'updated': UPDATED,
    'description': 'Interactive music school: step-by-step lessons, virtual instruments you play in the page and a personal practice plan for 90 instruments. A single HTML file that works offline.',
    'egress': [], 'permissions': ['clipboard', 'serviceWorker', 'localStorage', 'Web Crypto', 'BroadcastChannel'],
    'storageKeys': ['scoala.'], 'sizeBytes': 0, 'sha256': '',
    'csp': {'present': True, 'directives': {}, 'scriptInline': 'hash', 'connect': "'self' data: blob:"},
    'features': {'export': True, 'import': True, 'i18n': ['ro'], 'pwa': {'manifest': True, 'serviceWorker': True}, 'modules': MODULES},
    'kit': {'version': '1.8.2', 'modules': MODULES}, 'selfSerializing': False, 'exceptions': [],
}


def info_block(i):
    return ('<!--fff:info:start-->\n<script type="application/json" id="fff-info">%s</script>\n<!--fff:info:end-->'
            % json.dumps(i, ensure_ascii=False, separators=(',', ':')))


html = html.replace('<!--fff:kit:end-->', '<!--fff:kit:end-->\n@@INFO@@', 1)

# CSP: hash pentru fiecare <script> inline executabil
hashes = []
for m in re.finditer(r'<script(?P<a>[^>]*)>(?P<b>.*?)</script>', html, re.S):
    if 'application/json' in m.group('a') or 'application/ld+json' in m.group('a'):
        continue
    hashes.append(base64.b64encode(hashlib.sha256(m.group('b').encode('utf-8')).digest()).decode())
hashes = sorted(set(hashes))
dirs = {
    'default-src': "'none'", 'script-src': ' '.join("'sha256-%s'" % h for h in hashes), 'style-src': "'unsafe-inline'",
    'img-src': "'self' data: blob:", 'media-src': "'self' data: blob:", 'connect-src': "'self' data: blob:",
    'manifest-src': "'self'", 'worker-src': "'self'", 'base-uri': "'none'", 'form-action': "'none'", 'upgrade-insecure-requests': '',
}
csp = '; '.join((k + ' ' + v).strip() for k, v in dirs.items())
html = html.replace('@@CSP@@', '<meta http-equiv="Content-Security-Policy" content="%s">' % csp)
info['csp']['directives'] = dict(dirs, **{'script-src': 'sha256×%d' % len(hashes)})
info['csp']['directives']['upgrade-insecure-requests'] = "''"

# dimensiune + SHA-256 canonic (câmpurile data-fff-hash și "sha256" golite)
size = 0
for _ in range(4):
    info['sizeBytes'] = size
    out = html.replace('@@INFO@@', info_block(info))
    canon = out.encode('utf-8')
    new_size = len(canon) + 128          # două valori de 64 de cifre hexa se adaugă la final
    if new_size == size:
        break
    size = new_size
digest = hashlib.sha256(canon).hexdigest()
out = out.replace('data-fff-hash=""', 'data-fff-hash="%s"' % digest, 1).replace('"sha256":""', '"sha256":"%s"' % digest, 1)
outdir = os.path.dirname(os.path.abspath(sys.argv[1])) if len(sys.argv) > 1 else ROOT
json.dump({'name': NAME, 'short_name': NAME, 'id': './', 'start_url': './', 'scope': './', 'display': 'standalone', 'lang': 'ro',
           'description': DESC, 'background_color': '#14201d', 'theme_color': '#14201d', 'categories': ['education', 'music'],
           'icons': [{'src': 'icon-192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any'},
                     {'src': 'icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'},
                     {'src': 'icon-maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}],
           'x_fff_pwa': 1}, open(os.path.join(outdir, 'manifest.webmanifest'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
sw = read(os.path.join(ROOT, 'vendor', 'sw-template.js')).replace('{{SLUG}}', SLUG).replace('{{VERSION}}', VERSION)
open(os.path.join(outdir, 'sw.js'), 'w', encoding='utf-8').write(sw)
dest = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'index.html')
open(dest, 'w', encoding='utf-8').write(out)
print('%d scripturi inline, %d hash-uri CSP, %d octeți, sha256 %s' % (n_scripts, len(hashes), len(out.encode('utf-8')), digest[:12]))
