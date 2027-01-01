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
scenes=[
 dict(id='hook',narration='Midnight. A siren screams. The screen flashes one word: LAUNCH.',
  background=dict(kind='bunker',color='alarm'),camera=dict(move='push-in',amount=1.1,focus=[540,800],shakeOnWord='LAUNCH.'),
  objects=[O('warnscreen',540,980,scale=0.95,fireOnWord='flashes',text='LAUNCH'),O('console',560,1840,scale=1.15,variant='alarm',behind=False)],
  characters=[C('petrov',300,1290,1.25,'right','neutral',[R('shocked','siren',sweat=True),R('scared','screen',sweat=True,pop=False),R('terrified','LAUNCH.',pose='arms-up',sweat=True)])],
  labels=[dict(kicker='26 SEPTEMBER 1983',title='SOVIET EARLY WARNING',onWord='Midnight.',hold=2.6,y=370)],
  sfx=[F('tension-drone',at=0,g=-20),F('klaxon','siren',g=-14),F('klaxon','LAUNCH.',g=-12),F('impact-boom','LAUNCH.',g=-10)],delivery='tense'),
 dict(id='missile',narration='America has fired a nuclear missile at the Soviet Union.',transition='whip',
  background=dict(kind='parchment'),camera=dict(move='push-in',amount=1.08,focus=[540,900]),
  map=dict(land=[
    dict(d='M 0 900 Q 200 840 420 880 Q 600 920 720 1020 Q 700 1180 560 1220 Q 380 1260 180 1230 Q 60 1210 0 1240 Z',fill='#E2CFA1',label='USA',labelAt=[300,1100]),
    dict(d='M 260 260 Q 520 180 820 220 Q 1040 260 1080 340 L 1080 640 Q 900 700 700 640 Q 480 600 360 540 Q 240 440 260 260 Z',fill='#D9B48A',label='USSR',labelAt=[700,430])],
    routes=[dict(points=[[400,1000],[300,800],[420,620],[620,480]],onWord='fired',duration=2.0)],
    markers=[dict(x=400,y=1000,label='LAUNCH',onWord='America',color='#D7372B'),dict(x=620,y=480,label='TARGET',onWord='Soviet',color='#D7372B')]),
  sfx=[F('whoosh-fast','fired',g=-10),F('riser','nuclear',g=-16)],delivery='tense'),
 dict(id='date',narration='September 1983.',transition='ink',background=dict(kind='parchment'),camera=dict(move='push-in',amount=1.06),
  stamp=dict(text='1983',sub='the Cold War',onWord='1983.',y=760),
  objects=[O('flag',260,1300,variant='us',scale=1.1,onWord='September',enter='pop'),O('flag',820,1300,variant='ussr',facing='left',scale=1.1,onWord='1983.',enter='pop')],
  sfx=[F('stamp','1983.',g=-8)],delivery='normal'),
 dict(id='jet',narration='Weeks earlier, the Soviets shot down a passenger jet.',transition='cut',background=dict(kind='parchment'),camera=dict(move='drift'),
  objects=[O('newspaper',540,1260,scale=1.05,variant='header:SEPT 1983',text='SOVIET JETS|SHOOT DOWN|KOREAN AIRLINER|269 DEAD',onWord='shot',enter='drop')],
  characters=[C('operator',880,1290,1.05,'left','neutral',[R('shocked','shot'),R('sad','jet.',pop=False)])],
  labels=[dict(kicker='1 SEPT 1983 · WEEKS EARLIER',title='FLIGHT KAL 007',onWord='Weeks',hold=3.0,y=330)],
  sfx=[F('thud','shot',g=-10),F('impact-boom','down',g=-14)],delivery='normal'),
 dict(id='edge',narration='The world is on edge.',transition='cut',background=dict(kind='space'),camera=dict(move='push-in',amount=1.1),
  objects=[O('globe',540,1300,scale=1.1,fireOnWord='world')],
  sfx=[F('heartbeat','world',g=-10)],delivery='weighty'),
 dict(id='petrov',narration='In a bunker near Moscow, the officer on duty is Stanislav Petrov.',transition='ink',
  background=dict(kind='bunker'),camera=dict(move='push-in',amount=1.1,focus=[440,1000]),
  objects=[O('warnscreen',540,980,scale=0.95),O('console',600,1840,scale=1.1,behind=False)],
  characters=[C('petrov',380,1290,1.35,'right','neutral',[R('skeptical','officer',pop=False),R('determined','Stanislav')]),C('operator',860,1290,1.0,'left','neutral',[R('scared','duty',pop=False)])],
  labels=[dict(kicker='LT. COLONEL',title='STANISLAV PETROV',onWord='Stanislav',hold=2.2,y=370)],
  sfx=[F('tape-rip','Stanislav',g=-14),F('blip','bunker',g=-18)],delivery='normal'),
 dict(id='more',narration='Then a second missile. A third. Five.',transition='cut',
  background=dict(kind='bunker',color='alarm'),camera=dict(move='push-in',amount=1.14,focus=[540,800],shakeOnWord='Five.'),
  objects=[O('warnscreen',540,880,scale=0.95,fireAt=0,text='LAUNCH|×2'),O('warnscreen',540,880,scale=0.95,fireOnWord='third.',text='LAUNCH|×3',onWord='third.',enter='none'),
           O('warnscreen',540,880,scale=0.95,fireOnWord='Five.',text='LAUNCH|×5',onWord='Five.',enter='none')],
  characters=[C('petrov',300,1290,1.2,'right','scared',[R('terrified','third.',sweat=True),R('terrified','Five.',pose='arms-up',sweat=True)],sweat=True),
              C('operator',820,1290,1.05,'left','scared',[R('terrified','Five.',sweat=True)])],
  sfx=[F('klaxon','second',g=-14),F('klaxon','third.',g=-13),F('klaxon','Five.',g=-11),F('impact-boom','Five.',g=-10)],delivery='action'),
 dict(id='orders',narration='His orders: report it.',transition='cut',background=dict(kind='bunker',color='alarm'),camera=dict(move='push-in',amount=1.08),
  objects=[O('newspaper',720,1100,scale=0.95,variant='order',text='REPORT ANY|LAUNCH TO|HIGH COMMAND|AT ONCE.',onWord='orders:',enter='pop'),
           O('phone',800,1290,scale=1.0,fireOnWord='report',behind=False)],
  characters=[C('petrov',280,1290,1.2,'right','scared',[R('pain','report',sweat=True)],sweat=True)],
  sfx=[F('scribble','orders:',g=-16),F('phone-ring','report',g=-12)],delivery='weighty'),
 dict(id='fireback',narration='Moscow would fire back. Millions would die.',transition='cut',background=dict(kind='night'),camera=dict(move='pull-out',amount=1.12),
  objects=[O('mushroom',250,1250,scale=0.7,onWord='Millions',enter='rise'),O('mushroom',560,1250,scale=0.9,onWord='would#2',enter='rise'),O('mushroom',850,1250,scale=0.7,onWord='die.',enter='rise')],
  map=None,
  sfx=[F('missile-launch','fire',g=-12),F('impact-boom','Millions',g=-12),F('impact-boom','die.',g=-10)],delivery='weighty'),
 dict(id='wrong',narration='But something feels wrong.',transition='cut',background=dict(kind='bunker',color='alarm'),camera=dict(move='push-in',amount=1.15,focus=[540,1000]),
  characters=[C('petrov',540,1300,1.6,'right','terrified',[R('scared','something',pop=False),R('skeptical','wrong.')],sweat=True)],
  sfx=[F('heartbeat','But',g=-10)],delivery='weighty'),
 dict(id='why',narration='Why would America start a war with only five missiles?',transition='cut',background=dict(kind='parchment'),camera=dict(move='push-in',amount=1.06),
  map=dict(land=[
    dict(d='M 0 900 Q 200 840 420 880 Q 600 920 720 1020 Q 700 1180 560 1220 Q 380 1260 180 1230 Q 60 1210 0 1240 Z',fill='#E2CFA1',label='USA',labelAt=[300,1100]),
    dict(d='M 260 260 Q 520 180 820 220 Q 1040 260 1080 340 L 1080 640 Q 900 700 700 640 Q 480 600 360 540 Q 240 440 260 260 Z',fill='#D9B48A',label='USSR',labelAt=[700,430])],
    routes=[dict(points=[[300+i*40,1000],[250+i*60,820],[400+i*70,600]],onWord=w,duration=0.8) for i,w in enumerate(['start','war','with','only','five'])]),
  characters=[C('petrov',900,1290,1.0,'left','skeptical',[R('skeptical','five',pose='shrug')])],
  labels=[dict(kicker='A REAL FIRST STRIKE',title='= HUNDREDS',onWord='only',hold=2.0,y=300)],
  sfx=[F('blip','five',g=-12)],delivery='normal'),
 dict(id='radar',narration='And ground radar sees nothing.',transition='cut',background=dict(kind='bunker'),camera=dict(move='push-in',amount=1.08),
  objects=[O('radar',540,1080,scale=1.4)],
  characters=[C('operator',860,1300,1.0,'left','scared',[R('hopeful','nothing.')]),C('petrov',220,1300,1.0,'right','skeptical',[R('hopeful','nothing.')])],
  labels=[dict(kicker='GROUND RADAR',title='NOTHING',onWord='nothing.',hold=1.6,y=330)],
  sfx=[F('sonar-ping','radar',g=-14),F('sonar-ping','nothing.',g=-16)],delivery='normal'),
 dict(id='call',narration='He picks up the phone... and says: false alarm.',transition='cut',background=dict(kind='bunker',color='alarm'),camera=dict(move='push-in',amount=1.12,focus=[480,1000]),
  objects=[O('phone',800,1290,scale=1.0,variant='lifted',behind=False)],
  characters=[C('petrov',420,1300,1.45,'right','scared',[R('determined','and',sweat=False),R('determined','false',pose='point')],sweat=True,talking=False)],
  punch=dict(text='FALSE ALARM',onWord='false',y=520),
  sfx=[F('thud','picks',g=-16),F('stamp','false',g=-10)],delivery='weighty'),
 dict(id='wait',narration='Then he waits. Twenty-three minutes. Nothing hits.',transition='cut',background=dict(kind='bunker'),camera=dict(move='push-in',amount=1.1),
  objects=[O('warnscreen',540,880,scale=0.95,variant='off')],
  characters=[C('petrov',320,1290,1.25,'right','scared',[R('exhausted','Twenty-three',sweat=True,pop=False),R('relieved','Nothing',sweat=False,tears=True)],sweat=True),
              C('operator',820,1290,1.05,'left','terrified',[R('scared','minutes.',pop=False),R('happy','hits.')])],
  stamp=dict(text='23',sub='minutes',onWord='Twenty-three',y=560),
  sfx=[F('heartbeat','waits.',g=-9),F('heartbeat','minutes.',g=-11),F('ding','hits.',g=-14)],delivery='weighty'),
 dict(id='clouds',narration='The satellite had mistaken sunlight on clouds for rockets.',transition='whip',background=dict(kind='space'),camera=dict(move='pan-right',amount=1.06),
  objects=[O('satellite',540,700,scale=1.2,fireOnWord='sunlight'),O('sunclouds',540,1560,scale=1.0,fireOnWord='sunlight')],
  labels=[dict(kicker='SUNLIGHT ON CLOUDS',title='READ AS ROCKETS',onWord='clouds',hold=2.0,y=900)],
  sfx=[F('riser-short','sunlight',g=-14),F('blip','rockets.',g=-12)],delivery='light'),
 dict(id='reprimand',narration='Petrov got no medal. Only a reprimand.',transition='ink',background=dict(kind='bunker'),camera=dict(move='push-in',amount=1.08),
  characters=[C('general',760,1290,1.3,'left','neutral',[R('angry','Only',pose='point',anger=True)]),C('petrov',320,1290,1.15,'right','exhausted',[R('sad','no',pop=False),R('grief','reprimand.')])],
  stamp=dict(text='REPRIMAND',sub='no medal',onWord='reprimand.',y=560),
  sfx=[F('stamp','reprimand.',g=-8)],delivery='light'),
 dict(id='machine',narration='The machine said launch.',transition='cut',background=dict(kind='bunker',color='alarm'),camera=dict(move='push-in',amount=1.08,focus=[540,800]),
  objects=[O('warnscreen',540,900,scale=0.95,fireAt=0,text='LAUNCH')],
  characters=[C('petrov',540,1300,1.25,'right','scared',[R('determined','said',pop=False)],sweat=True)],
  sfx=[F('klaxon','machine',g=-16)],delivery='weighty'),
 dict(id='end',narration='One man said... no.',transition='cut',background=dict(kind='bunker'),camera=dict(move='push-in',amount=1.12,focus=[540,1000]),
  objects=[O('warnscreen',540,900,scale=0.8,fireAt=0,text='LAUNCH'),O('warnscreen',540,900,scale=0.8,variant='off',onWord='no.',enter='none')],
  characters=[C('petrov',540,1300,1.25,'right','determined',[R('tender','no.',pop=False)])],
  punch=dict(text='NO.',onWord='no.',y=300),
  sfx=[F('impact-boom','no.',g=-10)],delivery='weighty'),
]
for s in scenes:
    if s.get('map') is None: s.pop('map',None)
