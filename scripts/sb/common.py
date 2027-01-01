"""Helpers for writing storyboards in Python (storyboard-src.py in each reel folder)."""
import json
def C(who,x,y,scale=1.2,facing='right',expression='neutral',react=None,**k):
    d=dict(who=who,x=x,y=y,scale=scale,facing=facing,expression=expression,**k)
    if react: d['react']=react
    return d
def R(e,w=None,at=None,**k):
    d=dict(expression=e,**k)
    if w: d['onWord']=w
    if at is not None: d['at']=at
    return d
def O(kind,x,y,**k): return dict(kind=kind,x=x,y=y,**k)
def F(sfx,w=None,at=None,g=-12):
    d=dict(sfx=sfx,gainDb=g)
    if w: d['onWord']=w
    if at is not None: d['at']=at
    return d
def L(kicker,title,w,hold=2.4,y=370): return dict(kicker=kicker,title=title,onWord=w,hold=hold,y=y)
def cue(track,a,b,g=-21,fi=0.5,fo=0.8): return {'track':track,'from':a,'to':b,'gainDb':g,'fadeIn':fi,'fadeOut':fo}
def check(sb):
    words=open(f"reels/{sb['id']}/gem/script-plain.txt").read().split()
    nar=' '.join(s['narration'] for s in sb['scenes']).split()
    assert words==nar, [ (i,a,b) for i,(a,b) in enumerate(zip(words,nar)) if a!=b][:3] or (len(words),len(nar))
    for s in sb['scenes']:
        toks=s['narration'].split()
        def chk(w):
            if not w: return
            base,_,n=w.partition('#')
            assert toks.count(base)>=int(n or 1), (s['id'],w)
        for o in s.get('objects',[]): chk(o.get('onWord')); chk(o.get('fireOnWord'))
        for c in s.get('characters',[]):
            chk(c.get('onWord'))
            r=c.get('react') or []
            for x in (r if isinstance(r,list) else [r]): chk(x.get('onWord'))
        for l in s.get('labels',[]): chk(l.get('onWord'))
        for f in s.get('sfx',[]): chk(f.get('onWord'))
        for k in ('stamp','punch','endCard'):
            if s.get(k): chk(s[k].get('onWord'))
        chk((s.get('camera') or {}).get('shakeOnWord')); chk(s.get('whiteoutOnWord')); chk(s.get('impactOnWord'))
def save(sb):
    check(sb)
    json.dump(sb,open(f"reels/{sb['id']}/storyboard.json",'w'),indent=1,ensure_ascii=False)
    print('saved',sb['id'],len(sb['scenes']),'scenes')
    # sync QA: every date / number / month on screen must be in the narration of that moment
    import subprocess, os
    if os.environ.get('QA') != '0':
        r = subprocess.run(['node','scripts/qa_sync.mjs',sb['id']])
        if r.returncode: raise SystemExit('qa_sync failed: fix the FAIL lines above (or add "qa": "reason" to a deliberate element); QA=0 skips')

# ---- on-screen facts must match the narration (added 2026-12-05) ----
import re as _re
_U={'zero':0,'one':1,'two':2,'three':3,'four':4,'five':5,'six':6,'seven':7,'eight':8,'nine':9,'ten':10,'eleven':11,'twelve':12,
    'thirteen':13,'fourteen':14,'fifteen':15,'sixteen':16,'seventeen':17,'eighteen':18,'nineteen':19,'twenty':20,'thirty':30,
    'forty':40,'fifty':50,'sixty':60,'seventy':70,'eighty':80,'ninety':90,'a':1}
_ORD={'first':1,'second':2,'third':3,'tenth':10}
def _nums(text):
    """All numbers said in a narration: digits (1911, 13th, 2nd) and number words (fifty-five, nine hundred and eighty-six)."""
    out=set(int(x.replace(',','')) for x in _re.findall(r'\d[\d,]*',text))
    for chunk in _re.split(r"[.,;:!?]",text.lower().replace('-',' ')):
        out|=_wordnums(_re.findall(r"[a-z]+",chunk))
    return out
def _wordnums(toks):
    out=set()
    cur=None;tot=0
    def flush():
        nonlocal cur,tot
        if cur is not None: out.add(tot+cur)
        cur=None;tot=0
    for i,w in enumerate(toks):
        if w in _ORD: flush(); out.add(_ORD[w]); continue
        if w=='a' and not (i+1<len(toks) and toks[i+1] in ('hundred','thousand')): flush(); continue
        if w in _U: cur=(cur or 0)+_U[w]
        elif w=='hundred' and cur is not None: cur*=100
        elif w=='thousand' and cur is not None: tot+=cur*1000; cur=0
        elif w=='and' and cur is not None: continue
        else: flush()
    flush()
    return out
_MONTHS='JANUARY FEBRUARY MARCH APRIL MAY JUNE JULY AUGUST SEPTEMBER OCTOBER NOVEMBER DECEMBER'.split()
def screen_texts(s):
    t=[]
    for l in s.get('labels',[]): t+= [l.get('kicker',''),l.get('title','')]
    for k in ('stamp','punch','endCard'):
        if s.get(k): t+=[s[k].get('text',''),s[k].get('sub',''),s[k].get('title','')]
    for o in s.get('objects',[]):
        if o.get('text'): t.append(o['text'])
    return [x for x in t if x]
def factcheck(sb):
    """Every number and month shown on screen in a scene must be spoken in that scene (or the scene before).
    Put deliberate extras in scene['screenOk'] (list of strings)."""
    bad=[]
    prev=''
    for s in sb['scenes']:
        said=_nums(prev+' '+s['narration']); txt=(prev+' '+s['narration']).upper()
        ok=' '.join(s.get('screenOk',[])).upper()
        for x in screen_texts(s):
            for n in _re.findall(r'\d[\d,]*',x):
                v=int(n.replace(',',''))
                if v not in said and n not in ok: bad.append((s['id'],x,n))
            for m in _MONTHS:
                if m in x.upper() and m not in txt and m not in ok: bad.append((s['id'],x,m))
        prev=s['narration']
    return bad
_save0=save
def save(sb):
    bad=factcheck(sb)
    assert not bad, f'on-screen text not in narration: {bad}'
    _save0(sb)
