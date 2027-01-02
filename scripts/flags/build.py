"""Rebuild KvizToGo flag assets from pinned external source snapshots.
Run: python scripts/flags/build.py --svg /path/country-flags/svg --countries /path/ne_50m_admin_0_countries.geojson --places /path/ne_50m_populated_places.geojson
Use Node.js with ICU locale data for Croatian country names. See zastave-assets/izvori.txt.
"""
import argparse
import json,math,pathlib,re,collections,subprocess,hashlib,xml.etree.ElementTree as ET
parser=argparse.ArgumentParser()
parser.add_argument('--svg',type=pathlib.Path,required=True)
parser.add_argument('--countries',type=pathlib.Path,required=True)
parser.add_argument('--places',type=pathlib.Path,required=True)
args=parser.parse_args()
root=pathlib.Path(__file__).resolve().parents[2]/'zastave-assets'
(root/'zastave').mkdir(parents=True,exist_ok=True)
codes='AD AE AF AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FR GA GB GD GE GH GM GN GQ GR GT GW GY HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KP KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR NZ OM PA PE PG PH PK PL PS PT PW PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TV TZ UA UG US UY UZ VA VC VE VN VU WS YE ZA ZM ZW'.split()
names=json.loads(subprocess.check_output(['node','-e',"const c=JSON.parse(process.argv[1]),hr=new Intl.DisplayNames(['hr'],{type:'region'}),en=new Intl.DisplayNames(['en'],{type:'region'});console.log(JSON.stringify(Object.fromEntries(c.map(x=>[x,[hr.of(x),en.of(x)]]))))",json.dumps(codes)],text=True))
countries=json.loads(args.countries.read_text())['features']
places=json.loads(args.places.read_text())['features']
caps=collections.defaultdict(list)
for f in places:
 p=f['properties']
 if p['ADM0CAP']==1 or p['FEATURECLA']=='Admin-0 capital alt':caps[p['ISO_A2']].append([p['NAME'],f['geometry']['coordinates']])
