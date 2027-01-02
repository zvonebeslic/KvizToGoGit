"""Generate candidate links to a Wikidata venue CSV, without claiming validation.
Pass the CSV columns clubLabel,venueLabel,coordinates,countryLabel and the
roster draft. Output a review file. Do not use this output as the live bank.
"""
import argparse, csv, json, re, unicodedata, collections
from pathlib import Path
def norm(s):
 return ''.join(c for c in unicodedata.normalize('NFKD',s.casefold().replace('đ','d').replace('ß','ss').replace('ł','l')) if c.isalnum())
generic={'fc','fk','sc','ac','cf','cd','ud','rc','rcd','nk','hsk','hšk','f.c.','f.k.','football','club','soccer','sv','afc','tsg','vfb','gfc'}
def short(s):
 t=[x for x in re.split(r'[^\w]+',s.casefold()) if x and x not in generic]
 return norm(' '.join(t))
def main():
 p=argparse.ArgumentParser();p.add_argument('roster',type=Path);p.add_argument('stadiums',type=Path);p.add_argument('output',type=Path);a=p.parse_args()
 country={'england':'unitedkingdom','scotland':'unitedkingdom','united-states':'unitedstatesofamerica','bosnia-and-herzegovina':'bosniaandherzegovina','czechia':'czechrepublic','north-macedonia':'northmacedonia','south-korea':'southkorea'}
 file=csv.DictReader(a.stadiums.open())
 by=collections.defaultdict(list);byshort=collections.defaultdict(list)
 for r in file:
  coords=re.fullmatch(r'Point\(([-\d.]+) ([-\d.]+)\)',r['coordinates'])
  if not coords:continue
  lon,lat=map(float,coords.groups())
  if not(-180<=lon<=180 and -90<=lat<=90) or not(lon or lat):continue
  rec={'stadium':r['venueLabel'],'coord':[lon,lat],'clubLabel':r['clubLabel'],'countryLabel':r['countryLabel'],'source':'Wikidata P115/P625 snapshot via https://github.com/miguelgfierro/ai_projects/blob/main/Visualization_of_Football_Matches/stadiums_wikidata.csv','status':'candidate-only'}
  # Country filter protects like-named clubs from different leagues.
  co=norm(r['countryLabel']);by[(co,norm(r['clubLabel']))].append(rec);byshort[(co,short(r['clubLabel']))].append(rec)
 d=json.loads(a.roster.read_text());count=0;unique=0;result=[]
 for league in d['leagues']:
  co=country.get(league['country'],norm(league['country']))
  for q in league['teams']:
   found=by.get((co,norm(q['name']))) or byshort.get((co,short(q['name']))) or []
   # Do not choose between multiple venues or coordinates automatically.
   uniq=[];seen=set()
   for r in found:
    key=(norm(r['stadium']),tuple(r['coord']))
    if key not in seen:seen.add(key);uniq.append(r)
   if uniq:count+=1
   if len(uniq)==1:unique+=1
   result.append({'club':q['name'],'country':league['country'],'tier':league['tier'],'candidates':uniq})
 a.output.write_text(json.dumps({'status':'candidate-only','matched':count,'uniquelyMatched':unique,'rows':result},ensure_ascii=False,separators=(',',':'))+'\n')
 print('Candidate matches:',count,'single data match:',unique,'total:',len(result))
if __name__=='__main__':main()