sb=dict(id='petrov',title='The man who said no to nuclear war (Stanislav Petrov, 1983)',autoSfx=False,scoreLufs=-14,
 keywords=['LAUNCH.','nuclear','1983.','jet.','edge.','Five.','report','die.','wrong.','nothing.','false','alarm.','Nothing','sunlight','reprimand.','no.'],
 keywordsAlt=['Stanislav','Petrov.','five','Twenty-three','clouds','medal.','machine','One','man'],
 score=[dict(track='epic-tension',**{'from':'hook','to':'missile'},gainDb=-24,fadeIn=0.2,fadeOut=0.5),
        dict(track='spy-pulse',**{'from':'date','to':'petrov'},gainDb=-22,fadeIn=0.5,fadeOut=0.5),
        dict(track='battle',**{'from':'more','to':'fireback'},gainDb=-21,fadeIn=0.2,fadeOut=0.8),
        dict(track='somber',**{'from':'wrong','to':'call'},gainDb=-21,fadeIn=0.8,fadeOut=0.8),
        dict(track='requiem',**{'from':'wait','to':'end'},gainDb=-19,fadeIn=1.0,fadeOut=1.5)],
 cast=dict(
  petrov=dict(name='Stanislav Petrov',role='LT. COLONEL · SOVIET AIR DEFENCE',skin='#EAC7A4',outfit='#5E6B52',outfitDark='#454F3C',trim='#C9A23A',eyeColor='#4A5A6A',headgear='none',hair='short',hairColor='#4A3424',height=1.08),
  operator=dict(name='Operator',skin='#F0CFAE',outfit='#6A7760',outfitDark='#4F5A46',trim='#B8382E',eyeColor='#2B2B33',headgear='none',hair='short',hairColor='#9A7448',height=0.95),
  general=dict(name='General',skin='#E2B898',outfit='#4F5A46',outfitDark='#3A4234',trim='#D7372B',eyeColor='#2B2B33',headgear='peaked-cap',headgearColor='#4F5A46',hair='short',hairColor='#B8B2A8',beard='none',height=1.1,girth=1.2)),
 scenes=scenes)
json.dump(sb,open('reels/petrov/storyboard.json','w'),indent=1,ensure_ascii=False)
