// Locale selection stays in the URL and shares the same-origin learning records.
(async () => {
  const supported=new Set(['zh','en']);
  const url=new URL(location.href);
  const assetVersion=new URL(document.currentScript?.src||location.href).searchParams.get('v')||'20261230-navigation';
  let saved='zh';try{saved=localStorage.getItem('zhixu-language')||'zh';}catch{}
  const requested=url.searchParams.get('lang');
  const lang=supported.has(requested)?requested:supported.has(saved)?saved:'zh';
  window.APP_LANGUAGE=lang;
  document.documentElement.lang=lang==='en'?'en':'zh-CN';
  const selector=document.getElementById('language-select');
  selector.value=lang;
  selector.addEventListener('change',()=>{
    const next=selector.value;if(!supported.has(next))return;
    try{localStorage.setItem('zhixu-language',next);}catch{}
    const target=new URL(location.href);target.searchParams.set('lang',next);location.assign(target.href);
  });
  if(lang==='en'){
    document.title='Zhixu · AI Product Management';
    const brand=document.querySelector('.brand');brand.setAttribute('aria-label','Zhixu quick start');
    const name=brand.querySelector('span:last-child');name.firstChild.nodeValue='Zhixu';name.querySelector('small').textContent='AI product management';
    document.querySelector('nav').setAttribute('aria-label','Main navigation');
    const names={home:'Quick start',practice:'Learning path',qa:'Knowledge Q&A',records:'Learning records'};
    document.querySelectorAll('[data-nav]').forEach(a=>a.textContent=names[a.dataset.nav]);
    document.querySelector('.prototype-tag').textContent='Interactive demo';
    const footer=document.querySelector('.footer');footer.children[0].textContent='Zhixu · Connect your understanding';footer.children[1].textContent='Demo lessons · Progress stays in this browser';footer.children[2].textContent='Sources & license';
    document.querySelector('meta[name="description"]').content='Quick start with 3 short lessons, explore a 22-topic learning path, or visit Knowledge Q&A at any time.';
  }
  const app=document.getElementById('app');app.textContent=lang==='en'?'Loading your learning space…':'正在载入学习页面…';
  function script(src){return new Promise((resolve,reject)=>{const element=document.createElement('script');element.src=src+'?v='+encodeURIComponent(assetVersion);element.onload=resolve;element.onerror=()=>reject(Error(src));document.body.appendChild(element);});}
  try{
    for(const source of ['lessons.js','quiz.js','knowledge.js','retrieval.js','qa-demos.js','practice-bank.js','feedback-data.js','feedback.js'])await script(source);
    // The Chinese site can run on its own while the English files are being built.
    try {
      await script('english-data.js');
    } catch (error) {
      if (lang === 'en') {
        app.textContent='The English version is in development. Select 中文 to continue.';
        return;
      }
    }
    const en=window.EN_CONTENT;
    if (!en && lang === 'zh') {
      await script('practice.js');
      await script('app.js');
      return;
    }
    const zh={lessons:window.LESSONS,quizzes:window.QUIZZES,suggestions:window.QUESTION_SUGGESTIONS,knowledge:window.KNOWLEDGE,demos:window.QA_DEMOS,bank:window.PRACTICE_BANK};
    const active=lang==='en'?en:zh, other=lang==='en'?zh:en;
    window.LESSONS=active.lessons;window.QUIZZES=active.quizzes;window.QUESTION_SUGGESTIONS=active.suggestions;
    window.KNOWLEDGE=active.knowledge;
    // Opposite-language text is indexed, but displayed evidence uses the selected language.
    for(const card of window.KNOWLEDGE.cards){const translated=other.knowledge.cards.find(c=>c.id===card.id);if(translated)card.search_text=translated.title+' '+translated.content;}
    window.QA_DEMOS=active.demos.map((d,i)=>({...d,alternate_question:other.demos[i]?.question}));
    window.PRACTICE_BANK=active.bank;
    await script(lang==='en'?'practice.en.js':'practice.js');
    await script(lang==='en'?'app.en.js':'app.js');
  }catch{
    app.textContent=lang==='en'?'Some page files could not load. Please reload the page.':'部分页面文件未能载入，请刷新后重试。';
  }
})();