pick={'BJ':'Porto-Novo','BO':'Sucre','CI':'Yamoussoukro','CL':'Santiago','IL':'Jerusalem','JP':'Tokyo','LK':'Sri Jayawardenepura Kotte','MA':'Rabat','MY':'Kuala Lumpur','NG':'Abuja','NL':'Amsterdam','PH':'Manila','SZ':'Mbabane','TZ':'Dodoma','ZA':'Pretoria'}
# Corrections to the Natural Earth 5.1.2 populated places release (never assume its capital designation is contemporary).
special={
'AD':['Andorra la Vella',[1.526594,42.510753]],
'BI':['Gitega',[29.9246,-3.4264]],
'GQ':['Ciudad de la Paz',[10.82361,1.5925]],
'KZ':['Astana',[71.427774,51.181125]],
'NR':['Yaren',[166.9209,-0.5477]],
'PS':['East Jerusalem',[35.235,31.783]],
'PW':['Ngerulmud',[134.62429,7.50067]],
'SS':['Juba',[31.580026,4.829975]],
'KI':['South Tarawa',[173.017571,1.338188]],
}
capital_hr={'AM':'Erevan','AT':'Beč','AZ':'Baku','BE':'Bruxelles','BG':'Sofija','BH':'Manama','CN':'Peking','CU':'Havana','CY':'Nikozija','CZ':'Prag','DK':'Kopenhagen','DZ':'Alžir','EG':'Kairo','ET':'Adis Abeba','FR':'Pariz','GR':'Atena','HU':'Budimpešta','IL':'Jeruzalem','IQ':'Bagdad','IR':'Teheran','IT':'Rim','JP':'Tokio','KG':'Biškek','KP':'Pjongjang','KR':'Seul','KW':'Kuvajt','LA':'Vientiane','LB':'Bejrut','LR':'Monrovija','LU':'Luksemburg','MD':'Kišinjev','MM':'Naypyidaw','MN':'Ulan Bator','MX':'Ciudad de México','NL':'Amsterdam','NO':'Oslo','OM':'Muskat','PA':'Panama','PK':'Islamabad','PL':'Varšava','PS':'Istočni Jeruzalem','PT':'Lisabon','RO':'Bukurešt','RS':'Beograd','RU':'Moskva','SA':'Rijad','SD':'Kartum','SE':'Stockholm','SG':'Singapur','SO':'Mogadišu','SY':'Damask','TD':'N’Djamena','TJ':'Dušanbe','TM':'Ašgabat','TT':'Port of Spain','UA':'Kijev','US':'Washington, D. C.','UZ':'Taškent','VA':'Vatikan','VN':'Hanoj','YE':'Sana','HR':'Zagreb','CO':'Bogotá','KI':'Južna Tarawa','MC':'Monako'}
name_hr={'CD':'Demokratska Republika Kongo','CG':'Republika Kongo','PS':'Palestina','MM':'Mjanmar','TL':'Istočni Timor','FM':'Savezne Države Mikronezije','ST':'Sveti Toma i Princip','SZ':'Esvatini'}
name_en={'CD':'Democratic Republic of the Congo','CG':'Republic of the Congo','PS':'Palestine','MM':'Myanmar','FM':'Federated States of Micronesia','TL':'Timor-Leste','US':'United States of America'}
aliases={
'AE':['UAE','Emirati','Ujedinjeni Emirati'],'BA':['BiH','Bosna i Hercegovina','Bosna and Herzegovina'],'BN':['Brunei Darussalam','Brunej Darussalam'],'BS':['Bahama','Bahamas','Commonwealth of the Bahamas'],'BY':['Belarus','Bjelorusija','Belorusija'],'CD':['DR Kongo','DR Congo','DRC','Kongo Kinshasa','Demokratska Republika Kongo','Democratic Republic of Congo','Congo Kinshasa'],'CG':['Kongo Brazzaville','Republic of Congo','Congo Brazzaville','Republika Kongo'],'CF':['CAR','Centralnoafrička Republika','Central African Republic'],'CH':['Švajcarska','Suisse','Schweiz','Svizzera'],'CI':['Cote d Ivoire','Ivory Coast','Obala Slonovače'],'CV':['Cabo Verde','Cape Verde','Zelenortski Otoci','Zeleni Rt','Zelenortski otoci'],'CZ':['Češka Republika','Czech Republic','Czechia'],'DE':['Deutschland','Nemačka'],'DM':['Commonwealth of Dominica'],'DO':['Dominikanska Republika','Dominican Republic'],'FM':['Mikronezija','Micronesia','Federated States of Micronesia','Savezne države Mikronezije'],'GB':['UK','U K','United Kingdom','Great Britain','Velika Britanija','Britanija','Ujedinjeno Kraljevstvo Velike Britanije i Sjeverne Irske'],'GE':['Georgia','Gruzija','Sakartvelo'],'GN':['Republika Gvineja','Guinea Conakry'],'GQ':['Ekvatorijalna Gvineja','Equatorial Guinea'],'GW':['Gvineja Bisau','Gvineja Bisao','Guinea Bissau'],'KN':['Sveti Kitts i Nevis','Saint Kitts and Nevis','St Kitts and Nevis','Sveti Kristofor i Nevis'],'KP':['DNR Koreja','DPRK','North Korea','Democratic People’s Republic of Korea'],'KR':['Republic of Korea','Južna Koreja','Republika Koreja'],'LA':['Lao PDR','Lao People’s Democratic Republic'],'LC':['Saint Lucia','St Lucia','Sveta Lucija'],'LI':['Liechtenstein','Lihtenštajn'],'MD':['Moldova','Moldavija','Republika Moldova'],'MH':['Marshallovi otoci','Maršalovi otoci'],'MK':['North Macedonia','Republika Sjeverna Makedonija','Makedonija'],'MM':['Burma','Myanmar','Mijanmar'],'NL':['Holandija','Holland','Nizozemska','Netherlands'],'NZ':['Aotearoa','New Zealand'],'PS':['Država Palestina','State of Palestine'],'PW':['Palau','Republika Palau'],'RO':['Rumunija','Romania'],'RU':['Ruska Federacija','Russian Federation'],'SB':['Solomonski otoci','Solomonski Otoci','Salamunovi otoci','Solomon Islands'],'SC':['Sejšelski otoci','Seychelles'],'SR':['Suriname','Surinam'],'ST':['São Tomé i Príncipe','Sao Tome i Principe','Sao Tome and Principe','Sveti Toma i Princ','Sveti Toma i Principe'],'SV':['El Salvador','Salvador'],'SZ':['Eswatini','Swaziland','Svazi','Svaziland'],'TL':['East Timor','Timor Leste','Istočni Timor'],'TR':['Turkiye','Turkey','Türkiye'],'TT':['Trinidad and Tobago','Trinidad & Tobago'],'TZ':['United Republic of Tanzania','Ujedinjena Republika Tanzanija'],'US':['USA','SAD','Sjedinjene Države','United States','United States of America','Sjedinjene Americke Drzave','Amerika'],'VA':['Sveta Stolica','Holy See','Vatican','Vatican City','Država Vatikanskoga Grada'],'VC':['Saint Vincent and the Grenadines','St Vincent and the Grenadines','Sveti Vincent i Grenadini'],'VN':['Viet Nam','Vietnam'],'ZA':['JAR','Južna Afrika','South Africa','Republic of South Africa'],'WS':['Zapadna Samoa','Samoa']}
curated_answers=json.loads(pathlib.Path(__file__).with_name('accepted-answers.json').read_text())
notes={
'AF':['Prikazana međunarodno korištena trobojnica; de facto vlasti upotrebljavaju bijelu zastavu.','The internationally used tricolour is shown; the de facto authorities use a white flag.'],
'BJ':['Službeni glavni grad; Cotonou je sjedište vlade.','Official capital; Cotonou is the seat of government.'],
'BO':['Ustavni glavni grad; La Paz je sjedište vlade.','Constitutional capital; La Paz is the seat of government.'],
'CH':['Savezni grad i sjedište saveznih vlasti.','Federal city and seat of federal authorities.'],
'CI':['Službeni glavni grad; Abidjan je važno administrativno središte.','Official capital; Abidjan is a major administrative centre.'],
'IL':['Jeruzalem je proglašeni glavni grad Izraela; međunarodni status grada je sporan.','Jerusalem is Israel’s declared capital; the city’s international status is disputed.'],
'LK':['Sri Jayawardenepura Kotte – zakonodavni glavni grad; Colombo je važno upravno središte.','Sri Jayawardenepura Kotte is the legislative capital; Colombo is a major administrative centre.'],
'MY':['Glavni grad; Putrajaya je savezno upravno središte.','Capital; Putrajaya is the federal administrative centre.'],
'NL':['Ustavni glavni grad; Haag je sjedište vlade.','Constitutional capital; The Hague is the seat of government.'],
'NR':['Nema službeni glavni grad; Yaren je sjedište vlade.','No official capital; Yaren is the seat of government.'],
'PS':['Istočni Jeruzalem je proglašeni glavni grad; Ramala je upravno sjedište. Međunarodni status grada je sporan.','East Jerusalem is the declared capital; Ramallah is the administrative seat. The city’s international status is disputed.'],
'PW':['Ngerulmud, u saveznoj državi Melekeok.','Ngerulmud, in the state of Melekeok.'],
'SZ':['Mbabane je upravni, Lobamba kraljevski i zakonodavni glavni grad.','Mbabane is the administrative capital; Lobamba is the royal and legislative capital.'],
'ZA':['Pretoria je izvršni, Cape Town zakonodavni, a Bloemfontein tradicionalno sudski glavni grad.','Pretoria is the executive capital, Cape Town the legislative capital, and Bloemfontein traditionally the judicial capital.'],
'YE':['Ustavni glavni grad; Aden je privremeno sjedište međunarodno priznate vlade.','Constitutional capital; Aden is the temporary seat of the internationally recognised government.'],
'ID':['Jakarta ostaje glavni grad do predsjedničkog dekreta o preseljenju u Nusantaru.','Jakarta remains the capital pending the presidential decree relocating it to Nusantara.'],
'GQ':['Novi glavni grad od 2. siječnja 2026.','New capital since 2 January 2026.']}
# Project Natural Earth 1:50m geography in the standard equirectangular projection.
def project(pt):return ((pt[0]+180)*1000/360,(90-pt[1])*500/180)
def fmt(n):return f'{n:.2f}'.rstrip('0').rstrip('.') or '0'
def d2(p,a,b):
 dx=b[0]-a[0];dy=b[1]-a[1];v=dx*dx+dy*dy
 if v==0:return (p[0]-a[0])**2+(p[1]-a[1])**2
 t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/v))
 return (p[0]-a[0]-t*dx)**2+(p[1]-a[1]-t*dy)**2
