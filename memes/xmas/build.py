import json, os, html
D=os.path.dirname(os.path.abspath(__file__)); O='/tmp/memes'
E=lambda s: s  # trusted own text
EARTH='''<svg style="position:absolute;left:400px;top:780px" width="280" height="280" viewBox="0 0 280 280">
<defs><clipPath id="c"><circle cx="140" cy="140" r="126"/></clipPath></defs>
<circle cx="140" cy="140" r="132" fill="#9FD3F0" opacity=".25"/>
<g clip-path="url(#c)"><rect width="280" height="280" fill="#2F6FB8"/>
<path d="M60 70 q40 -30 80 0 q20 30 -10 50 q-30 10 -40 40 q-30 -10 -40 -40 z" fill="#4E9A4E"/>
<path d="M170 150 q40 0 50 40 q-20 40 -60 30 q-10 -40 10 -70 z" fill="#C9A15A"/>
<path d="M30 160 q30 10 60 -10 q30 30 70 20" stroke="#fff" stroke-width="12" fill="none" opacity=".8" stroke-linecap="round"/>
<path d="M120 40 q40 10 90 -5" stroke="#fff" stroke-width="10" fill="none" opacity=".8" stroke-linecap="round"/>
<rect x="0" y="175" width="280" height="120" fill="#0B1230" opacity=".72"/></g>
<circle cx="140" cy="140" r="126" fill="none" stroke="#1E2340" stroke-width="6"/></svg>'''
CAKE='''<svg style="position:absolute;left:600px;top:1300px" width="300" height="320" viewBox="0 0 300 320">
<rect x="120" y="210" width="60" height="100" fill="#8A5A32" stroke="#1E2340" stroke-width="6"/>
<rect x="40" y="196" width="220" height="24" rx="10" fill="#F4EFE4" stroke="#1E2340" stroke-width="6"/>
<path d="M60 196 v-80 q90 -40 180 0 v80 z" fill="#6A3A22" stroke="#1E2340" stroke-width="6"/>
<path d="M60 120 q90 -40 180 0 q-10 26 -30 10 q-20 24 -40 4 q-20 24 -40 2 q-20 22 -40 0 q-20 20 -30 -16z" fill="#FBF3DC" stroke="#1E2340" stroke-width="5"/>
<circle cx="100" cy="160" r="7" fill="#C8323A"/><circle cx="150" cy="172" r="7" fill="#2E2018"/><circle cx="200" cy="158" r="7" fill="#C8323A"/><circle cx="125" cy="182" r="6" fill="#E0A030"/><circle cx="180" cy="184" r="6" fill="#2E2018"/>
<circle cx="150" cy="78" r="11" fill="#C8323A" stroke="#1E2340" stroke-width="4"/><path d="M150 68 q10 -20 24 -18" stroke="#2E8A5A" stroke-width="6" fill="none"/>
<text x="20" y="60" font-size="54" fill="#F6CF6A" stroke="#8A5A12" stroke-width="2">✦</text><text x="250" y="110" font-size="40" fill="#F6CF6A" stroke="#8A5A12" stroke-width="2">✦</text></svg>'''
BUCKET='''<svg style="position:absolute;left:630px;top:1100px" width="240" height="260" viewBox="0 0 240 260">
<g stroke="#1E2340" stroke-width="6" stroke-linejoin="round">
<ellipse cx="80" cy="64" rx="34" ry="28" fill="#C98A3A"/><rect x="66" y="80" width="14" height="40" fill="#F4EFE4"/>
<ellipse cx="150" cy="54" rx="36" ry="30" fill="#B8772E"/><ellipse cx="118" cy="74" rx="34" ry="28" fill="#D69A48"/>
<path d="M28 96 h184 l-24 150 h-136 z" fill="#FBF3DC"/>
<path d="M58 96 l12 150 h24 l-6 -150z M110 96 l2 150 h24 l4 -150z M162 96 l-8 150 h22 l14 -150z" fill="#C8323A" stroke-width="0"/>
<path d="M28 96 h184 l-24 150 h-136 z" fill="none"/>
<rect x="20" y="86" width="200" height="20" rx="8" fill="#FBF3DC"/></g></svg>'''
MEMES=[
 dict(id='xmas1-cake', kicker='THALASSERY, KERALA · 1883',
  L=('cake1', 'British merchant: <q>Bake me a Christmas cake like this one. Soak the fruit in French brandy.</q>', ''),
  R=('cake2', 'Mambally Bapu, who had never baked a cake:', '<q>Say less.</q> <i>(uses the local brew)</i>', CAKE),
  foot='Brown tasted it, said <b>“Excellent”</b> and ordered 12 more. <b>India’s first Christmas cake.</b>'),
 dict(id='xmas2-ban', kicker='MASSACHUSETTS BAY COLONY · 1659',
  L=('mass1', 'Me on 25 December:', '<q>Merry Christmas! Day off, big feast!</q>'),
  R=('mass2', 'The Puritan court:', '<q>That’ll be five shillings.</q>'),
  foot='A real law from 1659 to 1681: a fine for anyone caught <b>feasting or skipping work on Christmas.</b>'),
 dict(id='xmas3-jinglebells', kicker='GEMINI 6 · 16 DECEMBER 1965',
  L=('gem1', 'Astronauts: <q>Object in polar orbit… eight smaller modules in front… pilot in a red suit…</q>', 'Mission Control:'),
  R=('gem2', 'The astronauts, seconds later:', 'pull out a smuggled harmonica and bells and play <b>Jingle Bells</b>'),
  foot='The <b>first song ever played in space</b> was a Christmas prank.'),
 dict(id='xmas4-kfc', kicker='JAPAN · 1974',
  L=('kfc1', 'Foreigners in Tokyo:', '<q>No turkey anywhere. Guess it’s fried chicken for Christmas…</q>'),
  R=('kfc2', 'One ad campaign later, all of Japan:', '<q>Kentucky for Christmas!</q>', BUCKET),
  foot='Since 1974, KFC has been a Christmas tradition in Japan. <b>24 December is its busiest day of the year.</b>'),
 dict(id='xmas5-apollo8', kicker='CHRISTMAS EVE · 1968',
  L=('ap1', 'Everyone else on Christmas Eve:', 'opening presents'),
  R=('ap2', 'The 3 men of Apollo 8:', 'first humans to orbit the Moon and <b>watch Earth rise</b>', EARTH),
  foot='Their <b>“Earthrise”</b> photo, taken on 24 December 1968, became one of the most famous pictures ever.'),
 dict(id='xmas6-truce', kicker='WESTERN FRONT · 1914',
  L=('tr1', '24 December:', '<q>Enemy.</q>'),
  R=('tr2', '25 December:', '<q>Football?</q>'),
  foot='26 December: back to the trenches. <b>The 1914 Christmas Truce really happened.</b>'),
]
CSS='''@font-face{font-family:Lilita;src:url(file:///tmp/memes/LilitaOne-Regular.ttf)}
@font-face{font-family:Nunito;src:url(file:///tmp/memes/Nunito.ttf)}
@font-face{font-family:Cinzel;src:url(file:///tmp/memes/Cinzel.ttf)}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:#1E2340;font-family:Nunito;color:#1E2340;position:relative;overflow:hidden}
.top{height:118px;background:#C8323A;display:flex;align-items:center;justify-content:center;gap:22px;border-bottom:6px solid #1E2340;
 background-image:repeating-linear-gradient(135deg,rgba(255,255,255,.07) 0 18px,transparent 18px 36px)}
.top span{font-family:Lilita;font-size:50px;color:#FBF3DC;letter-spacing:.04em;text-shadow:0 4px 0 #1E2340}
.top i{font-style:normal;font-size:40px;color:#F6CF6A}
.cols{display:flex;gap:6px;height:1062px;background:#1E2340}
.col{width:537px;display:flex;flex-direction:column}
.cap{height:262px;background:#FBF3DC;padding:22px 26px;display:flex;flex-direction:column;justify-content:center;gap:12px;border-bottom:6px solid #1E2340}
.who{font-weight:900;font-size:33px;line-height:1.15}
.say{font-family:Lilita;font-size:41px;line-height:1.1;color:#C8323A}
.say i{font-family:Nunito;font-style:italic;font-weight:800;font-size:28px;color:#1E2340}
.say b{color:#1E2340}
q{quotes:"“" "”"}
.who q{font-weight:800}
.pan{position:relative;flex:1;overflow:hidden}
.stage{position:absolute;left:0;top:0;width:1080px;height:1640px;transform:scale(.72);transform-origin:0 0;left:-120px}
.stage img{position:absolute;left:0;top:-700px;width:1080px;height:1920px}
.stage .ov{position:absolute;left:0;top:-700px;width:1080px;height:1920px}
.foot{position:absolute;left:0;right:0;bottom:0;height:170px;background:#1E2340;border-top:6px solid #F6CF6A;padding:18px 34px 0;color:#FBF3DC}
.fact{font-size:31px;font-weight:700;line-height:1.22}
.fact b{color:#F6CF6A;font-weight:900}
.wm{position:absolute;right:30px;bottom:14px;font-family:Cinzel;font-weight:800;font-size:22px;color:#F6CF6A;letter-spacing:.06em;opacity:.95}
.wm2{position:absolute;left:34px;bottom:14px;font-weight:800;font-size:20px;color:#89CEEB}
'''
def col(p):
    pid, who, say = p[0], p[1], p[2]; ov = p[3] if len(p)>3 else ''
    say_html = f'<div class="say">{say}</div>' if say else ''
    return f'''<div class="col"><div class="cap"><div class="who">{who}</div>{say_html}</div>
<div class="pan"><div class="stage"><img src="file://{D}/panels/{pid}.png"><div class="ov">{ov}</div></div></div></div>'''
os.makedirs(O+'/html',exist_ok=True)
for m in MEMES:
    h=f'''<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>
<div class="top"><i>✦</i><span>{m['kicker']}</span><i>✦</i></div>
<div class="cols">{col(m['L'])}{col(m['R'])}</div>
<div class="foot"><div class="fact">{m['foot']}</div><div class="wm2">🎄 Christmas history</div><div class="wm">anime.history.reels</div></div>
</body></html>'''
    open(f"{O}/html/{m['id']}.html",'w').write(h)
json.dump([m['id'] for m in MEMES],open(O+'/ids.json','w'))
