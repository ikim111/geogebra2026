/* 🎨 2026-10-27 학생 화면 공통 규칙 (모든 student*.html 맨 끝에서 불러온다)
   1) 못 누르는 버튼(disabled)은 회색·점선·흐린 글씨, 마우스를 올려도 반응 없음 — 회색인데 눌리는 버튼은 없게
   2) 태블릿·휴대폰(손가락)에서는 버튼을 최소 44px로
   3) 글 쓰는 칸을 누르면 파란 테두리 + 옅은 파란 그림자
   4) 12px보다 작은 글씨는 12.5px로 키움 */
(function(){
  const css = `
  /* 고른 답·정답/오답 표시처럼 상태를 보여 주는 버튼은 원래 모양 그대로(선택한 답이 회색이 되면 안 됨) */
  button:disabled:not(.selected):not(.sel):not(.on):not(.active):not(.pick):not(.picked):not(.chosen):not(.right):not(.wrong):not(.correct):not(.ok):not(.no):not(.done):not(.o):not(.x):not(.t):not(.win){background:#eceff1!important;color:#9aa0a6!important;border:1px dashed #c9ced6!important;
    box-shadow:none!important;cursor:not-allowed!important;opacity:.8!important;filter:none!important;transform:none!important;background-image:none!important;}
  button:disabled:not(.selected):not(.sel):not(.on):not(.active):not(.pick):not(.picked):not(.chosen):not(.right):not(.wrong):not(.correct):not(.ok):not(.no):not(.done):not(.o):not(.x):not(.t):not(.win):hover{background:#eceff1!important;}
  textarea:focus, input[type="text"]:focus, input[type="number"]:focus, input[type="url"]:focus, input:not([type]):focus{
    outline:none!important;border:2px solid #1e63d6!important;box-shadow:0 0 0 4px rgba(30,99,214,.18)!important;}
  @media (pointer:coarse){ button, .btn, a.task-link{min-height:48px;} } /* 12-18 선생님 기준: 44 → 48px */
  `;
  const st = document.createElement('style'); st.id = 'sdash-css'; st.textContent = css; document.head.appendChild(st);

  // 작은 글씨 키우기: 처음 한 번 + 화면이 바뀔 때마다(0.5초 모아서)
  const MIN = 12.5;
  const fix = root => {
    (root || document.body).querySelectorAll('small, span, div, p, label, li, td, b').forEach(el=>{
      if(el.dataset.sdFs || !el.childNodes.length) return;
      let hasText = false; for(const n of el.childNodes){ if(n.nodeType === 3 && n.textContent.trim()){ hasText = true; break; } }
      if(!hasText) return;
      const fs = parseFloat(getComputedStyle(el).fontSize);
      if(fs && fs < MIN - 0.01){ el.style.fontSize = MIN + 'px'; el.dataset.sdFs = '1'; }
    });
  };
  let t = null, pend = new Set();
  const later = recs=>{ recs.forEach(r=> r.addedNodes.forEach(n=>{ if(n.nodeType === 1) pend.add(n); else if(n.parentElement) pend.add(n.parentElement); }));
    clearTimeout(t); t = setTimeout(()=>{ const list = [...pend]; pend.clear(); list.forEach(n=>{ if(n.isConnected){ fix(n); if(!n.dataset.sdFs) fix(n.parentElement || n); } }); }, 400); };
  if(document.body){ fix(); new MutationObserver(later).observe(document.body, { childList:true, subtree:true }); }

  /* 못 누르는 이유: 버튼에 data-why="…"가 있으면, 못 누를 때만 버튼 바로 아래에 이유를 보여 준다 */
  const whyCss = document.createElement('style'); whyCss.textContent = `.sd-why{display:inline-block;margin-left:10px;vertical-align:middle;font-size:13.5px;color:#e65100;font-weight:bold;} .sd-why::before{content:'👉 ';}
    #progressText{font-size:15px!important;font-weight:bold!important;color:#fff!important;}`;
  document.head.appendChild(whyCss);
  const paintWhy = b=>{ let w = b.nextElementSibling && b.nextElementSibling.classList && b.nextElementSibling.classList.contains('sd-why') ? b.nextElementSibling : null;
    if(b.disabled && b.dataset.why){ if(!w){ w = document.createElement('span'); w.className = 'sd-why'; b.after(w); } w.textContent = b.dataset.why; w.style.display = ''; }
    else if(w) w.style.display = 'none'; };
  const watchWhy = ()=> document.querySelectorAll('button[data-why]').forEach(b=>{ if(b.dataset.sdWhy) return; b.dataset.sdWhy = '1'; paintWhy(b);
    new MutationObserver(()=> paintWhy(b)).observe(b, { attributes:true, attributeFilter:['disabled','data-why'] }); });
  watchWhy();
  new MutationObserver(recs=>{ let need = false; recs.forEach(r=>{ if(r.type === 'attributes' && r.target.dataset && !r.target.dataset.sdWhy) need = true; else if(r.type === 'childList' && r.addedNodes.length) need = true; }); if(need) watchWhy(); })
    .observe(document.body, { childList:true, subtree:true, attributes:true, attributeFilter:['data-why'] });



  /* 🎨 색 역할 통일(2026-10-27): 남색=틀, 파랑=누르는 주요 버튼, 초록=완료·확인, 보라=AI, 주황=미완료·주의, 회색=못 누름 */
  const roleCss = document.createElement('style'); roleCss.textContent = `
    #stickyBar{background:#1a237e!important;border-bottom-color:#0d1450!important;}
    #unitTitleBar{background:rgba(255,255,255,.12)!important;}
    /* 12-18 선생님 UI 기준 1: 나란한 두 버튼을 똑같이 강조하지 않기 — '이전'은 글자 버튼, '다음'만 채움.
       지금 화면에 아직 '미완료'가 있으면 '다음'도 테두리만(화면 안 확인·제출 버튼이 메인), 끝나면 '다음'을 채움 */
    #stickyBar #prevBtn:not(:disabled){background:transparent!important;color:#e8eaed!important;border:2px solid transparent!important;text-decoration:underline;text-underline-offset:4px;}
    #stickyBar #nextBtn.sd-soft:not(:disabled){background:transparent!important;color:#fff!important;border:2px solid rgba(255,255,255,.75)!important;}

    .concept-btn:not(:disabled){background:#1565c0!important;border-color:#1565c0!important;color:#fff!important;}
    .share-btn:not(:disabled){background:#fff!important;color:#1565c0!important;border:2px solid #1565c0!important;}
    .badge.pending{background:#fff3e0!important;color:#e65100!important;}`;
  document.head.appendChild(roleCss);

  /* 🏷 활동 종류(2026-10-27 선생님 분류): 제목줄 배지 + 카드 위 띠 + 문제 제목·활동 태그 색. 버튼 색 규칙은 건드리지 않는다 */
  const TYPES = { think:['💡 생각열기','#1565c0','#e3f0fc'], explore:['🔍 탐구하기','#00897b','#e0f2f1'], talk:['💬 의사소통','#d81b60','#fce4ec'], pa:['📝 수행평가','#f9a825','#fff8e1'] };
  const TYPE_OF = { student1:'think', student5:'think', student11:'think', student13:'think', student15:'think', student21:'think', student31:'think', student32:'think', student34:'think', student35:'think', student36:'think',
    student2:'explore', student3:'explore', student4:'explore', student16:'explore', student17:'explore',
    student0:'talk', student6:'talk', student12:'talk', student14:'talk', student22:'talk', student23:'talk', student39:'talk', student40:'talk', student41:'talk',
    student7:'pa', studentpa1:'pa', studentpa2:'pa', studentpa3:'pa', studentpa4:'pa', studentpa5:'pa', studentfin:'pa' };
  const pg = (location.pathname.match(/(student[a-z]*\d+)\.html$/) || [])[1], ty = TYPES[TYPE_OF[pg]];
  if(ty){
    const [lab, c, soft] = ty, txt = c === '#f9a825' ? '#9a6700' : c;
    const tc = document.createElement('style'); tc.textContent = `.card{border-top:5px solid ${c}!important;} .card h2{color:${txt}!important;} .act-tag{background:${c}!important;color:#fff!important;}
      .sd-type{display:inline-block;background:${c};color:#fff;border-radius:10px;padding:1px 9px;margin-right:8px;font-size:12.5px;vertical-align:middle;}`;
    document.head.appendChild(tc);
    // 예전 단원(1~17번 등)은 .card가 없어 과제 머리(.task-head)를 감싼 상자에 띠를 단다
    const band = ()=> document.querySelectorAll('.task-head').forEach(h=>{ const box = h.closest('.card') || h.parentElement; if(box && !box.dataset.sdBand){ box.dataset.sdBand = '1'; box.style.borderTop = '5px solid ' + c; box.style.borderTopLeftRadius = box.style.borderTopLeftRadius || ''; } });
    band(); new MutationObserver(band).observe(document.body, { childList:true, subtree:true });
    const tb = document.getElementById('unitTitleBar'); if(tb && !tb.querySelector('.sd-type')){ const b = document.createElement('span'); b.className = 'sd-type'; b.textContent = lab; tb.prepend(b); }
  }
  /* ✔ 확인하기 버튼: 초록색 + 오른쪽 정렬 (개념 확인·맞춤법 확인은 제외) */
  const ckCss = document.createElement('style'); ckCss.textContent = `button.sd-check:not(:disabled){background:#2e7d32!important;border-color:#2e7d32!important;color:#fff!important;}
    button.sd-check:not(:disabled):hover{background:#256b29!important;}`;
  document.head.appendChild(ckCss);
  const CK = /^\s*(✔\s*)?(확인|확인하기|닮음 확인)\s*$/;
  const markCheck = root=> (root.querySelectorAll ? root.querySelectorAll('button:not(.sd-check)') : []).forEach(b=>{
    if(!CK.test(b.textContent)) return; b.classList.add('sd-check');
    const p = b.parentElement; if(!p || p.dataset.sdRight) return; p.dataset.sdRight = '1';
    const d = getComputedStyle(p).display; if(d.includes('flex')) p.style.justifyContent = 'flex-end'; else p.style.textAlign = 'right'; });
  markCheck(document);
  new MutationObserver(recs=> recs.forEach(r=> r.addedNodes.forEach(n=>{ if(n.nodeType === 1){ markCheck(n.parentElement || n); } })))
    .observe(document.body, { childList:true, subtree:true });
  /* 📏 2026-10-28 글상자 잘림 방지: 글이 길어진 뒤 화면 폭이 좁아지면(태블릿 회전·창 크기 변경) 자동 높이 글상자가
     예전 높이로 남아 글이 잘리고 스크롤도 안 됐다 → 폭이 바뀌거나 글상자가 화면에 보일 때·누를 때 모자라면 늘려 준다(줄이지는 않음) */
  const fitTA = t=>{ if(!t.offsetParent) return; if(getComputedStyle(t).overflowY !== 'hidden') return; if(t.scrollHeight > t.clientHeight + 2) t.style.height = (t.scrollHeight + 2) + 'px'; };
  let fitT = null; window.addEventListener('resize', ()=>{ clearTimeout(fitT); fitT = setTimeout(()=> document.querySelectorAll('textarea').forEach(fitTA), 150); });
  document.addEventListener('focusin', e=>{ if(e.target && e.target.tagName === 'TEXTAREA') fitTA(e.target); });
  if('IntersectionObserver' in window){
    const io = new IntersectionObserver(es=> es.forEach(e=>{ if(e.isIntersecting) fitTA(e.target); }));
    const watchTA = ()=> document.querySelectorAll('textarea:not([data-sd-fit])').forEach(t=>{ t.dataset.sdFit = '1'; io.observe(t); });
    watchTA(); new MutationObserver(watchTA).observe(document.body, { childList:true, subtree:true });
  }
  /* 👀 교사용 미리보기(?preview=1)에서는 막힌 버튼을 모두 풀어서 선생님이 어느 단계든 눌러 볼 수 있게 한다(기록은 저장되지 않음) */
  if(/[?&]preview=1/.test(location.search)){
    const un = root=> (root.querySelectorAll ? root.querySelectorAll('button[disabled], input[disabled], textarea[disabled], select[disabled]') : []).forEach(el=>{ el.disabled = false; });
    un(document);
    new MutationObserver(recs=> recs.forEach(r=>{ if(r.type === 'attributes' && r.target.disabled) r.target.disabled = false; else if(r.addedNodes) r.addedNodes.forEach(n=>{ if(n.nodeType === 1) un(n); }); }))
      .observe(document.body, { subtree:true, childList:true, attributes:true, attributeFilter:['disabled'] });
  }
})();

