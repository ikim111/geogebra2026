/* 🔐 학교판 타일 게임 '숨은 수 맞히기 (다빈치코드 방식)' (2026-12-22, 이름·5명 규칙 선생님 확정)
   원래 게임 구성 참고(기본 규칙, 조커 없음): 검정·하양 타일 0~11 각 1장 = 24장.
   처음 받는 타일: 2~3명 4장, 4명 3장. 5명은 4명처럼 3장(선생님 12-22).
   내 타일은 작은 수가 왼쪽, 같은 수면 검정이 왼쪽. 남의 타일은 색과 자리만 보인다.
   내 차례: 더미에서 1장 가져와(나만 봄) 남의 숨은 타일 하나의 수를 말한다.
   맞으면 그 타일이 펼쳐지고, 더 맞힐지 멈출지 고른다(멈추면 가져온 타일은 숨긴 채 내 줄에 넣는다).
   틀리면 가져온 타일을 펼친 채 내 줄에 넣는다. 더미가 비었는데 틀리면 내 숨은 타일 하나를 골라 펼친다.
   타일이 모두 펼쳐지면 탈락, 마지막까지 숨은 타일이 남은 사람이 승리.
   타일 번호 t = 수×2 + (하양이면 1) → t로 정렬하면 원작 정렬 규칙과 같다. */
