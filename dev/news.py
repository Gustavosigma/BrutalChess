"""Gera news.json com as últimas notícias de xadrez (roda no GitHub Actions todo dia)."""
import json, re, urllib.request, xml.etree.ElementTree as ET, datetime, html, os
FEEDS = [('Chess.com', 'https://www.chess.com/rss/news'), ('ChessBase', 'https://en.chessbase.com/feed'), ('Lichess', 'https://lichess.org/@/Lichess/blog.atom')]
A = '{http://www.w3.org/2005/Atom}'
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (BrutalChess news bot)'}), timeout=30).read()
def clean(t):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', t or ''))).strip()
items = []
for src, url in FEEDS:
    try:
        root = ET.fromstring(get(url))
        for it in root.iter('item'):
            items.append({'s': src, 't': clean(it.findtext('title')), 'u': it.findtext('link'), 'd': it.findtext('pubDate') or '', 'x': clean(it.findtext('description'))[:180]})
        for it in root.iter(A + 'entry'):
            ln = it.find(A + 'link')
            items.append({'s': src, 't': clean(it.findtext(A + 'title')), 'u': ln.get('href') if ln is not None else '', 'd': it.findtext(A + 'updated') or it.findtext(A + 'published') or '', 'x': clean(it.findtext(A + 'summary') or it.findtext(A + 'content'))[:180]})
    except Exception as e:
        print('feed falhou', src, e)
def ts(d):
    for f in ('%a, %d %b %Y %H:%M:%S %z', '%a, %d %b %Y %H:%M:%S %Z', '%Y-%m-%dT%H:%M:%S%z', '%Y-%m-%dT%H:%M:%S.%f%z'):
        try:
            return datetime.datetime.strptime(d.replace('Z', '+0000'), f).timestamp()
        except Exception:
            pass
    return 0
for i in items:
    i['ts'] = int(ts(i['d']))
    del i['d']
items = [i for i in items if i['t'] and i['u']]
items.sort(key=lambda i: -i['ts'])
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'news.json')
json.dump({'updated': int(datetime.datetime.now().timestamp()), 'items': items[:24]}, open(out, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(items), 'notícias')
