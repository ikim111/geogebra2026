/* 수행평가 점수 확인 화면 공통 틀 (2026-12-08 선생님 승인 시안: 남색 머리 + 금색 띠 점수 카드 + 세부 내용 카드)
   쓰는 곳: resultpa1(외심·내심) · studentpa4(확률) · studentpa5(피타고라스) · bnview(배움노트).
   paScoreHTML({who, score, max, neis, neisMax, sub}) — who는 이미 이스케이프된 HTML. */
(function(){
  const css = `
  #stickyBar{position:sticky;top:0;z-index:400;background:#1a237e;border-bottom:1px solid #0d1450;padding:8px 16px 10px;display:flex;gap:10px;align-items:center;}
  #stickyBar a{flex:0 0 auto;font-size:16px;text-decoration:none;color:#e8eaed;background:#2a2e33;border:1px solid #444;border-radius:6px;padding:6px 10px;}
  #unitTitleBar{flex:1;font-size:15px;font-weight:bold;color:#fff;background:rgba(255,255,255,.12);border-radius:8px;padding:6px 14px;text-align:center;line-height:1.35;}
  #unitTitleBar small{display:block;font-size:11.5px;font-weight:normal;opacity:.85;}
  .pa-score{background:#fff;border:1px solid #e3e6ea;border-top:6px solid #f9a825;border-radius:12px;padding:14px 18px;margin-bottom:14px;box-shadow:0 1px 3px rgba(0,0,0,.08);}
  .pa-score .pa-who{font-size:13.5px;color:#555;}
  .pa-score .pa-lab{font-size:13.5px;color:#1a237e;font-weight:bold;margin-top:6px;}
  .pa-score .pa-big b{font-size:40px;color:#1a237e;line-height:1.15;} .pa-score .pa-big small{font-size:18px;color:#555;}
  .pa-score .pa-neis{margin-top:6px;font-size:14.5px;border-top:1px dashed #ddd;padding-top:6px;} .pa-score .pa-neis b{color:#2e7d32;font-size:18px;}
  .pa-score .pa-sub{font-size:13px;color:#666;margin-top:6px;}
  .pa-th{flex:1;font-weight:bold;font-size:17px;line-height:1.3;margin:0;color:#fff;text-align:left;} .pa-th small{display:block;font-size:12px;font-weight:normal;opacity:.85;}
  .pa-home{flex:0 0 auto;font-size:16px;text-decoration:none;color:#fff;background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.3);border-radius:6px;padding:6px 10px;}
  .pa-sec-h{font-weight:bold;color:#1a237e;font-size:15px;margin:0 0 8px;}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  window.paScoreHTML = function(o){
    const has = o.score != null && o.score !== '';
    return (o.who ? `<div class="pa-who">${o.who}</div>` : '') + `<div class="pa-lab">내 점수</div>`
      + `<div class="pa-big"><b>${has ? o.score : '-'}</b><small> / ${o.max}</small></div>`
      + (has && o.neis != null ? `<div class="pa-neis">나이스 반영 <b>${o.neis}</b> / ${o.neisMax}점</div>` : '')
      + (o.sub ? `<div class="pa-sub">${o.sub}</div>` : '');
  };
})();
