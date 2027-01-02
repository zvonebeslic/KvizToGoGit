const assert=require('node:assert/strict'),{norm,allowed,matcher,shuffle,createImageWindow}=require('./visual-core.js');
const bank=[
 {id:'man-u',name:'Manchester United',answers:['Man United','Man Utd','Mančester Junajted','Mancester United']},
 {id:'man-c',name:'Manchester City',answers:['Man City','Mančester Siti']},
 {id:'bayern',name:'Bayern München',answers:['Bayern','Bajern','Bajer','Bayern Munich','Bajern Minhen']},
 {id:'leverkusen',name:'Bayer Leverkusen',answers:['Bayer','Bajer','Leverkusen','Leverkuzen']},
 {id:'barca',name:'FC Barcelona',answers:['Barça','Barsa','Barcelona','Barsa']},
 {id:'stuttgart',name:'VfB Stuttgart',identity:'stuttgart',answers:['Stuttgart','Štutgart']},
 {id:'stuttgart-ii',name:'VfB Stuttgart II',identity:'stuttgart',answers:['Stuttgart II','Štutgart','Stuttgart']},
 {id:'spartak',name:'Спартак Москва',answers:['Spartak Moscow','Spartak Moskva']}
];
const j=matcher(bank).judge,by=id=>bank.find(q=>q.id===id);
for(const [s,id] of [['man utd','man-u'],['man junaited','man-u'],['Bajer','bayern'],['Bajer','leverkusen'],['bajern minhen','bayern'],['barça','barca'],['Barsa','barca'],['Stuttgart','stuttgart-ii'],['Спартак Москва','spartak']])assert(j(s,by(id)).correct,s);
for(const [s,id] of [['Manchester City','man-u'],['Man Utd','man-c'],['Bayer Leverkusen','bayern'],['Bayern München','leverkusen'],['FC Barcelona','bayern']])assert(!j(s,by(id)).correct,s);
assert.deepEqual([4,5,7,8,11,12].map(allowed),[0,1,1,2,2,3]);
assert.equal(norm('ŠIROKI-BRIJEG'),'sirokibr i jeg'.replace(/ /g,''));
assert.equal(new Set(shuffle(bank).map(q=>q.id)).size,8);
(async()=>{
 const seen=[],counts={};
 class FakeImage{
  set src(url){const id=url.split('?')[0];seen.push(id);counts[id]=(counts[id]||0)+1;setTimeout(()=>{if(id==='man-u'&&counts[id]===1)this.onerror?.();else this.onload?.();},5);}
  removeAttribute(){}
 }
 const w=createImageWindow({urlFor:q=>q.id,ImageClass:FakeImage,timeoutMs:2000});
 w.warm(bank,0);await w.preload(bank[0],'high');
 assert.equal(counts['man-u'],2);assert.equal(new Set(seen).size,6);
 w.warm(bank,1);await w.preload(bank[1],'high');assert.equal(counts['man-c'],1);assert.equal(new Set(seen).size,7);
 console.log('Friendly aliases, other-club rejection, reserve identity, 5 ahead and automatic retry tested.');
})().catch(e=>{console.error(e);process.exitCode=1});
