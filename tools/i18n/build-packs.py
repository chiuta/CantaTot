#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Generează src/js/i18n/<cod>.js din tools/i18n/ui-<cod>.N.json și actualizează tag-urile <script> din src/index.html."""
import glob, json, os, re
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(D))
OUT = os.path.join(ROOT, 'src', 'js', 'i18n'); os.makedirs(OUT, exist_ok=True)
codes = []
for p in sorted(glob.glob(os.path.join(D, 'ui-*.1.json'))):
    code = os.path.basename(p).split('-')[1].split('.')[0]
    m = {}
    for i in range(1, 5):
        q = os.path.join(D, 'ui-%s.%d.json' % (code, i))
        if not os.path.exists(q): m = None; break
        m.update(json.load(open(q, encoding='utf-8')))
    if not m: continue
    m = {k: v for k, v in m.items() if v != k}
    open(os.path.join(OUT, code + '.js'), 'w', encoding='utf-8').write(
        '/* SPDX-License-Identifier: Apache-2.0 */\nSchool.i18n.add(%s, %s);\n' % (json.dumps(code), json.dumps(m, ensure_ascii=False, separators=(',', ':'))))
    codes.append(code)
idx = os.path.join(ROOT, 'src', 'index.html'); h = open(idx, encoding='utf-8').read()
tags = ''.join('<script src="js/i18n/%s.js"></script>\n' % c for c in codes)
h = re.sub(r'(<script src="js/core.js"></script>\n)(<script src="js/i18n/[^\n]*\n)*', lambda m: m.group(1) + tags, h, count=1)
open(idx, 'w', encoding='utf-8').write(h)
print('pachete:', ' '.join(codes))
