/* ✨ 2026-12-18 사이트 전체 움직임·누르기 반응 (선생님 UI/UX 기준 4번 + 3번 일부)
   - 기능 코드는 건드리지 않고, 화면이 바뀌는 순간에 '반응'만 더한다. 디자인(색·모양)은 그대로.
   - sdash.js·tdash.js가 불러오고, 둘 다 안 쓰는 화면은 직접 <script src="ui-motion.js"> 를 넣는다.
   - 기기에서 '동작 줄이기'(prefers-reduced-motion)를 켜면 이 파일의 움직임과 사이트의 기존 움직임을 모두 끈다.
   - 움직임은 0.15~0.3초, 도중에 다시 누르면 지금 자리에서 바로 바뀐다(취소 가능).
   1) 버튼: 누르면 살짝 작아졌다가 튕기듯 돌아옴(scale 속성만 써서 기존 transform과 겹치지 않음)
   2) 탭: 고른 탭으로 밑줄(또는 채운 바탕)이 미끄러져 감
   3) 숫자: 점수·개수가 바뀌면 새 숫자까지 빠르게 셈
   4) 펼치기: .closed 를 붙였다 떼는 접기 상자·<details> — 보던 자리에서 펼치고, 닫으면 제목이 화면 밖이면 그 자리로
   5) 단계 이동: 다음은 오른쪽에서, 이전은 왼쪽에서 들어옴(#nextBtn·#prevBtn·#next·#prev·[data-step])
   6) 순위: UIM.flip(상자, 다시그리기함수) — 항목이 새 자리로 움직여 감(data-key 또는 첫 글자로 같은 항목을 찾음)
   7) 버튼 사이 8px: 나란히 붙은 버튼이 8px보다 가까우면 띄움
   삭제 뒤 [되돌리기]는 trash.js가 띄운다. */