def simplify(points,eps=.22):
 if len(points)<=3:return points
 a,b=points[0],points[-1]; idx=max(range(1,len(points)-1),key=lambda i:d2(points[i],a,b));m=d2(points[idx],a,b)
 if m<=eps*eps:return [a,b]
 return simplify(points[:idx+1],eps)[:-1]+simplify(points[idx:],eps)
def ringpath(r):
 p=[project(x) for x in r[:-1]]
 if len(p)<3:return ''
 # split closed ring in two: closed-ring Douglas-Peucker otherwise loses small islands.
 i=max(range(1,len(p)),key=lambda j:d2(p[j],p[0],p[0]))
 simple=simplify(p[:i+1])[:-1]+simplify(p[i:]+[p[0]])[:-1]
 if len(simple)<3 or (max(x for x,y in p)-min(x for x,y in p)<8 and max(y for x,y in p)-min(y for x,y in p)<5):simple=p
 # Relative segments compact the map without losing source resolution for small islands.
 coords=[(round(x*100),round(y*100)) for x,y in simple]; out=[fmt(coords[0][0]/100)+','+fmt(coords[0][1]/100)]
 for a,b in zip(coords,coords[1:]):out.append(fmt((b[0]-a[0])/100)+','+fmt((b[1]-a[1])/100))
 return 'M'+out[0]+'l'+' '.join(out[1:])+'Z'
