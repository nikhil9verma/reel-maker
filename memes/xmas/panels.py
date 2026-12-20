import json, sys
# Each panel = one 1-second scene in a 1080x1920 frame. Rendered at frame (i*30+20).
TRUCE = json.load(open('../../reels/christmas-truce/storyboard.json'))['cast']
cast = dict(TRUCE)
cast.update({
 'bapu': dict(name='Bapu', skin='#9A6A45', outfit='#F2EEE2', outfitDark='#D8D0BC', trim='#C9A227', eyeColor='#2B2B33', headgear='none', hair='short', hairColor='#1E1A18', beard='mustache', height=1.0),
 'brown': dict(name='Brown', skin='#F0CFAE', outfit='#2E3550', outfitDark='#1E2340', trim='#C8323A', eyeColor='#4A5A6A', headgear='top-hat', headgearColor='#1E2340', hair='short', hairColor='#B07A3A', beard='mustache', height=1.05),
 'puritan': dict(name='Puritan judge', skin='#EAC7A4', outfit='#2B2B33', outfitDark='#1A1A20', trim='#F4EFE4', eyeColor='#2B2B33', headgear='wide-hat', headgearColor='#1A1A20', hair='long', hairColor='#8A8A8A', height=1.1, girth=1.1),
 'colonist': dict(name='Colonist', skin='#F0CFAE', outfit='#B8432F', outfitDark='#7A2A1E', trim='#F2D27A', eyeColor='#2B2B33', headgear='none', hair='curly', hairColor='#6A4A2E', height=0.95),
 'stafford': dict(name='Stafford', skin='#F0CFAE', outfit='#E8E8EE', outfitDark='#B8BAC6', trim='#2E6FB5', eyeColor='#4A5A6A', headgear='none', hair='short', hairColor='#6A4A2E', height=1.0),
 'schirra': dict(name='Schirra', skin='#EAC7A4', outfit='#E8E8EE', outfitDark='#B8BAC6', trim='#C8323A', eyeColor='#2B2B33', headgear='none', hair='short', hairColor='#3A2A20', height=1.0),
 'flight': dict(name='Flight controller', skin='#E2B898', outfit='#F4F1E8', outfitDark='#C8C2B2', trim='#1E2340', eyeColor='#2B2B33', headgear='none', hair='short', hairColor='#2A2020', height=1.0, glasses=True),
 'kid': dict(name='Kid', skin='#F0CFAE', outfit='#C8323A', outfitDark='#8A1E24', trim='#F4EFE4', eyeColor='#2B2B33', headgear='none', hair='short', hairColor='#6A4A2E', height=0.75),
 'tourist': dict(name='Foreigner', skin='#F2D2B2', outfit='#4A6A8A', outfitDark='#2E4A66', trim='#F2D27A', eyeColor='#5B7DAF', headgear='none', hair='short', hairColor='#C9A26A', height=1.05),
 'jdad': dict(name='Dad', skin='#EED2B0', outfit='#3A4A6A', outfitDark='#26324A', trim='#C8323A', eyeColor='#2B2B33', headgear='none', hair='short', hairColor='#1E1A18', height=1.0),
 'jmom': dict(name='Mom', skin='#F2D6B8', outfit='#C85A7A', outfitDark='#8A3A54', trim='#F4EFE4', eyeColor='#2B2B33', headgear='none', hair='bun', hairColor='#1E1A18', height=0.95),
 'jkid': dict(name='Kid', skin='#F2D6B8', outfit='#2E8A5A', outfitDark='#1E5A3A', trim='#F4EFE4', eyeColor='#2B2B33', headgear='none', hair='short', hairColor='#1E1A18', height=0.7),
})
def C(who,x,y,scale=1.2,facing='right',expr='neutral',**k):
    d=dict(who=who,x=x,y=y,scale=scale,facing=facing,expression=expr); d.update(k); return d