/* 새로고침해도 보던 쪽 그대로 (2026-11-02 선생님 요청: 7.1 복사기 5쪽 보다가 새로고침하면 1쪽으로 돌아가서 불편)
   쪽 번호를 이 기기에 활동마다 기억했다가, 다시 열면 그 쪽을 보여 준다. 교사 미리보기는 그대로. */
(function(){try{
  if(typeof showPage!=='function' || typeof pages==='undefined') return;
  if(new URLSearchParams(location.search).get('preview')) return;
  var K='ggbPage:'+location.pathname, orig=showPage;
  window.showPage=function(i){ orig(i); try{ localStorage.setItem(K, String(currentPage)); }catch(e){} };
  var saved=null; try{ saved=parseInt(localStorage.getItem(K),10); }catch(e){}   // 열 때 값을 먼저 읽어 둠(시작할 때 1쪽으로 덮어쓰기 전에)
  var go=function(){ if(saved>0 && saved<pages.length) window.showPage(saved); };
  var app=document.getElementById('appScreen');
  if(app && app.style.display==='block') go();
  else if(typeof startApp==='function'){ var o=startApp; window.startApp=function(){ var r=o.apply(this, arguments); go(); return r; }; }
}catch(e){}})();

/* 복사·붙여넣기 막기 (2026-11-09 선생님 요청: 친구가 공유한 답을 복사해 그대로 붙여 쓰는 일이 있어서 모든 학생 화면에서 막음)
   복사·잘라내기·붙여넣기·끌어다 놓기·오른쪽 클릭 메뉴를 막고, 막을 때 주황 안내를 잠깐 보여 준다. */
