// Browser BM25 mirrors tutor_rag.engine; no network call or generated answer.
((root) => {
  'use strict';
  const normalize = value => String(value).normalize('NFKC').toLowerCase();
  function tokenize(value, stop) {
    const terms=[];
    for(const run of normalize(value).match(/[\u4e00-\u9fff]+|[a-z]+[a-z0-9_]*|\d+(?:\.\d+)?%?/g)||[]) {
      if(/^[\u4e00-\u9fff]+$/.test(run)) {
        for(let i=0;i<run.length-1;i++)if(!stop.has(run.slice(i,i+2)))terms.push(run.slice(i,i+2));
      } else if(!stop.has(run)) terms.push(run);
    }
    return terms;
  }
  function create(kb) {
    const stop=new Set(kb.stop), df=new Map(), sources=Object.fromEntries(kb.sources.map(s=>[s.id,s]));
    const docs=kb.cards.map(card=>{
      const counts=new Map();for(const t of tokenize(card.title+' '+card.content+' '+(card.search_text||''),stop))counts.set(t,(counts.get(t)||0)+1);
      for(const t of counts.keys())df.set(t,(df.get(t)||0)+1);
      return {card,counts,length:[...counts.values()].reduce((a,b)=>a+b,0)};
    });
    const avg=docs.reduce((sum,d)=>sum+d.length,0)/docs.length;
    function search(question,topK=3) {
      if(typeof question!=='string'||!question.trim()||question.length>500)throw Error('Question must contain 1..500 characters');
      const terms=new Set(tokenize(question,stop));
      return docs.map(d=>{
        const overlap=[...terms].filter(t=>d.counts.has(t));let score=0;
        for(const t of overlap){const tf=d.counts.get(t);score+=Math.log(1+(docs.length-df.get(t)+0.5)/(df.get(t)+0.5))*tf*2.5/(tf+1.5*(0.25+0.75*d.length/avg));}
        return {...d.card,score:Math.round(score*1e6)/1e6,overlap,sources:d.card.sources.map(s=>sources[s])};
      }).filter(d=>d.score>=1.5&&d.overlap.length>=2).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id)).slice(0,topK);
    }
    return {search};
  }
  const api={create,tokenize};
  if(typeof module!=='undefined')module.exports=api;else root.QARetrieval=api;
})(typeof window!=='undefined'?window:this);