P = {
 # Bapu cake
 'cake1': dict(background={'kind':'interior'}, objects=[], characters=[C('brown',380,1600,1.35,'right','smug',pose='point'), C('bapu',720,1600,1.35,'left','skeptical')]),
 'cake2': dict(background={'kind':'interior'}, objects=[], characters=[C('bapu',420,1600,1.45,'right','smug',pose='arms-crossed')]),
 # Massachusetts
 'mass1': dict(background={'kind':'snow','color':'day'}, objects=[{'kind':'xmastree','x':760,'y':1560,'scale':0.9,'variant':'lit'},{'kind':'gift','x':620,'y':1600,'scale':0.8}], characters=[C('colonist',380,1640,1.35,'right','happy',pose='arms-up')]),
 'mass2': dict(background={'kind':'town','color':'day'}, objects=[], characters=[C('puritan',420,1640,1.45,'right','angry',pose='point',anger=True)]),
 # Gemini 6
 'gem1': dict(background={'kind':'office'}, objects=[{'kind':'console','x':540,'y':1640,'scale':1.2}], characters=[C('flight',540,1560,1.3,'right','shocked',sweat=True)]),
 'gem2': dict(background={'kind':'space'}, objects=[{'kind':'notes','x':540,'y':1100,'scale':1.2}], characters=[C('schirra',370,1600,1.3,'right','sly'), C('stafford',730,1600,1.3,'left','smug')]),
 # Apollo 8
 'ap1': dict(background={'kind':'interior'}, objects=[{'kind':'xmastree','x':780,'y':1560,'scale':0.9,'variant':'lit'},{'kind':'gift','x':560,'y':1610,'scale':0.8}], characters=[C('kid',330,1640,1.4,'right','happy',pose='arms-up')]),
 'ap2': dict(background={'kind':'lunar'}, objects=[], characters=[C('stafford',540,1700,1.3,'left','tender',pose='idle')]),
 # Truce
 'tr1': dict(background={'kind':'snow','color':'night'}, objects=[{'kind':'wire','x':540,'y':1460,'scale':1.0}], characters=[C('tommy',300,1660,1.25,'right','angry'), C('fritz',780,1660,1.25,'left','angry')]),
 'tr2': dict(background={'kind':'snow','color':'dawn'}, objects=[{'kind':'football','x':540,'y':1640,'scale':1.0}], characters=[C('tommy2',300,1660,1.25,'right','happy',pose='arms-up'), C('fritz2',780,1660,1.25,'left','happy',pose='wave')]),
 'tr3': dict(background={'kind':'snow','color':'night'}, objects=[{'kind':'trench','x':540,'y':1700,'scale':1.6}], characters=[C('tommy2',300,1660,1.25,'right','sad'), C('fritz2',780,1660,1.25,'left','sad')]),
 # KFC Japan
 'kfc1': dict(background={'kind':'town','color':'evening'}, objects=[], characters=[C('tourist',540,1640,1.4,'right','sad',pose='shrug')]),
 'kfc2': dict(background={'kind':'interior'}, objects=[{'kind':'xmastree','x':880,'y':1560,'scale':0.75,'variant':'lit'}], characters=[C('jdad',260,1640,1.25,'right','happy'), C('jmom',520,1640,1.2,'right','happy'), C('jkid',740,1640,1.25,'left','happy',pose='arms-up')]),
}
names = list(P)
scenes=[]
for i,n in enumerate(names):
    s=dict(id=n, narration='', start=i, end=i+1, words=[], t={}, camera={'move':'static'}, labels=[])
    s.update(P[n]); scenes.append(s)
tl=dict(id='xmas-memes', fps=30, duration=len(names), keywords=[], keywordsAlt=[], sfx=[], words=[], cast=cast, scenes=scenes, watermark=False)
json.dump({'timeline':tl,'muted':True}, open('props.json','w'))
json.dump(names, open('names.json','w'))
print(len(names))
