"""Baut die schlanken Dateien für Besucher und setzt die Version in den HTML-Seiten.

    python3 .claude/schlank.py

Bearbeitet werden immer assets/css, assets/js und assets/chat. Ausgeliefert wird
assets/min: gleicher Inhalt ohne Kommentare und Einrückung. Die Version (?v=) ist
ein Fingerabdruck des Inhalts und ändert sich nur, wenn sich eine Datei ändert.
Nach jeder CSS- oder JS-Änderung laufen lassen, sonst sieht man sie nicht.
"""
import glob, hashlib, os, re
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
Q = ['assets/css/site.css', 'assets/css/verwandlung.css', 'assets/css/leistungen.css', 'assets/chat/chat.css',
     'assets/js/site.js', 'assets/js/verwandlung.js', 'assets/js/leistungen.js', 'assets/chat/chat.js']

def css(s):
    s = re.sub(r'/\*.*?\*/', '', s, flags=re.S)
    return '\n'.join(z.strip() for z in s.splitlines() if z.strip()) + '\n'

def js(s):
    # Nur Kommentare, die allein in ihrer Zeile stehen. Alles andere bleibt unangetastet.
    s = re.sub(r'(?m)^[ \t]*/\*.*?\*/[ \t]*\n', '', s, flags=re.S)
    s = re.sub(r'(?m)^[ \t]*//.*\n', '', s)
    return '\n'.join(z.strip() for z in s.splitlines() if z.strip()) + '\n'

os.makedirs('assets/min', exist_ok=True)
v = {}
for q in Q:
    s = open(q, encoding='utf-8').read()
    assert '`' not in s or q.endswith('.css'), q + ': Vorlagentext mit Backticks, Einrückung wäre nicht sicher'
    k = css(s) if q.endswith('.css') else js(s)
    n = os.path.basename(q)
    open('assets/min/' + n, 'w', encoding='utf-8').write(k)
    v[q] = (n, hashlib.sha256(k.encode()).hexdigest()[:8])
    print(n, len(s), '->', len(k))
for f in glob.glob('*.html'):
    s = alt = open(f, encoding='utf-8').read()
    for q, (n, h) in v.items():
        s = re.sub(r'/(?:%s|assets/min/%s)\?v=\w+' % (re.escape(q), re.escape(n)), '/assets/min/%s?v=%s' % (n, h), s)
    if s != alt: open(f, 'w', encoding='utf-8').write(s)
