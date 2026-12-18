/* 🎨 2026-10-27 교사용 대시보드 공통 디자인 (일반 단원 t*.html)
   기존 화면의 요소(아이디·이벤트)는 그대로 두고, 위치와 모양만 바꾼다.
   - 제목 한 줄 · 현재 반 배지 · 관리 버튼 묶음
   - 수업 운영 카드: 지금 열림/닫힘 + 수업 시작(초록)/종료(빨강) + 속도조절
   - 현황 숫자 카드 · 공지 버튼 차분한 색 */
(function(){
  const $ = id => document.getElementById(id);
  const css = `
  .td-badge{display:inline-block;background:#1a237e;color:#fff;border-radius:16px;padding:5px 12px;font-size:13.5px;font-weight:bold;white-space:nowrap;}
  .td-mgmt{display:inline-flex;gap:4px;align-items:center;flex-wrap:wrap;background:#f3f4f7;border:1px solid #e3e5ea;border-radius:10px;padding:4px 6px;margin-left:auto;}
  .td-mgmt .td-lab{font-size:11.5px;color:#888;margin:0 4px;}
  .td-mgmt button{padding:5px 9px!important;font-size:13px!important;border-radius:6px!important;background:#fff!important;border:1px solid #ddd!important;color:#555!important;height:auto!important;}
  .td-mgmt button:disabled{opacity:.45;cursor:default;}
  .td-mgmt #clearBtn, .td-mgmt #deleteSelectedBtn{color:#c62828!important;border-color:#f3c0c0!important;}
  .td-top button.td-plain{background:#fff!important;color:#333!important;border:1px solid #d5d8e0!important;border-radius:8px!important;height:38px;padding:0 14px!important;font-size:13.5px!important;}
  .td-top .unitListLink{height:38px;box-sizing:border-box;background:#fff!important;border:1px solid #d5d8e0!important;}
  /* 12-18 선생님 UI 기준 1: 꼭 누를 버튼만 채움 — 공지 보내기는 글을 쓰면 채움, 선택 삭제·반 초기화는 [⋯ 더 보기]에 접음 */
  #announceBtn.td-soft{background:#fff!important;color:#1565c0!important;border:2px solid #1565c0!important;}
  .td-more{display:inline-flex;gap:8px;align-items:center;flex-wrap:wrap;} .td-more.closed{display:none;}
  .td-mgmt .td-morebtn{color:#1565c0!important;border-color:#c5cae9!important;}
  .td-mgmt{gap:8px;}
  @media (pointer:coarse){ .td-top button.td-plain, .td-top .unitListLink, #announceBtn, #announceClearBtn{min-height:48px;} }
  .td-card{margin-top:10px;border:1px solid #e0e3f0;border-radius:12px;padding:10px;background:#fff;}
  .td-row{display:flex;gap:10px;align-items:stretch;flex-wrap:wrap;}
  .td-state{flex:1;min-width:280px;border:1px solid #d5d8e0;border-left:6px solid #bbb;border-radius:10px;padding:8px 14px;display:flex;flex-direction:column;justify-content:center;gap:2px;}
  .td-state .big{font-size:17px;font-weight:bold;} .td-state .big small{font-size:13px;font-weight:normal;color:#555;margin-left:4px;} .td-state .nx{font-size:13px;color:#555;}
  .td-state.open{border-left-color:#66bb6a;} .td-state.open .big{color:#1b5e20;}
  .td-state.closed{border-left-color:#e57373;} .td-state.closed .big{color:#b71c1c;}
  .td-btns{display:flex;gap:6px;align-items:stretch;}
  .td-btns button{padding:0 16px!important;font-size:14px!important;font-weight:bold;border-radius:8px!important;border-width:2px!important;border-style:solid!important;min-height:48px;}
  .td-btns #classStartBtn{background:#fff!important;color:#2e7d32!important;border-color:#66bb6a!important;}
  .td-btns #classEndBtn{background:#fff!important;color:#c62828!important;border-color:#e57373!important;}
  .td-btns #classStartBtn.active{background:#2e7d32!important;color:#fff!important;border-color:#2e7d32!important;}
  .td-btns #classEndBtn.active{background:#c62828!important;color:#fff!important;border-color:#c62828!important;}
  .td-pace{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px;border:1px solid #d5d8e0;border-radius:10px;padding:8px 12px;}
  .td-pace .td-pl{font-size:13.5px;font-weight:bold;white-space:nowrap;} .td-pace .td-ps{font-size:12.5px;color:#666;}
  .td-pace #paceTrack .pace-chip{width:38px;height:36px;border-radius:8px;font-size:14px;}
  .td-pace #paceTrack .pace-chip.selected{background:#1565c0;border-color:#1565c0;}
  .td-pace #paceClearBtn{margin-left:auto;background:#fff!important;color:#444!important;border:1px solid #d5d8e0!important;border-radius:8px!important;height:34px;padding:0 12px!important;font-size:13px!important;}
  .td-pace #paceBadge{margin:0!important;background:none!important;border:none!important;padding:0!important;color:#888!important;font-size:12.5px!important;}
  #announceBtn{background:#1565c0!important;color:#fff!important;border:none!important;border-radius:8px!important;height:38px;padding:0 14px!important;font-size:13.5px!important;}
  #announceClearBtn{background:#fff!important;color:#444!important;border:1px solid #d5d8e0!important;border-radius:8px!important;height:38px;padding:0 14px!important;font-size:13.5px!important;}
  .td-cards{gap:10px;margin-top:10px;flex-wrap:wrap;}
  .td-cards .sc{flex:1;min-width:140px;background:#fff;border:1px solid #d5d8e0;border-radius:12px;padding:8px 14px;}
  .td-cards .l{font-size:12px;color:#777;} .td-cards .v{font-size:32px;font-weight:bold;color:#1a237e;line-height:1.15;} .td-cards .v b{font-size:inherit!important;color:inherit!important;} .td-cards .v small{font-size:14px;color:#666;font-weight:normal;margin-left:3px;}

  #stagePanel{background:#fff!important;border:1px solid #d5d8e0!important;border-radius:10px!important;margin-top:8px!important;}
  #conceptReveal{background:#fff!important;color:#1565c0!important;border:2px solid #1565c0!important;border-radius:8px!important;font-weight:bold;}
  #conceptReveal.active{background:#1565c0!important;color:#fff!important;}
  #stageFree{background:#fff!important;color:#e65100!important;border:2px solid #fb8c00!important;border-radius:8px!important;font-weight:bold;}
  .stg-wait{margin-top:8px;height:34px;display:flex;align-items:center;justify-content:center;border-radius:8px;font-size:13px;background:#f3f4f7;color:#999;}
  .stg-wait.now{background:#e8f5e9;color:#2e7d32;font-weight:bold;}
  #aggPanel{background:#fff!important;border:1px solid #d5d8e0!important;color:#333!important;}
  #aggAnnounceBtn{background:#1565c0!important;color:#fff!important;border:none!important;border-radius:8px!important;}
  #aiReqBox{background:#fff!important;border:1px solid #d5d8e0!important;border-left:5px solid #9575cd!important;}

  .td-pace .td-sched{margin-left:auto;background:#fff!important;color:#5e35b1!important;border:2px solid #9575cd!important;border-radius:8px!important;height:34px;padding:0 12px!important;font-size:13px!important;font-weight:bold;}
  .td-pace #schedNow{font-size:12.5px!important;color:#5e35b1!important;}
  #aiAgg{background:#fff!important;border:1px solid #d5d8e0!important;color:#333!important;}
  .td-aion,.td-aioff{height:38px;padding:0 14px;border-radius:8px;font-weight:bold;font-size:13.5px;cursor:pointer;background:#fff;}
  .td-aion{color:#2e7d32;border:2px solid #66bb6a;} .td-aion.active{background:#2e7d32;color:#fff;border-color:#2e7d32;}
  .td-aioff{color:#c62828;border:2px solid #e57373;} .td-aioff.active{background:#c62828;color:#fff;border-color:#c62828;}
  #qScanBtn,#readyBtn{background:#fff!important;color:#333!important;border:1px solid #d5d8e0!important;border-radius:8px!important;height:38px;padding:0 14px!important;}
  .td-plainset button.pause, .td-plainset button.send{background:#fff!important;color:#333!important;border:1px solid #d5d8e0!important;border-radius:8px!important;}
  .td-plainset button.active{background:#1565c0!important;color:#fff!important;border-color:#1565c0!important;}
  /* 누를 수 있는 버튼 / 못 누르는 버튼 구분 */
  #teacherAppScreen button:not(:disabled){box-shadow:0 1px 2px rgba(0,0,0,.08);}
  #teacherAppScreen button:not(:disabled):hover{filter:brightness(.96);}
  #teacherAppScreen button:disabled{background:#f1f2f4!important;color:#aaa!important;border:1px dashed #d5d8dd!important;box-shadow:none!important;cursor:not-allowed!important;opacity:1!important;}
  .td-mgmt button:disabled{border-style:dashed!important;}
  /* 상자 종류별 왼쪽 줄: 수업 진행(파랑) · AI(보라) · 학급 합계(금색) */
  .td-pace, #stagePanel{border-left:5px solid #1565c0!important;}
  #aiReqBox, #ai22Panel, #aiAgg, #gradePanel{border-left:5px solid #7b1fa2!important;}
  #aggPanel{border-left:5px solid #f9a825!important;}
  /* AI 피드백 통과 표시 (2026-11-10): 완료했지만 AI 보완 남은 칸은 주황, 교사용 뷰 카드 표시와 번호·이름 목록 */
  .cell.done.aibad{background:#ef6c00!important;}
  .ta-ai{display:inline-block;margin-left:8px;padding:1px 8px;border-radius:10px;font-size:12px;font-weight:700;color:#fff;vertical-align:1px;}
  .ta-ai.ok{background:#2e7d32;} .ta-ai.bad{background:#ef6c00;}
  .ai-bad-list{margin-top:8px;font-size:14px;line-height:1.9;}
  .ai-bad-list b{color:#e65100;} .ai-bad-list b.ok{color:#2e7d32;} .ai-bad-list .note{color:#888;font-size:12.5px;}
  .ai-bad-list a{display:inline-block;margin-right:10px;color:#e65100;font-weight:700;text-decoration:underline;}
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // 1) 제목 한 줄: "📊 교사용 실시간 대시보드 — 5. 삼각형의 내심" → "📊 5. 삼각형의 내심 · 5반"
  const h1 = document.querySelector('header h1');
  if(h1 && !$('hdrRoom')){
    h1.textContent = h1.textContent.replace(/교사용 실시간 대시보드\s*[—-]\s*/, '');
    const sub = document.createElement('span'); sub.className = 'td-sub'; sub.style.cssText = 'font-weight:normal;opacity:.85;font-size:.8em;margin-left:6px;'; h1.appendChild(sub);
    const p = document.querySelector('header p'); if(p) p.style.display = 'none';
    const lab = $('currentRoomLabel');
    const sync = ()=>{ const t = (lab && lab.textContent || '').trim(); sub.textContent = (t && t !== '-') ? '· ' + t : ''; };
    if(lab){ new MutationObserver(sync).observe(lab, { childList:true, characterData:true, subtree:true }); sync(); }
  }


  // 0) 반 선택: 드롭다운 + [시작하기] → 반 버튼 한 번에 바로 들어가기
  (function build(tries){
    const sel = $('roomCode'), go = $('connectBtn'); if(!sel || !go || sel.tagName !== 'SELECT') return;
    const opts = [...sel.options].filter(o=> o.value); if(!opts.length){ if((tries||0) < 40) setTimeout(()=> build((tries||0)+1), 150); return; }
    let last = ''; try{ last = localStorage.getItem('td_lastRoom') || ''; }catch(e){}
    const grid = document.createElement('div'); grid.className = 'td-rooms';
    opts.forEach(o=>{ const b = document.createElement('button'); b.type = 'button'; b.textContent = o.textContent; if(o.value === last) b.classList.add('last');
      b.onclick = ()=>{ grid.querySelectorAll('button').forEach(x=> x.classList.toggle('last', x===b)); sel.value = o.value; try{ localStorage.setItem('td_lastRoom', o.value); }catch(e){} go.click(); }; grid.appendChild(b); });
    const row = sel.parentElement; row.style.display = 'none'; row.after(grid);
    const h = row.parentElement && row.parentElement.querySelector('h2, h3, .title'); if(h && /반을 선택/.test(h.textContent)) h.textContent = '들어갈 반을 누르세요';
    const cs = $('connStatus'); if(cs && /시작하기/.test(cs.textContent)) cs.textContent = '';
    const st2 = document.createElement('style'); st2.textContent = `.td-rooms{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:6px 0 4px;}
      .td-rooms button{height:46px;border-radius:10px;border:1px solid #bbdefb;background:#fff;color:#1a237e;font-size:16px;font-weight:bold;cursor:pointer;}
      .td-rooms button:hover{background:#e8eaf6;} .td-rooms button.last{background:#1a237e;color:#fff;border-color:#1a237e;}
      @media (max-width:520px){ .td-rooms{grid-template-columns:repeat(4,minmax(0,1fr));} }`;
    document.head.appendChild(st2);
  })(0);
  // 반 변경을 누르면 제목에 남은 반 이름 지우기
  { const cb = $('changeRoomBtn'); if(cb) cb.addEventListener('click', ()=> setTimeout(()=>{ const app = $('teacherAppScreen'); if(app && getComputedStyle(app).display === 'none'){ const hr = $('hdrRoom'); if(hr) hr.textContent = ''; const s1 = document.querySelector('header h1 .td-sub'); if(s1) s1.textContent = ''; } }, 300)); }
  const start = $('classStartBtn'), end = $('classEndBtn');
  const topRow = $('changeRoomBtn') && $('changeRoomBtn').parentElement;
  const custom = !!document.querySelector('.op-card');   // 2부(tpa3)처럼 이미 운영 카드가 있는 화면은 윗줄·공지만 맞춘다

  // 2) 맨 윗줄: 현재 반 배지 · 관리 버튼 묶음
  if(topRow){
    topRow.classList.add('td-top');
    const lab = $('currentRoomLabel');
    if(lab && lab.parentElement && lab.parentElement.parentElement === topRow){
      const wrap = lab.parentElement; const badge = document.createElement('span'); badge.className = 'td-badge';
      const sync = ()=>{ badge.textContent = (lab.textContent || '-').trim(); }; new MutationObserver(sync).observe(lab, { childList:true, characterData:true, subtree:true }); sync();
      wrap.style.display = 'none'; wrap.after(badge);
    }
    ['changeRoomBtn','pauseBtn'].forEach(id=>{ const b = $(id); if(b) b.classList.add('td-plain'); });
    const ids = ['anonymizeBtn','backupBtn','surveySubmitBtn','deleteSelectedBtn','clearBtn'].filter(id=> $(id) && $(id).parentElement === topRow);
    if(ids.length){
      const g = document.createElement('span'); g.className = 'td-mgmt'; g.innerHTML = '<span class="td-lab">관리</span>';
      topRow.appendChild(g); ids.forEach(id=> g.appendChild($(id)));
      const adv = ['deleteSelectedBtn','clearBtn'].filter(id=> $(id) && $(id).parentElement === g);
      if(adv.length){
        const more = document.createElement('span'); more.className = 'td-more closed'; adv.forEach(id=> more.appendChild($(id)));
        const mb = document.createElement('button'); mb.type = 'button'; mb.className = 'td-morebtn'; mb.textContent = '⋯ 더 보기'; mb.setAttribute('aria-expanded','false');
        const setOpen = o=>{ more.classList.toggle('closed', !o); mb.textContent = o ? '접기 ▴' : '⋯ 더 보기'; mb.setAttribute('aria-expanded', String(o)); };
        mb.onclick = ()=> setOpen(more.classList.contains('closed'));
        g.appendChild(mb); g.appendChild(more);
        /* 학생을 골라 '선택 삭제'가 눌릴 수 있게 되면 저절로 펼침 */
        const ds = $('deleteSelectedBtn'); if(ds) new MutationObserver(()=>{ if(!ds.disabled) setOpen(true); }).observe(ds, { attributes:true, attributeFilter:['disabled'] });
      }
      topRow.style.flexWrap = 'wrap';
    }
    const tools = topRow.querySelector('.tools');
    if(tools){ tools.classList.add('td-mgmt'); const bar = tools.querySelector('.bar'); if(bar) bar.remove(); tools.insertAdjacentHTML('afterbegin','<span class="td-lab">관리</span>'); }
  }
  // 공지는 맨 위(반·관리 줄 바로 아래)
  const annRow = $('announceInput') && $('announceInput').parentElement;
  if(annRow && topRow){ topRow.after(annRow); annRow.style.marginTop = '10px'; }
  { const ai = $('announceInput'), ab = $('announceBtn'); if(ai && ab){ const p = ()=> ab.classList.toggle('td-soft', !ai.value.trim()); ai.addEventListener('input', p); ab.addEventListener('click', ()=> setTimeout(p, 400)); p(); } }
  if(custom){ const oc = document.querySelector('.op-card'); if(oc && annRow) annRow.after(oc); }
  if(custom || !start || !end) return;

  // 3) 수업 운영 카드: 상태 + 시작/종료 + 속도조절
  const oldRow = end.parentElement;
  const card = document.createElement('div'); card.className = 'td-card';
  const row = document.createElement('div'); row.className = 'td-row';
  const state = document.createElement('div'); state.className = 'td-state';
  const btns = document.createElement('div'); btns.className = 'td-btns';
  btns.appendChild(start); btns.appendChild(end);
  row.appendChild(state); row.appendChild(btns); card.appendChild(row);
  if(annRow && topRow) annRow.after(card); else if(topRow) topRow.after(card); else oldRow.before(card); oldRow.style.display = 'none';
  if(!/\(/.test(start.textContent)) start.textContent = '▶ 수업 시작';
  if(!/\(/.test(end.textContent)) end.textContent = '⏹ 수업 종료';
  const paint = ()=>{
    const ended = end.classList.contains('active');
    state.className = 'td-state ' + (ended ? 'closed' : 'open');
    state.innerHTML = ended
      ? '<span class="big">🔒 수업 종료됨 <small>학생 화면이 잠겨 있어요</small></span><span class="nx">다시 열려면 [▶ 수업 시작]을 눌러 주세요</span>'
      : '<span class="big">🟢 지금 열림 <small>학생이 활동하고 제출할 수 있어요</small></span><span class="nx">수업이 끝나면 [⏹ 수업 종료]를 눌러 주세요</span>';
  };
  new MutationObserver(paint).observe(end, { attributes:true, attributeFilter:['class'] }); paint();

  const track = $('paceTrack');
  if(track){
    const paceRow = track.parentElement, badge = $('paceBadge'), clear = $('paceClearBtn');
    const pace = document.createElement('div'); pace.className = 'td-pace';
    pace.innerHTML = '<span class="td-pl">⏩ 속도조절</span><span class="td-ps">학생이 볼 수 있는 화면</span>';
    pace.appendChild(track); if(badge) pace.appendChild(badge); if(clear) pace.appendChild(clear);
    card.appendChild(pace); paceRow.style.display = 'none';
  }

  // ⏰ 1부: 시작·종료 예약 버튼은 운영 카드 안으로
  const sched = $('schedBtn');
  if(sched){
    const r = document.createElement('div'); r.className = 'td-pace'; r.innerHTML = '<span class="td-pl">⏰ 시작·종료 예약</span>';
    sched.textContent = '예약·학생별 열기'; sched.classList.add('td-sched');
    const now = $('schedNow'); if(now) r.appendChild(now);
    r.appendChild(sched); card.appendChild(r);
  }
  // 🤖 학생 AI: [AI 켜기]/[AI 끄기] 두 버튼 (지금 상태만 색이 꽉 참)
  const aiT = $('aiToggleBtn');
  if(aiT){
    const on = document.createElement('button'), off = document.createElement('button'); on.type = off.type = 'button';
    on.className = 'td-aion'; off.className = 'td-aioff'; on.textContent = '🤖 AI 켜기'; off.textContent = '🚫 AI 끄기';
    const isOff = ()=> aiT.classList.contains('off');
    on.onclick = ()=>{ if(isOff()) aiT.click(); }; off.onclick = ()=>{ if(!isOff()) aiT.click(); };
    const wrap = document.createElement('span'); wrap.style.cssText = 'display:inline-flex;gap:6px;margin-left:auto;'; wrap.appendChild(on); wrap.appendChild(off);
    aiT.after(wrap); aiT.style.display = 'none'; const ast = $('aiState'); if(ast) ast.style.display = 'none';
    const paintAi = ()=>{ on.classList.toggle('active', !isOff()); off.classList.toggle('active', isOff()); };
    new MutationObserver(paintAi).observe(aiT, { attributes:true, attributeFilter:['class'] }); paintAi();
  }
  // 채점 화면(tpa1) 버튼들은 흰 버튼으로
  { const g = $('aiGradeAllBtn'); const pnl = g && g.closest('.panel'); if(pnl) pnl.classList.add('td-plainset'); }
  // 수업 진행 도우미: 속도조절 바로 아래(운영 카드 안)로, 단계 카드 아래 자리 통일
  const sp = $('stagePanel');
  if(sp){
    card.appendChild(sp);
    const list = $('stageList');
    const fix = ()=>{ if(!list) return; list.querySelectorAll('.stg').forEach(box=>{
        const btn = box.querySelector('.stg-go');
        if(btn){ if(/수업 시작/.test(btn.textContent)) btn.textContent = '▶ 1단계 시작'; return; }
        if(box.querySelector('.stg-wait')) return;
        const w = document.createElement('div'); const now = box.classList.contains('now');
        w.className = 'stg-wait' + (now ? ' now' : ''); w.textContent = now ? '● 지금 진행 중' : '다음 단계 대기'; box.appendChild(w); }); };
    if(list){ new MutationObserver(fix).observe(list, { childList:true }); fix(); }
  }

  // 4) 현황 숫자 카드: "학생 수: <b>26</b>" → 카드
  const sum = $('summary');
  if(sum){
    sum.classList.add('td-cards');
    [...sum.children].forEach(d=>{
      const b = d.querySelector('b'); if(!b) return;
      const label = d.textContent.replace(b.textContent, '').replace(/[:：]\s*$/, '').replace(/[:：]/, '').trim()
        .replace(/^학생 수$/, '접속 학생').replace(/^.*완료.*$/, '완료 학생');
      const unit = /진행률|%/.test(label) ? '' : '명';
      d.className = 'sc'; d.innerHTML = '';
      const l = document.createElement('div'); l.className = 'l'; l.textContent = label;
      const v = document.createElement('div'); v.className = 'v'; v.appendChild(b);
      if(unit){ const u = document.createElement('small'); u.textContent = unit; v.appendChild(u); }
      d.appendChild(l); d.appendChild(v);
    });
  }
})();

/* 🔔 AI 피드백 기회 요청 알림 소리 (2026-11-10 선생님 요청): 요청한 학생 수가 늘면 '딩동' 한 번.
   처음 열었을 때 이미 있던 요청에는 울리지 않는다. 브라우저 규칙상 화면을 한 번이라도 누른 뒤부터 소리가 난다. */
(function(){try{
  let ctx = null, last = null;
  const unlock = ()=>{ try{ ctx = ctx || new (window.AudioContext||window.webkitAudioContext)(); if(ctx.state==='suspended') ctx.resume(); }catch(e){} };
  ['pointerdown','keydown'].forEach(t=>document.addEventListener(t, unlock, {capture:true}));
  const ding = ()=>{ try{ unlock(); if(!ctx) return; const t0 = ctx.currentTime;
    [[880,0],[660,0.22]].forEach(([f,d])=>{ const o = ctx.createOscillator(), g = ctx.createGain(); o.type='sine'; o.frequency.value=f;
      g.gain.setValueAtTime(0.0001,t0+d); g.gain.exponentialRampToValueAtTime(0.35,t0+d+0.02); g.gain.exponentialRampToValueAtTime(0.0001,t0+d+0.5);
      o.connect(g); g.connect(ctx.destination); o.start(t0+d); o.stop(t0+d+0.55); }); }catch(e){} };
  const count = ()=>{
    const a = document.getElementById('aiReqBox'); if(a){ const m = a.textContent.match(/요청한 학생\s*(\d+)\s*명/); if(m) return +m[1]; }
    const b = document.getElementById('acReqBadge'); if(b){ if(b.style.display==='none') return 0; const m = b.textContent.match(/(\d+)/); if(m) return +m[1]; }
    return null; };
  setInterval(()=>{ const n = count(); if(n===null) return; if(last!==null && n>last) ding(); last = n; }, 1500);
}catch(e){}})();
// 🏠 교사 목차로 돌아가는 버튼(2026-12-17) — thome.js
(function(){ if(window.__tHome || document.querySelector('script[src^="thome.js"]')) return; const s = document.createElement('script'); s.src = 'thome.js'; document.head.appendChild(s); })();
// ✨ 2026-12-18 사이트 공통 움직임(ui-motion.js)
(function(){ if(window.UIM || document.querySelector('script[src*="ui-motion.js"]')) return; const s = document.createElement('script'); s.src = 'ui-motion.js'; document.head.appendChild(s); })();