(function(){try{
  var tip=null, tm=0;
  function say(){
    if(!tip){ tip=document.createElement('div');
      tip.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:#fff3e0;color:#e65100;border:2px solid #ef6c00;border-radius:10px;padding:10px 16px;font-size:15px;font-weight:700;box-shadow:0 2px 8px rgba(0,0,0,.15);max-width:90vw;text-align:center;';
      tip.textContent='✋ 복사·붙여넣기는 쓸 수 없어요. 내 생각을 직접 써 보세요.'; document.body.appendChild(tip); }
    tip.style.display='block'; clearTimeout(tm); tm=setTimeout(function(){ tip.style.display='none'; }, 2200);
  }
  function stop(e){ e.preventDefault(); e.stopPropagation(); say(); return false; }
  ['copy','cut','paste','contextmenu'].forEach(function(t){ document.addEventListener(t, stop, true); });
  document.addEventListener('drop', function(e){ var d=e.dataTransfer; if(d && d.files && d.files.length) return; stop(e); }, true);  // 사진 파일 끌어 올리기는 그대로
  document.addEventListener('dragstart', function(e){ var n=e.target; if(n && n.nodeName!=='IMG' && !(n.closest && n.closest('svg'))) stop(e); }, true);
  document.addEventListener('beforeinput', function(e){ if(/^insertFrom(Paste|Drop)/.test(e.inputType||'')) stop(e); }, true);
}catch(e){}})();


/* ✨ 2026-12-18 선생님 UI 기준: 공통 움직임(ui-motion.js) 불러오기 + '다음' 버튼 강조 조절 */
(function(){
  if(!window.UIM && !document.querySelector('script[src*="ui-motion.js"]')){ const sc = document.createElement('script'); sc.src = 'ui-motion.js'; document.head.appendChild(sc); }
  const nb = document.getElementById('nextBtn'); if(!nb || !document.getElementById('stickyBar')) return;
  let t = null;
  const paint = ()=>{ const pages = [...document.querySelectorAll('#taskContainer [data-task-id], #taskContainer > .task-card, #taskContainer > section')];
    const cur = pages.find(p=> p.offsetParent !== null); if(!cur) { nb.classList.remove('sd-soft'); return; }
    nb.classList.toggle('sd-soft', !!cur.querySelector('.badge.pending')); };
  const later = ()=>{ clearTimeout(t); t = setTimeout(paint, 120); };
  paint(); new MutationObserver(later).observe(document.getElementById('taskContainer') || document.body, { subtree:true, childList:true, attributes:true, attributeFilter:['class','style'] });
})();
