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
cover('violet',dict(kind='sea'),[O('liner',540,1500,scale=0.9,variant='titanic'),O('iceberg',150,1560,scale=0.7)],[C('violet',540,1840,1.4,'right','determined')],'She survived|3 ship disasters','Violet Jessop · Titanic · Britannic')
cover('wojtek',dict(kind='sky',color='#B8C8D0',ground='#8A8F6A'),[O('crates',820,1860,scale=0.8)],[C('bearCrate',480,1840,1.4,'right','smug')],'The bear who|went to war','Private Wojtek · 1944')
cover('manjhi',dict(kind='sunset',ground='#D9A060'),[O('ridge',540,1800,scale=0.85,variant='road')],[C('manjhiHammer',360,1840,1.3,'right','determined')],'He cut through|a mountain','alone · for 22 years')
cover('dancing-plague',dict(kind='sky',color='#BFDCEB',ground='#B8A68A'),[O('medievalhouses',540,1700,scale=1.0)],[C('frau',540,1840,1.4,'right','terrified',pose='arms-up')],'They could not|stop dancing','Strasbourg · 1518')
cover('emu-war',dict(kind='sky',color='#BFDCEB',ground='#C9733E'),[O('lewisgun',820,1800,scale=0.8,variant='jammed')],[C('emu2',420,1840,1.4,'right','smug')],'The army lost|to emus','The Great Emu War · 1932')
cover('gage',dict(kind='parchment'),[O('skull',540,1760,scale=1.3),O('rod',540,1600,scale=0.9)],[],'An iron rod|through his skull','Phineas Gage · 1848')
cover('duleep-singh',dict(kind='interior',color='#E8C890',ground='#8A3A2A'),[O('throne',540,1860,scale=1.1),O('diamond',820,1560,scale=0.8)],[C('duleepBoy',540,1790,1.1,'right','sad')],'The boy king|who lost Punjab','Duleep Singh · the last Maharaja')
cover('saragarhi',dict(kind='sky',color='#C9DCE6',ground='#B89A6A'),[O('fortpost',760,1860,scale=0.8)],[C('ishar',380,1840,1.4,'right','determined')],'21 soldiers.|Not one surrendered','Saragarhi · 1897')
cover('komagata-maru',dict(kind='sea',addDressing=['skyline']),[O('liner',540,1560,scale=0.85,variant='carpathia',text='KOMAGATA MARU')],[C('gurdit',380,1840,1.3,'right','sad')],'The ship Canada|turned away','Komagata Maru · 1914')
cover('udham-singh',dict(kind='interior',color='#C9B89A',ground='#5A3A2A'),[O('gunbook',800,1820,scale=1.2)],[C('udham',420,1840,1.4,'right','determined')],'He waited|21 years','Udham Singh · Jallianwala Bagh')
cover('bhagat-singh',dict(kind='interior',color='#E8DCC0',ground='#6A3E24'),[O('leaflets',540,1300,scale=1.1)],[C('bhagat',540,1840,1.4,'right','determined')],'Inquilab|Zindabad','Bhagat Singh · hanged at 23')
cover('radcliffe-line',dict(kind='parchment'),[O('punjabmap',540,1880,scale=0.95,variant='drawn',text='PAKISTAN|INDIA')],[],'One line.|Five weeks.','The Radcliffe Line · Punjab 1947')
print('ok')
cover('ambedkar',dict(kind='sunset',ground='#9A7A4A'),[O('watertap',820,1840,scale=1.0)],[C('amb',420,1840,1.4,'right','determined')],'Not allowed|to touch water','Ambedkar · architect of the Constitution')
cover('somnath',dict(kind='sunset',ground='#8A7A4A'),[O('plaster',800,1560,scale=1.1),O('trench',540,1900,scale=1.2)],[C('major',400,1840,1.4,'right','determined')],'His hand was|in plaster','He went to war anyway · Badgam 1947')
cover('chandigarh',dict(kind='sunset',ground='#9A7A4A'),[O('capitol',540,1560,scale=0.9,fireAt=0,text='PUNJAB|HARYANA')],[C('punjabi',220,1840,1.2,'right','skeptical'),C('haryanvi',860,1840,1.2,'left','skeptical')],'One capital,|two states','Chandigarh · since 1966')
cover('galwan',dict(kind='snow',color='night'),[O('mountains',540,1500,scale=1.0),O('clubs',740,1880,scale=1.1)],[C('colonel',360,1840,1.35,'right','determined')],'No bullets.|20 dead.','Galwan Valley · 15 June 2020')
cover('vithabai',dict(kind='night',ground='#5A4A3A'),[O('tamasha',540,1900,scale=1.0,variant='open')],[C('vitha',540,1800,1.4,'right','determined')],'She gave birth|backstage','Then finished the show · Vithabai')
cover('mohit',dict(kind='night',dressing=['trees','grass','fog']),[O('moon',820,700,scale=0.35)],[C('ifti',340,1840,1.35,'right','sly'),C('maj',760,1840,1.2,'left','determined')],'He became|one of them','Major Mohit Sharma · Ashoka Chakra')
cover('ghazi',dict(kind='sea',color='night'),[O('carrier',540,1700,scale=0.95,variant='ghost'),O('destroyer',380,1880,scale=0.7,variant='india')],[C('krishnan',860,1840,1.2,'left','determined')],'The carrier|that wasn\'t there','PNS Ghazi · 1971')
cover('manekshaw',dict(kind='jungle'),[O('mc',800,1560,scale=0.9)],[C('sam',400,1840,1.4,'right','happy',bandage=True)],'Shot 9 times.|He made a joke.','Sam Manekshaw · 1942')
cover('ic814',dict(kind='night',dressing=['none']),[O('airliner',540,1600,scale=0.95),O('moon',820,700,scale=0.35)],[C('pass1',300,1840,1.2,'right','terrified'),C('hij',800,1840,1.2,'left','angry')],'7 days.|176 hostages.','IC 814 · December 1999')
cover('bharati',dict(kind='sky',color='#F2D9A8',ground='#C9A86A',dressing=['birds']),[O('gopuram',170,1700,scale=0.7),O('elephant',760,1840,scale=1.0)],[C('bharati',330,1840,1.35,'right','tender')],'He fed it|every day','Subramania Bharati · born 11 Dec 1882')
cover('panna',dict(kind='interior',color='dim',dressing=['none']),[O('cradle',720,1820,scale=1.0)],[C('panna',300,1840,1.4,'right','grief',tears=True,pose='point')],'She pointed at|her own son','Panna Dhai · Mewar')
cover('durbar',dict(kind='sky',color='#CFE2EA',ground='#C9A86A',dressing=['birds']),[O('durbar',540,1700,scale=1.0),O('imperialcrown',900,1420,scale=0.7)],[C('king',540,1610,1.1,'right','happy')],'The secret that|moved the capital','Delhi Durbar · 12 Dec 1911')
cover('firsttrain',dict(kind='sky',color='#CFE2EA',ground='#C9A86A',dressing=['birds']),[O('steamtrain',560,1760,scale=1.0,text='SAHIB')],[C('kid',200,1840,1.0,'right','shocked',pose='arms-up')],'A machine that|breathed fire','India\'s first train · 1853')
cover('parliament-attack',dict(kind='sky',color='#CFE2EA',ground='#B9B2A0',dressing=['birds']),[O('parliament',540,1640,scale=1.0),O('ironGate',820,1840,scale=0.7)],[C('kamlesh',330,1840,1.35,'right','determined',pose='arms-up')],'They shot her 11 times.|She raised the alarm first','Parliament attack · 13 Dec 2001')
cover('saddam',dict(kind='night',color='#1E2236',ground='#6A5A42',dressing=['none']),[O('spiderhole',540,1860,scale=1.4,fireAt=0)],[C('us1',190,1840,1.1,'right','shocked'),C('us2',890,1840,1.1,'left','shocked')],'"I am the|president of Iraq"','Saddam\'s capture · 13 Dec 2003')
