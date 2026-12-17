/* 🏠 교사 활동 화면 → 교사 목차(2026-12-17 선생님 요청)
   학생 활동 화면처럼 머리 왼쪽에 🏠 버튼. 누르면 지금 보고 있는 반을 고른 채로 교사 목차(mgmt)로 돌아간다.
   tdash.js가 불러오고, tdash를 안 쓰는 교사 화면(tai·tfin·tpa5·tsv)은 직접 <script src="thome.js">.
   화면 안의 다른 '교사 목차'·'단원 목록' 링크도 누를 때 지금 반을 붙여 준다. */
(function(){
  if(window.__tHome) return; window.__tHome = true;
  const MG = 'mgmt-9x3k7f2p.html';
  const num = v => { const m = /(\d{1,2})/.exec(String(v == null ? '' : v)); return m && +m[1] >= 1 && +m[1] <= 12 ? String(+m[1]) : ''; };
  const val = id => { const e = document.getElementById(id); return !e ? '' : (e.tagName === 'SELECT' || e.tagName === 'INPUT') ? e.value : e.textContent; };
  const ls = k => { try{ return localStorage.getItem(k) || ''; }catch(e){ return ''; } };
  function curRoom(){
    const cands = [
      (()=>{ try{ return typeof window.tHomeRoom === 'function' ? window.tHomeRoom() : ''; }catch(e){ return ''; } })(),   // 화면이 지금 반을 직접 알려 줄 때(설문 등)
      val('currentRoomLabel'),                       // 대부분의 활동 대시보드(반에 들어간 뒤 '5반', 들어가기 전 '-')
      val('clsSel'), val('cls'),                     // 점수 확인·보드게임·소감 화면의 반 고르기
      document.getElementById('clsSeg') ? ls('tai_cls') : '',   // AI 수업 화면은 고른 반을 tai_cls에 둔다
      val('roomCode'),                               // 반 고르기 화면에서 고른 값
      new URLSearchParams(location.search).get('classNo'),
      ls('td_lastRoom')
    ];
    for(const c of cands){ const r = num(c); if(r) return r; }
    return '';
  }
  const homeUrl = ()=>{ const r = curRoom(); return MG + (r ? '?classNo=' + encodeURIComponent(r) : ''); };

  // 화면 안의 교사 목차 링크는 누르는 순간 지금 반을 붙인다
  document.addEventListener('click', e=>{
    const a = e.target.closest && e.target.closest('a[href]');
    if(!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const h = a.getAttribute('href') || '';
    if(h.split('?')[0] !== MG) return;
    e.preventDefault(); location.href = homeUrl();
  }, true);

  function build(){
    const hd = document.querySelector('body > header, body > .wrap > header, header');
    if(!hd || hd.closest('template, .modal, [role="dialog"]')) return;
    if(hd.querySelector('.pa-home, #homeLink, .t-home')) return;   // 이미 🏠이 있는 화면(점수 확인·자리 배치)은 그대로
    const st = document.createElement('style');
    st.textContent = `.t-home{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;min-width:44px;height:38px;box-sizing:border-box;font-size:17px;line-height:1;text-decoration:none!important;color:#fff!important;background:rgba(255,255,255,.15)!important;border:1px solid rgba(255,255,255,.35)!important;border-radius:8px!important;padding:0 10px!important;font-weight:normal!important;}
      .t-home:hover{background:rgba(255,255,255,.28)!important;}
      header.t-home-abs{position:relative;padding-left:66px!important;padding-right:66px!important;}
      header.t-home-abs > .t-home{position:absolute;left:12px;top:50%;transform:translateY(-50%);}`;
    document.head.appendChild(st);
    const a = document.createElement('a');
    a.className = 't-home'; a.href = MG; a.title = '교사 목차로 (지금 반 그대로)'; a.textContent = '🏠';
    const flex = getComputedStyle(hd).display.includes('flex');
    if(!flex) hd.classList.add('t-home-abs');
    hd.insertBefore(a, hd.firstChild);
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
