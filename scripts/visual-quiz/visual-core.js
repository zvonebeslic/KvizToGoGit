/* Reusable answer and masked-image helpers for visual quizzes. */
(function(root){
  'use strict';
  const norm=s=>String(s??'').toLowerCase().replace(/đ/g,'d').replace(/ß/g,'ss').replace(/ł/g,'l').replace(/ø/g,'o').replace(/æ/g,'ae').replace(/œ/g,'oe').normalize('NFKD').replace(/\p{M}/gu,'').replace(/&/g,' and ').replace(/[^\p{L}\p{N}]/gu,'');
  function distance(a,b){
    a=Array.from(a);b=Array.from(b);
    const d=Array.from({length:b.length+1},(_,i)=>i);
    for(let i=1;i<=a.length;i++){let prev=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const old=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=old;}}
    return d[b.length];
  }
  const allowed=n=>n<=4?0:n<=7?1:n<=11?2:3;
  const shuffle=(items,random=Math.random)=>{const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  function matcher(bank){
    const indexed=bank.map(q=>({
      id:q.id,canonical:norm(q.name),group:q.identity||q.id,
      aliases:[...new Set([q.name,...(q.answers||[])].map(norm).filter(Boolean))]
    }));
    const exact=new Map(),canonical=new Map();
    for(const q of indexed){
      for(const a of q.aliases){if(!exact.has(a))exact.set(a,new Set());exact.get(a).add(q.group);}
      if(!canonical.has(q.canonical))canonical.set(q.canonical,new Set());canonical.get(q.canonical).add(q.group);
    }
    const words=s=>String(s).trim().split(/\s+/).filter(Boolean).length;
    function judge(raw,current){
      const v=norm(raw),group=current.identity||current.id;
      if(!v)return {correct:false,exact:false};
      const canonicalMatch=canonical.get(v);
      // Never use a short alias to override the exact full name of another club.
      if(canonicalMatch&&!canonicalMatch.has(group))return {correct:false,exact:false};
      // A specifically curated short or phonetic answer that represents more
      // than one club is allowed in the context of that displayed crest.
      const ex=exact.get(v);if(ex)return {correct:ex.has(group),exact:ex.has(group)};
      let best=Infinity,matches=new Set();
      for(const q of indexed){
        for(const a of q.aliases){
          const n=Math.max(Array.from(v).length,Array.from(a).length),tol=allowed(n);
          if(!tol||Math.abs(a.length-v.length)>tol)continue;
          // Avoid matching unrelated multi-word guesses to short aliases.
          if(words(raw)>4&&a.length<10)continue;
          const score=distance(v,a);
          if(score>tol||score>best)continue;
          if(score<best){best=score;matches=new Set();}
          matches.add(q.group);
        }
      }
      return {correct:matches.size===1&&matches.has(group),exact:false};
    }
    return {judge};
  }
  function createImageWindow({urlFor,idFor=q=>q.id,ahead=5,attempts=3,timeoutMs=10000,ImageClass=root.Image}){
    const cache=new Map();
    function preload(q,priority='low'){
      if(!q)return Promise.resolve(null);
      const id=idFor(q),cached=cache.get(id);
      if(cached){if(priority==='high'){cached.priority='high';if(cached.img)cached.img.fetchPriority='high';}return cached.promise;}
      const entry={priority,img:null,promise:null,cancelled:false};
      const url=urlFor(q);
      entry.promise=(async()=>{
        for(let attempt=0;attempt<attempts;attempt++){
          if(entry.cancelled)throw Error('image cancelled');
          if(attempt)await new Promise(r=>setTimeout(r,250*attempt));
          if(entry.cancelled)throw Error('image cancelled');
          try{return await new Promise((resolve,reject)=>{
            const img=new ImageClass();entry.img=img;img.decoding='async';img.fetchPriority=entry.priority;
            const timer=setTimeout(()=>{finish(Error('image timeout'));img.removeAttribute('src');},timeoutMs);
            function finish(err){clearTimeout(timer);img.onload=img.onerror=null;if(err)reject(err);else resolve(img);}
            img.onload=()=>finish();img.onerror=()=>finish(Error('image load'));
            img.src=url+(attempt?(url.includes('?')?'&':'?')+'retry='+Date.now()+'-'+attempt:'');
          });}catch(e){if(attempt===attempts-1)throw e;}
        }
      })().catch(e=>{if(cache.get(id)===entry)cache.delete(id);throw e;});
      cache.set(id,entry);return entry.promise;
    }
    function warm(items,pos){
      const next=items.slice(pos,pos+ahead+1),keep=new Set(next.map(idFor));
      for(const [id,entry] of cache)if(!keep.has(id)){entry.cancelled=true;cache.delete(id);}
      next.forEach((q,i)=>void preload(q,i===0?'high':'low').catch(()=>{}));
    }
    return {preload,warm};
  }
  const api={norm,distance,allowed,shuffle,matcher,createImageWindow};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.KvizVisualQuizCore=api;
})(typeof window!=='undefined'?window:globalThis);
