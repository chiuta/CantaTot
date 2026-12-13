#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Validare traduceri: python3 tools/i18n/validate.py <cod> — verifică ui-<cod>.N.json, poster, kit, README."""
import json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(D))
code = sys.argv[1]; bad = 0
def ph(s): return sorted(re.findall(r'\{\w+\}', s))
for i in range(1, 5):
    src = json.load(open(os.path.join(D, 'source.%d.json' % i)))
    p = os.path.join(D, 'ui-%s.%d.json' % (code, i))
    if not os.path.exists(p): print('LIPSEȘTE', p); bad += 1; continue
    t = json.load(open(p))
    for k in src:
        if not k.strip():
            if t.get(k) != k: print('cheie albă modificată', repr(k)); bad += 1
            continue
        if k not in t or not isinstance(t[k], str) or not t[k].strip(): print('cheie lipsă/goală', i, repr(k[:50])); bad += 1; continue
        if ph(k) != ph(t[k]): print('placeholder', repr(k[:50]), repr(t[k][:50])); bad += 1
        if k.startswith(' ') and not t[k].startswith(' '): print('spațiu inițial pierdut', repr(k)); bad += 1
    for k in t:
        if k not in src: print('cheie în plus', repr(k[:50])); bad += 1
p = os.path.join(D, 'poster-%s.json' % code)
if os.path.exists(p):
    a, b = json.load(open(os.path.join(D, 'poster-source.json'))), json.load(open(p))
    if set(a) != set(b): print('poster chei diferite'); bad += 1
else: print('LIPSEȘTE', p); bad += 1
if not os.path.exists(os.path.join(ROOT, 'README.%s.md' % code)): print('LIPSEȘTE README.%s.md' % code); bad += 1
kp = os.path.join(D, 'kit-%s.json' % code)
if os.path.exists(kp):
    a, b = json.load(open(os.path.join(D, 'kit-source.json'))), json.load(open(kp))
    for m in a:
        for k, v in a[m]['en'].items():
            t = b.get(m, {}).get(k)
            if t is None: print('kit lipsă', m, k); bad += 1
            elif isinstance(v, str) and ph(v) != ph(t): print('kit placeholder', m, k); bad += 1
print('OK' if not bad else '%d probleme' % bad)
sys.exit(1 if bad else 0)