world=[];mapped={}
for f in countries:
 p=f['properties']; code=p['ISO_A2_EH']; geom=f['geometry']; polys=[geom['coordinates']] if geom['type']=='Polygon' else geom['coordinates']
 d=''.join(ringpath(r) for poly in polys for r in poly); pts=[project(pt) for poly in polys for pt in poly[0]]; bounds=[round(min(x[0] for x in pts),2),round(min(x[1] for x in pts),2),round(max(x[0] for x in pts),2),round(max(x[1] for x in pts),2)]
 if code in codes:
  if code in mapped:
   old,prior=mapped[code]; mapped[code]=[old+d,[min(prior[0],bounds[0]),min(prior[1],bounds[1]),max(prior[2],bounds[2]),max(prior[3],bounds[3])]]
  else:mapped[code]=[d,bounds]
 world.append([code if code in codes else '',d])
rows=[]
for code in codes:
 hr,en=names[code];hr=name_hr.get(code,hr);en=name_en.get(code,en)
 if '&' in en:en=en.replace('&','and')
 if code in special:capital,coord=special[code]
 elif code in pick:capital,coord=next(c for c in caps[code] if c[0]==pick[code])
 else: assert len(caps[code])==1,code;capital,coord=caps[code][0]
 hr_cap=capital_hr.get(code,capital)
 # Keep standard names plus original English and curated synonyms; never expose international codes as answers unless accepted abbreviations.
 al=list(dict.fromkeys([hr,en,*aliases.get(code,[]),*curated_answers.get(code,[])]))
 path=args.svg/(code.lower()+'.svg')
 raw=path.read_text(); element=ET.fromstring(raw)
 assert element.tag.endswith('svg') and element.get('viewBox'),code
 assert not re.search(r'<(?:script|foreignObject)\b|\bon\w+\s*=',raw,re.I),code
 assert not re.search(r'(?:href|src)\s*=\s*["\'](?:https?:|//|data:)',raw,re.I),code
 # Preserve source SVG literally (already minified), removing metadata/comments only.
 clean=re.sub(r'<!--[\s\S]*?-->','',raw).strip()
 (root/'zastave'/f'{code.lower()}.svg').write_text(clean)
 x,y=project(coord)
 d,b=mapped[code]; rows.append({'code':code.lower(),'name':hr,'nameEn':en,'answers':al,'capital':hr_cap,'capitalEn':capital,'point':[round(x,3),round(y,3)],'coord':coord,'bounds':b,**({'sameNameCapital':True} if code.lower() in {'gt', 'tn', 'kw', 'pa', 'dz', 'lu', 'sg', 'dj', 'mc', 'sm', 'va', 'mx'} else {}),**({'note':notes[code]} if code in notes else {})})
assert len(rows)==195 and len(mapped)==195
(root/'data.json').write_text(json.dumps({'countries':rows,'world':world},ensure_ascii=False,separators=(',',':'))+'\n')
print('countries',len(rows),'map bytes', (root/'data.json').stat().st_size,'flag bytes',sum(p.stat().st_size for p in (root/'zastave').glob('*.svg')))