(function(){
  if(window.UIM) return;
  const RM = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches:false };
  const off = ()=> RM.matches;
  const SPRING = 'cubic-bezier(.34,1.56,.64,1)', EASE = 'cubic-bezier(.2,.8,.2,1)';

  const css = `
  /* 동작 줄이기: 사이트의 모든 움직임 끄기 */
  @media (prefers-reduced-motion: reduce){
    *,*::before,*::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important;scroll-behavior:auto!important;}
  }
  /* 손가락(터치) 기기: 버튼 높이 48px 이상 */
  @media (pointer:coarse){ button, .btn, a.task-link{min-height:48px;} }
  /* ── 12-18 선생님 UI 부품 ── */
  /* 세그먼트 컨트롤: 붙은 선택지 한 줄, 고른 것만 채움(바탕이 미끄러져 감 — 탭과 같은 움직임) */
  .uim-seg{display:inline-flex!important;gap:0!important;border:2px solid #1565c0;border-radius:10px;overflow:hidden;background:#fff;vertical-align:middle;}
  .uim-seg>button{border:0!important;border-radius:0!important;margin:0!important;min-height:44px;}
  .uim-seg>button+button{border-left:1px solid #90caf9!important;}
  @media (pointer:coarse){ .uim-seg>button{min-height:48px;} }
  /* 토글 스위치: 켜짐=파랑·동그라미 오른쪽 / 꺼짐=회색·왼쪽 */
  input.uim-sw{-webkit-appearance:none;appearance:none;width:52px;height:30px;border-radius:15px;background:#b0bec5;position:relative;vertical-align:middle;cursor:pointer;margin:0 8px 0 0;flex:0 0 auto;transition:background .2s;}
  input.uim-sw::before{content:'';position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .22s cubic-bezier(.34,1.56,.64,1);}
  input.uim-sw:checked{background:#1565c0;} input.uim-sw:checked::before{transform:translateX(22px);}
  input.uim-sw:focus-visible{outline:3px solid #90caf9;outline-offset:2px;}
  label.uim-swl{display:inline-flex!important;align-items:center;min-height:48px;cursor:pointer;}
  /* 슬라이더: 손잡이 28px + 값 말풍선 */
  input[type=range]{min-height:36px;}
  input[type=range]::-webkit-slider-thumb{width:28px;height:28px;}
  input[type=range]::-moz-range-thumb{width:28px;height:28px;}
  .uim-tip{position:fixed;z-index:99998;transform:translate(-50%,-100%);background:#1a237e;color:#fff;font-weight:bold;font-size:15px;border-radius:8px;padding:4px 10px;pointer-events:none;white-space:nowrap;}
  .uim-tip::after{content:'';position:absolute;left:50%;bottom:-6px;margin-left:-6px;border:6px solid transparent;border-bottom:0;border-top-color:#1a237e;}
  /* 프로그레스 바: 부드럽게 늘어나기 + % */
  .progress-fill{transition:width .3s cubic-bezier(.2,.8,.2,1)!important;}
  .uim-pct{margin-left:8px;font-weight:bold;font-variant-numeric:tabular-nums;opacity:.9;}
  /* 스켈레톤: 불러오는 동안 회색 뼈대 + 은은한 반짝임 */
  .uim-skel{display:flex;flex-direction:column;gap:16px;padding:8px 0;}
  .uim-skel .sk-card{background:#fff;border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:8px;box-shadow:0 1px 3px rgba(0,0,0,.06);}
  .uim-skel .sk{height:14px;border-radius:7px;background:linear-gradient(90deg,#eceff1 0%,#f7f9fa 40%,#eceff1 80%);background-size:300% 100%;animation:uimShine 1.4s ease-in-out infinite;}
  .uim-skel .sk.t{height:20px;width:45%;} .uim-skel .sk.s{width:70%;}
  @keyframes uimShine{0%{background-position:100% 0}100%{background-position:0 0}}
  .uim-skel .sk-txt{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);}
  /* 로딩 바 줄무늬(2026-12-29, Harrison 외 CHI 2010): 차는 방향과 반대(왼쪽)로 흐름. 색은 바의 background-color 그대로, 위에 흰 줄만 얹는다.
     끝을 아는 바 = UIM.stripe(바).set(실제 진행률 0~1) / 끝을 모르는 바 = <div class="uim-load"><i></i></div>(같은 속도, % 없음). 동작 줄이기면 멈춘 줄무늬만. */
  .uim-stripe,.uim-load>i{background-image:linear-gradient(45deg,rgba(255,255,255,.38) 25%,transparent 25% 50%,rgba(255,255,255,.38) 50% 75%,transparent 75%)!important;background-size:20px 20px!important;}
  .uim-load{width:min(320px,70%);height:10px;border-radius:6px;overflow:hidden;background:rgba(205,214,244,.2);}
  .uim-load>i{display:block;height:100%;background-color:#7b1fa2;animation:uimBack .34s linear infinite;}
  @keyframes uimBack{from{background-position:0 0}to{background-position:-20px 0}}
  /* 롱 프레스: 1초 꾹 — 누르는 동안 빨갛게 차오름 */
  .uim-lp{position:relative;overflow:hidden;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none;touch-action:manipulation;}
  .uim-lp .uim-lpfill{position:absolute;left:0;top:0;bottom:0;width:0;background:rgba(229,57,53,.28);pointer-events:none;}
  .uim-lp .uim-lpk{font-size:.78em;font-weight:normal;opacity:.75;margin-left:4px;}
    .uim-ghost{position:absolute;pointer-events:none;z-index:5;box-sizing:border-box;}
  .uim-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;display:flex;align-items:center;gap:16px;
    background:#263238;color:#fff;border-radius:12px;padding:8px 8px 8px 24px;font-size:15px;font-weight:bold;box-shadow:0 8px 24px rgba(0,0,0,.25);max-width:calc(100vw - 32px);}
  .uim-toast button{min-height:48px;padding:0 16px;border-radius:8px;border:2px solid #90caf9;background:transparent;color:#90caf9;font-weight:bold;font-size:15px;cursor:pointer;font-family:inherit;}
  .uim-toast .uim-bar{position:absolute;left:12px;right:12px;bottom:4px;height:3px;border-radius:2px;background:#90caf9;transform-origin:left;}
  `;
  const st = document.createElement('style'); st.id = 'uim-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);

  const anim = (el, kf, opt)=>{ if(off() || !el.animate) return null; try{ return el.animate(kf, opt); }catch(e){ return null; } };

  /* 1) 버튼 누르기 반응 ------------------------------------------------------------ */
  const PRESS = 'button, .btn, [role="button"], a.task-link, .class-btn, summary, .chapter-title.toggle, .task-card, a.card';
  let pressed = null;
  const release = ()=>{ if(!pressed) return; const el = pressed; pressed = null;
    const back = ()=>{ const a = el._uimA; const from = a ? getComputedStyle(el).scale : '0.96'; if(a) a.cancel();
      el._uimA = anim(el, [{ scale: (!from || from === 'none') ? '0.96' : from }, { scale:'1' }], { duration:260, easing:SPRING }); };
    /* 아주 짧게 톡 눌러도 작아지는 게 보이도록, 눌림이 끝난 뒤 튕겨 돌아온다 */
    const a = el._uimA; if(a && a.playState === 'running'){ a.onfinish = back; } else back(); };
  document.addEventListener('pointerdown', e=>{
    const el = e.target.closest && e.target.closest(PRESS); if(!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
    if(el.closest('[data-uim-off]')) return;
    release(); pressed = el; if(el._uimA) el._uimA.cancel();
    el._uimA = anim(el, [{ scale:'1' }, { scale:'0.96' }], { duration:110, easing:'ease-out', fill:'forwards' });
  }, { passive:true, capture:true });
  ['pointerup','pointercancel','dragstart'].forEach(t=> document.addEventListener(t, release, { passive:true, capture:true }));

  /* 2) 탭 밑줄·바탕 미끄러지기 --------------------------------------------------- */
  const TABBOX = '.tab-bar, .tabs, .ptabs, .ttabs, .ctabs, .sm-tabs, .step-tabs, .range-tabs, #pgBar, #ftab, [data-tabs]';
  const ON = ['active','on','sel','selected','cur'];
  const isOn = b=> ON.some(c=> b.classList.contains(c));
  const tabsOf = box=> [...box.children].filter(c=> c.matches('button, a, .tab, .tab-btn, .rtab, .sm-tab, .fx-tab'));
  const pathOf = el=>{ if(el.id) return '#' + CSS.escape(el.id); const p = el.parentElement; return p ? pathOf(p) + ' > ' + el.tagName.toLowerCase() + ':nth-child(' + ([...p.children].indexOf(el) + 1) + ')' : ''; };
  document.addEventListener('pointerdown', e=>{
    const t = e.target.closest && e.target.closest('button, a, .tab, .tab-btn, .rtab, .sm-tab, .fx-tab'); if(!t || off()) return;
    const box = t.parentElement; if(!box || !(box.matches(TABBOX) || /(^|\s)(rtab|sm-tab|fx-tab|tab)(\s|$)/.test(t.className))) return;
    const old = tabsOf(box).find(isOn); if(!old || old === t) return;
    const r = old.getBoundingClientRect(), cs = getComputedStyle(old);
    const under = cs.backgroundColor === 'rgba(0, 0, 0, 0)' || cs.backgroundColor === 'transparent';
    const rec = { r, under, bg: cs.backgroundColor, bc: cs.borderBottomColor, bw: parseFloat(cs.borderBottomWidth) || 3, rad: cs.borderRadius, path: pathOf(box), idx: [...box.children].indexOf(t) };
    const go = ()=>{
      let b2 = box.isConnected ? box : document.querySelector(rec.path); if(!b2) return;
      const nt = tabsOf(b2).find(isOn); if(!nt) return;
      const n = nt.getBoundingClientRect(); if(Math.abs(n.left - r.left) < 2 && Math.abs(n.top - r.top) < 2) return;
      const g = document.createElement('div'); g.className = 'uim-ghost'; const sx = scrollX, sy = scrollY;
      if(rec.under){ g.style.cssText += `left:${r.left+sx}px;top:${r.bottom+sy-rec.bw}px;width:${r.width}px;height:${rec.bw}px;background:${rec.bc};border-radius:2px;`; }
      else { g.style.cssText += `left:${r.left+sx}px;top:${r.top+sy}px;width:${r.width}px;height:${r.height}px;background:${rec.bg};border-radius:${rec.rad};`; }
      document.body.appendChild(g);
      const dx = n.left - r.left, dy = (rec.under ? n.bottom - r.bottom : n.top - r.top), s = n.width / (r.width || 1);
      const prev = nt.style.transition; nt.style.transition = 'none';
      const a = g.animate([{ transform:'translate(0,0) scaleX(1)', transformOrigin:'left' }, { transform:`translate(${dx}px,${dy}px) scaleX(${s})`, transformOrigin:'left' }], { duration:240, easing:EASE });
      const hold = rec.under ? nt.animate([{ borderBottomColor:'transparent' }, { borderBottomColor:'transparent' }], { duration:240 }) : null;
      if(!rec.under) g.animate([{ opacity:.85 }, { opacity:.85, offset:.7 }, { opacity:0 }], { duration:240 });
      a.onfinish = a.oncancel = ()=>{ g.remove(); nt.style.transition = prev; };
      g.addEventListener('pointerdown', ()=>{ a.cancel(); if(hold) hold.cancel(); });
    };
    setTimeout(()=> requestAnimationFrame(go), 0);
  }, { passive:true, capture:true });

  /* 3) 숫자 카운트 -------------------------------------------------------------- */
  const NUM = /^(\D{0,12}?)(-?\d{1,3}(?:,\d{3})*|-?\d{1,7})(\D{0,8})$/;
  const leafNum = el=>{ if(el.children.length || /^(INPUT|TEXTAREA|SELECT|OPTION|SCRIPT|STYLE)$/.test(el.tagName)) return null; const t = el.textContent; if(t.length > 24) return null; const m = t.match(NUM); return m ? m : null; };
  const runCount = (el, from, m)=>{
    const to = +m[2].replace(/,/g,''); if(!isFinite(from) || Math.abs(to - from) < 2 || off()) return;
    if(el.closest('[data-uim-nocount], [contenteditable="true"]')) return;
    const comma = m[2].includes(','), fmt = v=> comma ? v.toLocaleString('en-US') : String(v);
    const t0 = performance.now(), dur = Math.min(300, 150 + Math.abs(to - from) * 6), final = el.textContent;
    cancelAnimationFrame(el._uimRaf); el._uimSkip = el.textContent;
    const step = now=>{ if(el.textContent !== el._uimSkip) return; /* 그사이 화면이 새 값을 넣음 → 그쪽이 다시 셈 */
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      const txt = k >= 1 ? final : m[1] + fmt(Math.round(from + (to - from) * e)) + m[3];
      el._uimSkip = txt; if(el.textContent !== txt) el.textContent = txt;
      if(k < 1) el._uimRaf = requestAnimationFrame(step); };
    el._uimRaf = requestAnimationFrame(step);
  };
  const numOf = el=>{ const m = leafNum(el); return m ? +m[2].replace(/,/g,'') : NaN; };
  const sig = el=>{ const m = leafNum(el); return m ? el.tagName + '|' + el.className + '|' + m[1] + '|' + m[3] : null; };
  const leaves = root=>{ const out = []; if(root.nodeType !== 1) return out; if(leafNum(root)) out.push(root);
    const it = root.querySelectorAll ? root.querySelectorAll('span,b,strong,div,td,small,em,i,p,h1,h2,h3,h4,label') : [];
    for(const x of it){ if(out.length > 80) break; if(leafNum(x)) out.push(x); } return out; };

  /* 4) 펼치기·접기 -------------------------------------------------------------- */
  /* .closed가 붙으면 숨는 상자만 움직인다(교사 화면 '닫힘' 표시처럼 숨지 않는 .closed는 그대로) */
  let HIDE = null;
  const hideSels = ()=>{ if(HIDE) return HIDE; HIDE = [];
    for(const sh of document.styleSheets){ let rs; try{ rs = sh.cssRules; }catch(e){ continue; }
      for(const r of rs || []){ if(r.selectorText && /\.closed\b/.test(r.selectorText) && r.style && r.style.display === 'none')
        r.selectorText.split(',').forEach(x=>{ if(/\.closed\b/.test(x)) HIDE.push(x.trim().replace(/\.closed\b/g,'') || '*'); }); } }
    return HIDE; };
  const hidesWhenClosed = el=> hideSels().some(sel=>{ try{ return el.matches(sel); }catch(e){ return false; } });
  const openAnim = el=>{ if(off()) return; const old = el._uimF; let from = 0; if(old){ from = el.getBoundingClientRect().height; old.cancel(); }
    const h = el.scrollHeight; if(!h) return;
    el._uimF = el.animate([{ height: from + 'px', opacity: from ? 1 : 0, overflow:'hidden' }, { height: h + 'px', opacity: 1, overflow:'hidden' }], { duration:220, easing:EASE });
    el._uimF.onfinish = ()=>{ el._uimF = null; }; };
  const closeAnim = (el, disp)=>{ if(off()) return; const head = el.previousElementSibling;
    const old = el._uimF; el.style.display = disp; const h = el.getBoundingClientRect().height; if(old) old.cancel();
    const headTop = head ? head.getBoundingClientRect().top : 0;
    el._uimF = el.animate([{ height: h + 'px', opacity: 1, overflow:'hidden' }, { height: '0px', opacity: 0, overflow:'hidden' }], { duration:200, easing:EASE });
    el._uimF.onfinish = el._uimF.oncancel = ()=>{ el.style.display = ''; el._uimF = null; };
    /* 닫으면 같은 자리로: 제목이 화면 위로 나가 있으면 제목이 보이게 */
    if(head && headTop < 0) head.scrollIntoView({ block:'nearest', behavior: off() ? 'auto' : 'smooth' });
  };

  /* <details>: 눌러서 열고 닫을 때 움직이기(도중에 다시 누르면 바로 반대로) */
  document.addEventListener('click', e=>{
    const sm = e.target.closest && e.target.closest('details > summary'); if(!sm || off()) return;
    const d = sm.parentElement; const body = [...d.children].filter(c=> c !== sm);
    if(!body.length) return;
    e.preventDefault();
    const wrap = d; const sH = sm.getBoundingClientRect().height;
    if(d._uimD) d._uimD.cancel();
    const start = d.getBoundingClientRect().height;
    if(!d.open || d._uimClosing){ d._uimClosing = false; d.open = true; const end = d.scrollHeight;
      d._uimD = d.animate([{ height:start+'px', overflow:'hidden' }, { height:end+'px', overflow:'hidden' }], { duration:220, easing:EASE }); d._uimD.onfinish = ()=>{ d._uimD = null; }; }
    else { d._uimClosing = true;
      d._uimD = d.animate([{ height:start+'px', overflow:'hidden' }, { height:sH+'px', overflow:'hidden' }], { duration:200, easing:EASE });
      d._uimD.onfinish = ()=>{ d.open = false; d._uimClosing = false; d._uimD = null; if(sm.getBoundingClientRect().top < 0) sm.scrollIntoView({ block:'nearest' }); };
      d._uimD.oncancel = ()=>{ d._uimD = null; }; }
  }, true);

  /* 5) 단계 이동 방향 ----------------------------------------------------------- */
  const STEP_AREA = ['[data-step-area]', '#taskContainer', '#view', '.wrap', 'main'];
  document.addEventListener('click', e=>{
    const b = e.target.closest && e.target.closest('#nextBtn, #prevBtn, #next, #prev, [data-step]'); if(!b || b.disabled || off()) return;
    slideIn((b.dataset.step === 'prev' || /prev/i.test(b.id)) ? -1 : 1);
  }, true);
  function slideIn(dir){
    setTimeout(()=> requestAnimationFrame(()=>{
      const area = STEP_AREA.map(s=> document.querySelector(s)).find(Boolean); if(!area) return;
      if(area._uimS) area._uimS.cancel();
      area._uimS = area.animate([{ transform:`translateX(${dir * 32}px)`, opacity:0 }, { transform:'translateX(0)', opacity:1 }], { duration:240, easing:EASE });
    }), 0);
  }
  /* ← → 방향키로 넘기는 화면(방탈출 TV 안내 등) */
  document.addEventListener('keydown', e=>{
    if(off() || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return;
    const b = document.querySelector(e.key === 'ArrowRight' ? '#next, #nextBtn' : '#prev, #prevBtn'); if(!b || b.disabled || !document.querySelector('[data-step-area]')) return;
    slideIn(e.key === 'ArrowRight' ? 1 : -1);
  }, true);

  /* 6) 순위·정렬이 바뀔 때 새 자리로 움직이기 --------------------------------------- */
  const keyOf = el=> el.dataset.key || (el.textContent || '').trim().replace(/\d+/g,'#').slice(0, 24);
  function flip(box, render){
    if(!box || off()){ render && render(); return; }
    const before = new Map(); [...box.children].forEach(c=>{ const k = c.dataset.key || (c.textContent||'').trim().slice(0, 24); before.set(k, c.getBoundingClientRect()); });
    render && render();
    [...box.children].forEach(c=>{ const k = c.dataset.key || (c.textContent||'').trim().slice(0, 24); const r0 = before.get(k); if(!r0) return;
      const r1 = c.getBoundingClientRect(), dx = r0.left - r1.left, dy = r0.top - r1.top; if(Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      c.animate([{ transform:`translate(${dx}px,${dy}px)` }, { transform:'translate(0,0)' }], { duration:300, easing:EASE }); });
  }
  /* data-flip 상자는 다시 그려질 때 자동으로: 마지막 자리를 기억해 두었다가 움직인다 */
  const flipMem = new WeakMap();
  const items = box=>{ const k = box.querySelectorAll('[data-key]'); return k.length ? [...k] : [...box.children]; };
  const remember = box=>{ const m = new Map(), bt = box.getBoundingClientRect().top; items(box).forEach(c=> m.set(c.dataset.key || keyOf(c), c.getBoundingClientRect().top - bt)); flipMem.set(box, m); };
  const flipAfter = box=>{ const m = flipMem.get(box); const bt = box.getBoundingClientRect().top;
    if(m && !off()) items(box).forEach(c=>{ const t0 = m.get(c.dataset.key || keyOf(c)); if(t0 == null) return; const dy = t0 - (c.getBoundingClientRect().top - bt); if(Math.abs(dy) > 1) c.animate([{ transform:`translateY(${dy}px)` }, { transform:'none' }], { duration:300, easing:EASE }); });
    remember(box); };

  /* 7) 나란히 붙은 버튼 사이 8px -------------------------------------------------- */
  const gapFix = root=>{
    (root.querySelectorAll ? root.querySelectorAll('button + button, .btn + .btn, button + .btn, .btn + button') : []).forEach(b=>{
      if(b._uimG || b.closest('.uim-seg, [data-uim-nogap]')) return; /* data-uim-nogap: 누를 때마다 다시 그리는 게임 판·카드(12-28 카드 들썩임) */ const a = b.previousElementSibling; if(!a || !b.offsetParent || !a.offsetParent) return;
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      if(!ra.width || !rb.width) return;
      const same = Math.abs(ra.top - rb.top) < ra.height / 2 && rb.left >= ra.right - 1;
      const gap = rb.left - ra.right;
      if(same && gap >= 0 && gap < 7.5){ b._uimG = 1; const ml = parseFloat(getComputedStyle(b).marginLeft) || 0; b.style.marginLeft = (ml + 8 - gap) + 'px'; }
    });
  };

  /* ===== 12-18 선생님 UI 부품 ===== */
  /* 토글 스위치: 켜고 끄는 설정 체크박스(정해 둔 것 + data-switch) */
  const SWITCH_IDS = ['rpShowDone','fAll','fHid','regradeAllChk','acShowFb','incDoing'];
  const paintSwitch = ()=>{ document.querySelectorAll(SWITCH_IDS.map(i=> '#'+i).join(',') + ', input[type=checkbox][data-switch]').forEach(c=>{ if(c.classList.contains('uim-sw')) return; c.classList.add('uim-sw'); const l = c.closest('label'); if(l) l.classList.add('uim-swl'); }); };

  /* 슬라이더 말풍선: 끄는 동안 손잡이 위에 지금 값 */
  let tip = null;
  const showTip = r=>{ if(!tip){ tip = document.createElement('div'); tip.className = 'uim-tip'; document.body.appendChild(tip); }
    const b = r.getBoundingClientRect(), min = +r.min || 0, max = +(r.max || 100), k = (r.value - min) / ((max - min) || 1);
    tip.textContent = r.dataset.unit ? r.value + r.dataset.unit : r.value; tip.style.left = (b.left + 14 + k * (b.width - 28)) + 'px'; tip.style.top = (b.top - 8) + 'px'; tip.style.display = ''; };
  const hideTip = ()=>{ if(tip) tip.style.display = 'none'; };
  document.addEventListener('input', e=>{ if(e.target && e.target.type === 'range') showTip(e.target); }, true);
  document.addEventListener('pointerdown', e=>{ if(e.target && e.target.type === 'range') showTip(e.target); }, true);
  ['pointerup','pointercancel','change'].forEach(t=> document.addEventListener(t, e=>{ if(e.target && e.target.type === 'range') setTimeout(hideTip, t === 'change' ? 700 : 600); }, true));

  /* 프로그레스 바 %: .progress-row 안 막대 폭을 % 숫자로(바뀌면 숫자도 셈) */
  const paintPct = ()=>{ document.querySelectorAll('.progress-fill').forEach(f=>{ const w = parseFloat(f.style.width); if(isNaN(w)) return;
    const row = f.closest('.progress-row') || f.parentElement.parentElement; if(!row) return;
    let p = row.querySelector('.uim-pct'); const txt = row.querySelector('.progress-text') || row.lastElementChild;
    if(!p){ p = document.createElement('span'); p.className = 'uim-pct'; (txt && txt !== f.parentElement ? txt : row).after ? (txt && txt !== f.parentElement ? txt.after(p) : row.appendChild(p)) : row.appendChild(p); }
    const v = Math.round(w) + '%'; if(p.textContent !== v) p.textContent = v; }); };

  /* 성공하면 짧게 튀기: '미완료'가 '완료'로 바뀌는 순간 */
  const pop = el=> anim(el, [{ scale:'1' }, { scale:'1.25' }, { scale:'1' }], { duration:260, easing:SPRING });

  /* 스켈레톤: '불러오는 중…'만 있는 넓은 상자를 회색 뼈대로(화면이 내용을 넣으면 저절로 사라짐) */
  const SK_RE = /^\s*(⏳\s*)?불러오는 중/;
  const skelOne = el=>{ if(el.dataset.uimSk || el.children.length || !SK_RE.test(el.textContent)) return; if(el.closest('button, .uim-skel, td, select, label')) return;
    if(el.getBoundingClientRect().width < 200) return;
    el.dataset.uimSk = '1'; const t = el.textContent.trim();
    const card = ()=> '<div class="sk-card"><div class="sk t"></div><div class="sk"></div><div class="sk s"></div></div>';
    el.innerHTML = '<div class="uim-skel" role="status" aria-label="' + t + '"><span class="sk-txt">' + t + '</span>' + card() + card() + card() + '</div>'; };
  const skel = root=>{ (root.querySelectorAll ? root.querySelectorAll('div, p') : []).forEach(skelOne); if(root.matches && root.matches('div, p')) skelOne(root); };

  /* 롱 프레스: 되돌리기 어려운 버튼(삭제·초기화)은 1초 꾹 눌러야 실행 — 확인창 대신(12-18 선생님 가) */
  const LP_RE = /(삭제|초기화|모두 지우기|기록 지우기)/;
  const STUDENT_PAGE = /\/student[^/]*\.html$/.test(location.pathname);   /* 학생 그림 지우기 등은 그대로 */
  const isDanger = b=> !STUDENT_PAGE && b && b.tagName === 'BUTTON' && !b.closest('[data-nolong]') && (b.hasAttribute('data-longpress') || b.id === 'deleteSelectedBtn' || b.id === 'clearBtn' || LP_RE.test(b.textContent || ''));
  let lpAt = 0, lp = null;
  const markLp = root=>{ (root.querySelectorAll ? root.querySelectorAll('button') : []).forEach(b=>{ if(b.dataset.uimLp || !isDanger(b)) return; b.dataset.uimLp = '1'; b.classList.add('uim-lp'); if(!b.title) b.title = '1초 동안 꾹 눌러야 실행돼요'; }); };
  const lpCancel = ()=>{ if(!lp) return; clearTimeout(lp.t); if(lp.a) lp.a.cancel(); if(lp.f) lp.f.remove(); lp = null; };
  document.addEventListener('pointerdown', e=>{
    const b = e.target.closest && e.target.closest('button'); if(!isDanger(b) || b.disabled) return;
    lpCancel(); markLp(b.parentElement || document);
    const f = document.createElement('span'); f.className = 'uim-lpfill'; b.appendChild(f);
    const a = f.animate([{ width:'0%' }, { width:'100%' }], { duration:1000, easing:'linear', fill:'forwards' });
    lp = { b, f, a, done:false, t: setTimeout(()=>{ if(!lp || lp.b !== b) return; lp.done = true; lpAt = Date.now(); b._uimLpOK = true;
      if(navigator.vibrate) try{ navigator.vibrate(30); }catch(_){ }
      const fx = f; setTimeout(()=> fx.remove(), 150); lp = null;
      b.click();
      setTimeout(()=>{ if(!document.querySelector('.uim-toast') && Date.now() - lpAlert > 3000) toast('✓ ' + (b.textContent || '').replace(/[\s·]+/g,' ').replace(/\(\d+\)/,'').trim() + ' — 실행했어요', null, null, 2500); }, 1500);
    }, 1000) };
  }, true);
  ['pointerup','pointercancel','pointerleave'].forEach(t=> document.addEventListener(t, e=>{ if(!lp) return; if(t === 'pointerleave' && e.target !== lp.b) return; const b = lp.b; lpCancel(); b._uimShort = Date.now(); }, true));
  document.addEventListener('contextmenu', e=>{ if(isDanger(e.target.closest && e.target.closest('button'))) e.preventDefault(); }, true);
  document.addEventListener('click', e=>{
    const b = e.target.closest && e.target.closest('button'); if(!isDanger(b)) return;
    if(b._uimLpOK){ b._uimLpOK = false; return; }           /* 1초 다 누른 뒤의 실행 */
    if(e.detail === 0 && !b._uimShort) return;               /* 키보드(Enter)는 원래대로 확인창 */
    e.preventDefault(); e.stopImmediatePropagation();
    if(Date.now() - lpAt < 1500) return;                     /* 꾹 누른 뒤 손 뗄 때 생기는 클릭은 조용히 무시 */
    b._uimShort = 0;
    toast('✋ 실수를 막으려고 1초 동안 꾹 눌러야 실행돼요', null, null, 2200);
    anim(b, [{ translate:'0' }, { translate:'-4px' }, { translate:'4px' }, { translate:'0' }], { duration:220 });
  }, true);
  /* 꾹 누른 직후의 확인창은 묻지 않고 '예'로(롱 프레스가 확인을 대신함) */
  let lpAlert = 0; const oAlert = window.alert.bind(window); window.alert = function(m){ if(Date.now() - lpAt < 4000) lpAlert = Date.now(); return oAlert(m); };   /* 실패 알림이 뜨면 '실행했어요'를 띄우지 않음 */
  const oConfirm = window.confirm.bind(window);
  window.confirm = function(m){ if(Date.now() - lpAt < 4000) return true; return oConfirm(m); };

  /* 마그네틱 버튼: 마우스(정밀 포인터)에서만, data-magnet 버튼이 가까운 커서 쪽으로 살짝 끌려옴 */
  const FINE = window.matchMedia ? matchMedia('(hover:hover) and (pointer:fine)') : { matches:false };
  document.addEventListener('pointermove', e=>{
    if(off() || !FINE.matches || e.pointerType !== 'mouse') return;
    document.querySelectorAll('[data-magnet]').forEach(b=>{ if(!b.offsetParent || b.disabled){ b.style.translate = ''; return; }
      const r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = e.clientX - cx, dy = e.clientY - cy;
      const reach = Math.max(r.width, r.height) / 2 + 40, d = Math.hypot(dx, dy);
      if(d < reach){ const k = (1 - d / reach) * 0.18; b.style.transition = 'translate .15s ease-out'; b.style.translate = (dx * k).toFixed(1) + 'px ' + (dy * k).toFixed(1) + 'px'; }
      else if(b.style.translate){ b.style.transition = 'translate .3s cubic-bezier(.34,1.56,.64,1)'; b.style.translate = ''; } });
  }, { passive:true });

  /* 화면 바뀜 지켜보기 ---------------------------------------------------------- */
  let gapT = null;
  const mo = new MutationObserver(recs=>{
    for(const r of recs){
      if(r.type === 'attributes'){
        const el = r.target;
        if(r.attributeName === 'class'){
          if(el.classList.contains('badge') && /(^|\s)pending(\s|$)/.test(r.oldValue || '') && !el.classList.contains('pending')) pop(el);
          const was = (r.oldValue || '').split(/\s+/).includes('closed'), now = el.classList.contains('closed');
          if(was !== now && hidesWhenClosed(el)){
            if(!now){ el.dataset.uimDisp = getComputedStyle(el).display; openAnim(el); }
            else if(getComputedStyle(el).display === 'none'){
              /* 숨기 전 모양(flex 등)을 빈 복제로 알아냄 */
              let d = el.dataset.uimDisp; if(!d && el.parentNode){ const c = el.cloneNode(false); c.classList.remove('closed'); c.style.visibility = 'hidden'; el.parentNode.insertBefore(c, el); d = getComputedStyle(c).display; c.remove(); }
              closeAnim(el, d && d !== 'none' ? d : 'block');
            }
          }
        }
        continue;
      }
      if(r.type === 'characterData'){ const el = r.target.parentElement; if(!el || el._uimSkip === el.textContent) continue;
        const m = leafNum(el); if(m && r.oldValue != null){ const om = r.oldValue.match(NUM); if(om && om[1] === m[1] && om[3] === m[3]) runCount(el, +om[2].replace(/,/g,''), m); } continue; }
      if(r.type === 'childList'){
        const t = r.target;
        if(t.nodeType === 1 && t._uimSkip != null && t.textContent === t._uimSkip) continue;
        /* 글자만 바뀐 경우(textContent = …) */
        if(t.nodeType === 1 && r.removedNodes.length === 1 && r.addedNodes.length <= 1 && r.removedNodes[0].nodeType === 3){
          const m = leafNum(t), om = (r.removedNodes[0].textContent || '').match(NUM);
          if(m && om && om[1] === m[1] && om[3] === m[3]) runCount(t, +om[2].replace(/,/g,''), m);
          continue;
        }
        /* innerHTML로 다시 그린 경우: 같은 모양 자리의 숫자끼리 짝지어 셈 */
        if(r.removedNodes.length && r.addedNodes.length && !off()){
          const olds = [], news = [];
          r.removedNodes.forEach(n=> leaves(n).forEach(x=> olds.push(x)));
          r.addedNodes.forEach(n=> leaves(n).forEach(x=> news.push(x)));
          if(olds.length && olds.length === news.length && olds.length <= 80){
            for(let i = 0; i < news.length; i++){ if(sig(olds[i]) === sig(news[i])){ const m = leafNum(news[i]); runCount(news[i], numOf(olds[i]), m); } }
          }
        }
        if(t.nodeType === 1 && t.closest){ const fb = t.closest('[data-flip]'); if(fb) flipAfter(fb); }
      }
    }
    for(const r of recs){ if(r.type === 'childList') r.addedNodes.forEach(n=>{ if(n.nodeType === 1){ skel(n); markLp(n); } }); else if(r.type === 'characterData' && r.target.parentElement) skelOne(r.target.parentElement); }
    clearTimeout(gapT); gapT = setTimeout(()=>{ gapFix(document.body); paintSwitch(); paintPct(); }, 120);
  });
  const start = ()=>{
    mo.observe(document.body, { subtree:true, childList:true, characterData:true, characterDataOldValue:true, attributes:true, attributeFilter:['class','style'], attributeOldValue:true });
    skel(document.body); markLp(document); paintSwitch(); paintPct();
    document.querySelectorAll('[data-flip]').forEach(remember);
    gapFix(document.body);
  };
  if(document.body) start(); else document.addEventListener('DOMContentLoaded', start);

  /* 되돌리기 알림(삭제 뒤 몇 초) — trash.js가 부른다 */
  function toast(msg, undoLabel, onUndo, ms){
    ms = ms || 6000; document.querySelectorAll('.uim-toast').forEach(x=> x.remove());
    const t = document.createElement('div'); t.className = 'uim-toast'; t.setAttribute('role','status');
    const s = document.createElement('span'); s.textContent = msg; t.appendChild(s);
    let done = false; const close = ()=>{ if(done) return; done = true; const a = anim(t, [{ opacity:1, transform:'translate(-50%,0)' }, { opacity:0, transform:'translate(-50%,16px)' }], { duration:180 }); if(a) a.onfinish = ()=> t.remove(); else t.remove(); };
    if(onUndo){ const b = document.createElement('button'); b.textContent = undoLabel || '↶ 되돌리기';
      b.onclick = async ()=>{ b.disabled = true; b.textContent = '되돌리는 중…'; try{ const r = await onUndo(); s.textContent = (r && r.msg) || '되돌렸어요'; b.remove(); setTimeout(close, 1600); }catch(e){ s.textContent = '되돌리지 못했어요: ' + (e.message || e); b.remove(); setTimeout(close, 3000); } };
      t.appendChild(b); }
    const bar = document.createElement('div'); bar.className = 'uim-bar'; t.appendChild(bar);
    document.body.appendChild(t);
    anim(t, [{ opacity:0, transform:'translate(-50%,16px)' }, { opacity:1, transform:'translate(-50%,0)' }], { duration:200, easing:EASE });
    const ba = anim(bar, [{ transform:'scaleX(1)' }, { transform:'scaleX(0)' }], { duration:ms, easing:'linear', fill:'forwards' });
    let timer = setTimeout(close, ms);
    t.addEventListener('pointerenter', ()=>{ clearTimeout(timer); if(ba) ba.pause(); });
    t.addEventListener('pointerleave', ()=>{ timer = setTimeout(close, 2500); if(ba) ba.play(); });
    return { close };
  }

  /* 끝을 아는 로딩 바: 처음 빠르게(4배) → 끝으로 갈수록 느리게(1배). 속도만 바꾸고 바 길이·숫자는 건드리지 않는다. */
  function stripe(el){
    el.classList.add('uim-stripe');
    const a = anim(el, [{ backgroundPosition:'0 0' }, { backgroundPosition:'-20px 0' }], { duration:667, iterations:Infinity });
    const set = p=>{ if(a) a.playbackRate = 4 - 3 * Math.min(1, Math.max(0, p || 0)); };
    set(0);
    return { set, stop(){ if(a) a.cancel(); el.classList.remove('uim-stripe'); } };
  }

  window.UIM = { flip, toast, off, stripe };
})();
