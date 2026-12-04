import json,sys
sys.path.insert(0,'scripts/sb')
from common import C,O
def cover(id,bg,objects,chars,title,sub):
    sb=json.load(open(f'reels/{id}/storyboard.json'))
    t={'endcard':0.0}
    for j,o in enumerate(objects):
        if 'fireAt' in o: t[f'fire:{j}']=o['fireAt']
    tl=dict(id=f'{id}-cover',fps=30,duration=3,keywords=[],keywordsAlt=[],sfx=[],words=[],cast=sb['cast'],
        scenes=[dict(id='cover',narration='',start=0,end=3,words=[],t=t,background=bg,camera=dict(move='static'),objects=objects,characters=chars,
                     endCard=dict(title=title,sub=sub),labels=[])])
    json.dump(dict(timeline=tl,muted=True),open(f'reels/{id}/cover-props.json','w'))
cover('christmas-truce',dict(kind='snow',color='night'),[O('xmastree',300,1430,scale=0.8,variant='lit'),O('xmastree',800,1430,scale=0.7,variant='lit')],
      [C('tommy',380,1840,1.2,'right','tender'),C('fritz',720,1840,1.2,'left','tender')],'The night the|war stopped','Christmas Truce · 1914')
cover('koepcke',dict(kind='jungle'),[O('stream',540,1920,scale=1.0)],[C('juliane',540,1840,1.4,'right','determined',bandage=True)],'She fell|2 miles','and walked out alive · 1971')
cover('apollo13',dict(kind='space'),[O('capsule',540,1450,scale=1.2,fireAt=0)],[C('lovell',540,1840,1.3,'right','scared',sweat=True)],'Houston, we\'ve|had a problem','Apollo 13 · 1970')
cover('hachiko',dict(kind='town',color='evening'),[O('stationsign',760,1450,scale=0.7)],[C('hachi',540,1840,1.4,'right','hopeful')],'He waited|10 years','Hachiko · Shibuya Station')
cover('shackleton',dict(kind='snow',color='day'),[O('endurance',540,1500,scale=0.9),O('ice',540,1560,scale=1.0)],[C('shackleton',540,1840,1.3,'right','determined')],'Not one man|was lost','Shackleton · 1915')
cover('eratosthenes',dict(kind='sky',color='#BFE3F0',ground='#E2C890'),[O('sun',260,1100,scale=0.8),O('gnomon',760,1840,scale=1.0)],[C('erat',420,1840,1.3,'right','smug')],'He measured|the Earth','with a stick · 240 BC')
cover('mansa-musa',dict(kind='sunset',ground='#E2C890'),[O('goldpile',820,1860,scale=0.9)],[C('musa',480,1840,1.4,'right','smug')],'So rich he|crashed a market','Mansa Musa · 1324')
print('ok')
