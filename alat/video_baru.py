"""Cari video terbaru dari channel yang dipercayai dan tulis baru.js.
Tambah atau buang channel dalam CHANNEL. Video hanya masuk kalau YouTube
sahkan ia boleh dimainkan dalam app dan memang milik channel itu."""
import json, re, sys, time, urllib.error, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FAIL = ROOT / 'baru.js'
# Topik 'baru' = channel budak, 'geng' = YouTuber kegemaran.
SIMPAN = {'baru': 10, 'geng': 20}  # video paling baru yang disimpan bagi setiap channel
# id channel, nama dalam app, bahasa, umur dari, umur hingga, topik
CHANNEL = [
    ('UCiZL26ScfRZDdEAkkPJgJbA', 'Omar & Hana', 'ms', 4, 9, 'baru'),
    ('UCr9QW8w8CvVAe3MSWZCAn-Q', 'Didi & Friends', 'ms', 4, 8, 'baru'),
    ('UCR1c65UsjpaVgcLKa7eM1tg', "Les' Copaque Production", 'ms', 4, 12, 'baru'),
    ('UCRFIPG2u1DxKLNuE3y2SjHA', 'SciShow Kids', 'en', 5, 11, 'baru'),
    ('UCoookXUzPciGrEZEXmh4Jjg', 'Sesame Street', 'en', 4, 7, 'baru'),
    ('UCPypMJ6WvDh0gEzZvSuaepQ', 'Aqil Zulkiflee', 'ms', 4, 12, 'geng'),
    ('UCgFsd6QZJzE15hQaXU0MNdg', 'Aqil Zulkiflee Gaming', 'ms', 4, 12, 'geng'),
    ('UCF2rBO-foAkR4joGoJqg8kw', 'mizzatie', 'ms', 4, 12, 'geng'),  # Dinda & Kasih
    ('UCveDces0mASX0yeViTDAZTg', 'Faiq Freestyle', 'ms', 4, 12, 'geng'),
]
BUANG = re.compile(r'#?shorts?\b|\blive\b|24/7|teaser|trailer|treler|promo|iklan|pepsodent|indonesia|marathon|akan datang|coming soon|fun run|trivia|christmas|xmas|santa|halloween|festive|holiday', re.I)

# Kompilasi berjam-jam. Tak dipakai untuk YouTuber sebab banyak tajuk mereka bermula dengan "24 JAM".
BUANG_PANJANG = re.compile(r'\bjam\b|\bhours?\b', re.I)
# Tapisan tambahan ikut tajuk untuk YouTuber: hantu, seram dan game dewasa.
BUANG_GENG = re.compile(r'hantu|seram|pocong|sihir|horror|scary|haunted|demon|zombie|bloodmoon|anomaly|keep the door|99 night|kkn|bunuh|\bgta\b|attack on titan|pregnant|isteri', re.I)


def ambil(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'jom-tonton/1.0', 'Accept-Language': 'en'})
    with urllib.request.urlopen(req, timeout=20) as r:
        return r.read().decode('utf-8', 'replace')


def dari_rss(cid):
    ns = {'a': 'http://www.w3.org/2005/Atom', 'y': 'http://www.youtube.com/xml/schemas/2015'}
    for cuba in range(3):
        try:
            akar = ET.fromstring(ambil('https://www.youtube.com/feeds/videos.xml?channel_id=' + cid))
            return [(e.findtext('y:videoId', '', ns), e.findtext('a:title', '', ns))
                    for e in akar.findall('a:entry', ns)
                    if '/shorts/' not in e.find('a:link', ns).get('href', '')]
        except (urllib.error.URLError, ET.ParseError, TimeoutError):
            time.sleep(2 + cuba * 3)
    return None


def dari_halaman(cid):
    """Sandaran bila RSS YouTube gagal."""
    m = re.search(r'var ytInitialData = (\{.*?\});</script>', ambil(f'https://www.youtube.com/channel/{cid}/videos?hl=en'), re.S)
    hasil = []

    def jalan(o):
        if isinstance(o, dict):
            v = o.get('lockupViewModel')
            if v and v.get('contentType') == 'LOCKUP_CONTENT_TYPE_VIDEO':
                hasil.append((v['contentId'], v['metadata']['lockupMetadataViewModel']['title']['content']))
            for x in o.values():
                jalan(x)
        elif isinstance(o, list):
            for x in o:
                jalan(x)
    if m:
        jalan(json.loads(m[1]))
    return hasil


def sah(vid, cid_nama):
    url = 'https://www.youtube.com/oembed?format=json&url=' + urllib.parse.quote(f'https://www.youtube.com/watch?v={vid}')
    try:
        return cid_nama.lower() in json.loads(ambil(url))['author_name'].lower()
    except (urllib.error.URLError, ValueError, KeyError, TimeoutError):
        return False


def kemas(tajuk, nama):
    kata = [b.strip(' -:') for b in re.split(r'\s[|I]\s', re.sub(r'[^\w\s&\'’.,!?:()|/-]', '', tajuk))]
    umum = re.compile(r'^(lagu|kisah|kompilasi|cerita|islamic|scishow|sesame|didi|omar)\b.*(kanak|songs|kids|street|friends|hana)', re.I)
    baik = [k for k in kata if k and k.lower() != nama.lower() and not umum.search(k)]
    return re.sub(r'\s+', ' ', (baik or [k for k in kata if k] or [tajuk])[0])[:70]


def cari(c, lama, pilihan):
    cid, nama, l, dari, hingga, topik = c
    had = SIMPAN[topik]
    kenal = {v['id']: v for v in lama if v['by'] == nama}
    ada = [v for v in lama if v['by'] == nama and v['id'] not in pilihan]
    try:
        senarai = dari_rss(cid) or []
        if len(senarai) < had * 2:  # RSS kadang gagal, atau penuh dengan Shorts
            senarai = list(dict(senarai + dari_halaman(cid)).items())
    except Exception as e:
        print('ralat', nama, e)
        senarai = []
    siap, baru = [], 0
    for vid, tajuk in senarai:
        if len(siap) >= had:
            break
        if not re.fullmatch(r'[\w-]{11}', vid) or vid in pilihan or BUANG.search(tajuk) or (BUANG_GENG if topik == 'geng' else BUANG_PANJANG).search(tajuk):
            continue
        if vid in kenal:
            siap.append(kenal[vid])
        elif sah(vid, nama):
            siap.append({'id': vid, 't': kemas(tajuk, nama), 'c': topik, 'l': l, 'a': [dari, hingga], 'by': nama})
            baru += 1
    print(nama, 'dibaca:', len(senarai), 'disimpan:', len(siap), 'baru:', baru)
    ada_id = {v['id'] for v in siap}
    return (siap + [v for v in ada if v['id'] not in ada_id])[:had], bool(senarai)


def main():
    lama = json.loads(FAIL.read_text('utf-8').split('=', 1)[1].rstrip(';\n')) if FAIL.exists() else []
    pilihan = set(re.findall(r"^V\('([\w-]{11})'", (ROOT / 'videos.js').read_text('utf-8'), re.M))
    with ThreadPoolExecutor(5) as ex:
        hasil = list(ex.map(lambda c: cari(c, lama, pilihan), CHANNEL))
    if not any(ok for _, ok in hasil):
        sys.exit('YouTube tak dapat dicapai. Senarai lama dikekalkan.')
    FAIL.write_text('const BARU=' + json.dumps([v for h, _ in hasil for v in h], ensure_ascii=False, indent=0) + ';\n', 'utf-8')


main()