(function(){
  const arr = v => Array.isArray(v) ? v : (v ? Object.values(v) : []);
  function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
  const num = t => t >> 1, white = t => (t & 1) === 1;
  const startN = L => L >= 4 ? 3 : 4;
  // Firebase는 빈 {}·[]를 저장하지 않는다(12-22 빈 화면 오류) → 그리기·저장 전에 칸을 채운다
  const FIX = g => { const s = g.s = g.s || {}; s.pool = arr(s.pool); s.hands = s.hands || {}; s.up = s.up || {}; s.out = arr(s.out);
    (g.order||[]).forEach(k=>{ s.hands[k] = arr(s.hands[k]); s.up[k] = arr(s.up[k]); }); return g; };
  const hidden = (s,k) => s.hands[k].filter(t=> s.up[k].indexOf(t) < 0);
  const alive = g => g.order.filter(k=> g.s.out.indexOf(k) < 0);
  function name(g,k){ return g.players[k].no+'번'; }
  function insert(s, k, t, up){ s.hands[k] = s.hands[k].concat([t]).sort((a,b)=>a-b); if(up) s.up[k] = s.up[k].concat([t]); }
  function checkOut(g, k){ const s = g.s; if(s.out.indexOf(k) < 0 && !hidden(s,k).length){ s.out = s.out.concat([k]); BGP.addLog(g, name(g,k)+' 타일이 모두 펼쳐져 탈락'); } }
  function checkEnd(g){ const a = alive(g); if(a.length <= 1){ g.phase = 'done'; g.winner = a[0] || g.order[0]; BGP.addLog(g, '🏆 '+name(g,g.winner)+' 승리!'); return true; } return false; }
  function endTurn(g){ const s = g.s; s.dr = null; s.hit = 0; s.sel = null; s.must = null;
    const L = g.order.length; for(let i=1;i<=L;i++){ const t = (g.turn+i)%L; if(s.out.indexOf(g.order[t]) < 0){ g.turn = t; g.turns = (g.turns||0)+1; return; } } }
  const tile = (t, show, cls, extra) => '<span class="dt '+(white(t)?'kw':'kb')+(cls?' '+cls:'')+'"'+(extra||'')+'>'+(show?'<b>'+num(t)+'</b>':'<b class="q">?</b>')+'</span>';
  BGP.register('code', {
    title:'🔐 숨은 수 맞히기 (다빈치코드 방식)', n:69, gate:69, min:2, max:5, wide:true, fb:'code', video:'https://www.youtube.com/watch?v=LkFj3833w14',
    what:'0~11이 적힌 검정·하양 타일을 숨긴 채 작은 수부터 늘어놓고, 친구 타일의 수를 추리해 맞히는 게임이에요. 보드게임 「다빈치 코드」와 비슷한 방식의 학교판이에요.',
    info:'모둠 2~5명 · 디벗 1인 1대 · 타일 24장(검정·하양 0~11)',
    q:['숨은 타일의 수를 맞힐 때 어떤 단서(양옆 수, 색, 자리)를 썼나요?','더 맞힐지 멈출지 어떻게 정했나요?'],
    rules:['🎲 보드게임 「다빈치 코드」와 비슷한 방식으로 만든 우리 학교판 게임이에요(화면은 새로 만들었어요).',
           '타일은 검정·하양 0~11 하나씩, 모두 24장. 처음에 2~3명은 4장, 4~5명은 3장씩 받아요.',
           '내 타일은 작은 수가 왼쪽, 같은 수면 검정이 왼쪽에 자동으로 놓여요. 친구 타일은 색과 자리만 보여요.',
           '내 차례: [타일 가져오기] → 친구의 숨은 타일 하나를 누르고 → 수를 골라 [맞히기].',
           '맞으면 그 타일이 펼쳐져요. 더 맞히거나 [멈추기]를 해요(가져온 타일은 숨긴 채 내 줄에 들어가요).',
           '틀리면 가져온 타일이 펼쳐진 채 내 줄에 들어가요. 더미가 비었으면 내 숨은 타일 하나를 골라 펼쳐요.',
           '타일이 모두 펼쳐지면 탈락! 마지막까지 숨은 타일이 남은 사람이 승리.',
           '💡 숨은 타일은 양옆 수 사이에 있어요. 왼쪽 수 ≤ □ ≤ 오른쪽 수 — 부등식으로 후보를 줄여 보세요.'],
    init(order){
      const pool = shuffle(Array.from({length:24},(_,i)=>i)), s = { pool:[], hands:{}, up:{}, out:[] }, n = startN(order.length);
      order.forEach(k=>{ s.hands[k] = pool.splice(0,n).sort((a,b)=>a-b); s.up[k] = []; });
      s.pool = pool; return s;
    },
    summary(g,k){ FIX(g); const s = g.s; return ' 🔒 '+hidden(s,k).length+' · 펼침 '+s.up[k].length; },
    view(g, me, A0){
      FIX(g); const A = Object.assign({}, A0, { tx: fn => A0.tx(g2=> fn(FIX(g2))) });
      const s = g.s, E = BGP.esc, cur = g.order[g.turn], myTurn = g.phase==='play' && cur===me;
      const dr = s.dr && s.dr.k===me ? s.dr.t : null;
      let h = '<div class="tbl"><div class="tbar"><span>🔐 더미 '+s.pool.length+'장</span><span>'+(g.phase==='play'?E(name(g,cur))+' 차례':'')+'</span></div>';
      // 친구들 줄
      h += '<div class="rows">'+g.order.filter(k=>k!==me).map(k=>{ const p = g.players[k], o = s.out.indexOf(k) >= 0;
        return '<div class="prow'+(k===cur&&g.phase==='play'?' on':'')+(o?' gone':'')+'"><div class="pn">'+E(p.no)+'번 '+E(p.name)+(o?' <small>탈락</small>':'')+(s.dr&&s.dr.k===k?' <small>✋ 타일 1장 가져옴</small>':'')+'</div><div class="ts">'
          + s.hands[k].map(t=>{ const up = s.up[k].indexOf(t) >= 0, pick = myTurn && (s.dr || !s.pool.length) && !up && !s.must && !o;
              const isSel = s.sel && s.sel.k===k && s.sel.t===t;
              return pick ? '<button class="tb" data-a="tgt" data-k="'+E(k)+'" data-t="'+t+'">'+tile(t,false,isSel?'sel':'')+'</button>' : tile(t, up, up?'up':''); }).join('')+'</div></div>'; }).join('')+'</div>';
      h += '<div class="pile">'+(s.pool.length?'<span class="dt kb back"></span><span class="dt kw back"></span><small>더미 '+s.pool.length+'장</small>':'<small>더미가 비었어요</small>')+'</div></div>';
      // 내 줄
      const mine = s.hands[me] || [];
      h += '<div class="me"><div class="pn">내 타일'+(s.out.indexOf(me)>=0?' — 모두 펼쳐졌어요':'')+'</div><div class="ts">'+mine.map(t=>{ const up = s.up[me].indexOf(t) >= 0;
          return (myTurn && s.must===me && !up) ? '<button class="tb" data-a="flip" data-t="'+t+'">'+tile(t,true,'mine')+'</button>' : tile(t, true, (up?'up':'mine')+(s.sel&&s.sel.k===me&&s.sel.t===t?' sel':'')); }).join('')
        + (dr!=null ? '<span class="new">'+tile(dr,true,'mine')+'<small>가져온 타일</small></span>' : '')+'</div></div>';
      // 할 일
      if(g.phase==='play' && g.order.indexOf(me) >= 0){
        if(s.out.indexOf(me) >= 0) h += '<p class="say">👀 탈락했어요. 친구들 추리를 지켜봐요.</p>';
        else if(!myTurn) h += '<p class="say">⏳ '+E(name(g,cur))+'이(가) '+(s.sel?'수를 맞히는 중…':'추리하는 중…')+'</p>';
        else if(s.must===me) h += '<p class="say">😢 틀렸어요. 더미가 비어서 <b>내 숨은 타일 하나</b>를 눌러 펼쳐요.</p>';
        else if(!s.dr && s.pool.length && !s.hit) h += '<div class="acts"><button class="b main" data-a="draw">🎴 타일 가져오기</button></div>';
        else {
          if(!s.sel) h += '<p class="say">🙋 맞힐 친구 타일(<b>?</b>)을 눌러요.'+(s.hit?' 또는 멈춰요.':'')+'</p>';
          else {
            const k = s.sel.k, hs = s.hands[k], i = hs.indexOf(s.sel.t);
            h += '<p class="say">🙋 '+E(name(g,k))+'의 '+(white(s.sel.t)?'하양':'검정')+' 타일('+(i+1)+'번째)은 몇일까요?</p><div class="pad">'
              + Array.from({length:12},(_,n)=>'<button class="nb" data-a="guess" data-n="'+n+'">'+n+'</button>').join('')+'</div>';
          }
          if(s.hit) h += '<div class="acts"><button class="b" data-a="stop">✋ 멈추기 (가져온 타일 숨기기)</button></div>';
        }
      }
      A.html('<div class="cdL">'+h+'</div>');
      A.on('draw', ()=> A.tx(g2=>{ const t = g2.s; if(g2.phase!=='play' || g2.order[g2.turn]!==me || t.dr || !t.pool.length) return;
        t.dr = { k:me, t:t.pool[t.pool.length-1] }; t.pool = t.pool.slice(0,-1); return g2; }));
      A.on('tgt', el=> A.tx(g2=>{ const t = g2.s; if(g2.order[g2.turn]!==me || t.must || (!t.dr && t.pool.length)) return; t.sel = { k:el.dataset.k, t:+el.dataset.t }; return g2; }));
      A.on('guess', el=> A.tx(g2=>{ const t = g2.s; if(g2.order[g2.turn]!==me || !t.sel || t.must || (!t.dr && t.pool.length)) return;
        const n = +el.dataset.n, k = t.sel.k, tt = t.sel.t; if(t.up[k].indexOf(tt) >= 0) return;
        if(num(tt) === n){
          t.up[k] = t.up[k].concat([tt]); t.hit = 1; t.sel = null;
          BGP.addLog(g2, name(g2,me)+' → '+name(g2,k)+' '+n+' 맞힘! 🎯'); checkOut(g2,k);
          if(checkEnd(g2)){ if(t.dr) insert(t, me, t.dr.t, false); t.dr = null; }
        } else {
          BGP.addLog(g2, name(g2,me)+' → '+name(g2,k)+' '+n+' 틀림');
          t.sel = null;
          if(t.dr){ insert(t, me, t.dr.t, true); checkOut(g2, me); if(checkEnd(g2)) return g2; endTurn(g2); }
          else { t.dr = null; t.must = me; }
        }
        return g2; }));
      A.on('stop', ()=> A.tx(g2=>{ const t = g2.s; if(g2.order[g2.turn]!==me || !t.hit) return;
        if(t.dr) insert(t, me, t.dr.t, false); BGP.addLog(g2, name(g2,me)+' 멈춤'); endTurn(g2); return g2; }));
      A.on('flip', el=> A.tx(g2=>{ const t = g2.s, tt = +el.dataset.t; if(g2.order[g2.turn]!==me || t.must!==me || t.up[me].indexOf(tt) >= 0) return;
        t.up[me] = t.up[me].concat([tt]); BGP.addLog(g2, name(g2,me)+' 내 타일 '+num(tt)+' 펼침'); checkOut(g2, me); if(checkEnd(g2)) return g2; endTurn(g2); return g2; }));
    },
    css:`.tbl{background:radial-gradient(ellipse at 50% 35%,#2f7d57 0%,#1d5c3e 70%,#164a32 100%);border-radius:16px;padding:10px 10px 12px;box-shadow:inset 0 0 0 3px #8d6e63,inset 0 0 18px rgba(0,0,0,.45);color:#fff;margin:4px 0 10px}
      .tbar{display:flex;justify-content:space-between;font-weight:bold;font-size:14px;padding:0 4px 8px}
      .rows{display:flex;flex-direction:column;gap:8px}
      .prow{background:rgba(0,0,0,.18);border:2px solid rgba(255,255,255,.25);border-radius:12px;padding:6px 8px}.prow.on{border-color:#ffeb3b;box-shadow:0 0 0 2px #ffeb3b}.prow.gone{opacity:.55}
      .pn{font-size:13px;font-weight:bold;margin-bottom:4px}.pn small{font-weight:normal;opacity:.85;margin-left:4px}
      .ts{display:flex;flex-wrap:wrap;gap:6px;align-items:flex-end}
      .dt{display:inline-flex;align-items:center;justify-content:center;width:40px;height:56px;border-radius:7px;box-shadow:0 3px 0 rgba(0,0,0,.45),0 4px 6px rgba(0,0,0,.3);font-family:'Jua',inherit;flex:none}
      .dt b{font-size:24px;line-height:1}.dt.kb{background:linear-gradient(160deg,#424242,#111);color:#fff}.dt.kw{background:linear-gradient(160deg,#fff,#e6e0d0);color:#212121}
      .dt .q{opacity:.35;font-size:20px}.dt.up{outline:3px solid #ffca28;outline-offset:-3px}.dt.mine{box-shadow:0 3px 0 rgba(0,0,0,.35)}.dt.kb.mine,.dt.kb.up{box-shadow:0 3px 0 rgba(0,0,0,.35)}.dt.kw{border:1px solid #cfc6b0}.dt.mine.up,.dt.up{opacity:.9}
      .dt.sel{outline:3px solid #42a5f5;outline-offset:2px;transform:translateY(-8px)}
      .tb{border:none!important;background:none!important;box-shadow:none!important;padding:0;cursor:pointer;min-height:48px;transition:transform .15s}.tb:hover .dt{transform:translateY(-4px)}
      .pile{display:flex;align-items:center;justify-content:center;gap:4px;margin-top:10px}.pile small{margin-left:6px;font-size:12px}.dt.back{width:28px;height:40px}
      .me{background:#fff;border:2px solid #1565c0;border-radius:12px;padding:8px 10px;margin-bottom:8px}.me .pn{color:#1a237e}
      .new{display:inline-flex;flex-direction:column;align-items:center;margin-left:10px;padding-left:10px;border-left:2px dashed #90a4ae}.new small{font-size:11px;color:#1565c0;font-weight:bold}
      .say{margin:6px 0;font-size:15px}.acts{display:flex;gap:8px;margin:6px 0}.acts .b{min-height:48px}
      .pad{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin:6px 0;max-width:420px}
      .nb{min-height:48px;border:2px solid #1565c0;background:#fff;color:#1565c0;border-radius:10px;font-size:20px;font-weight:bold;cursor:pointer;font-family:inherit}.nb:active{background:#1565c0;color:#fff}
      .logl{font-size:12px;color:#666;margin-top:6px}
      @media (min-width:760px){.rows{display:grid;grid-template-columns:1fr 1fr}.dt{width:52px;height:72px}.dt b{font-size:30px}}`
  });
})();
