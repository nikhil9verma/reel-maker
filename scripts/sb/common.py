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
