/* 🀄 학교판 타일 게임 '숫자 타일 잇기 (루미큐브 방식)' (2026-12-22, 이름·5명 규칙·1분 제한 선생님 확정)
   원래 게임 구성 참고: 2~4명 = 1~13 네 가지 색 2벌 + 조커 2 = 106장 / 6인판(5명에 씀) = 3벌 + 조커 4 = 160장. 처음에 14장씩.
   묶음: 같은 수·다른 색 3~4장(그룹) 또는 같은 색·이어지는 수 3장 이상(런, 13 다음 1은 안 됨). 조커는 아무 타일 대신.
   처음 내려놓기는 내 받침 타일로만, 합 30 이상. 그 뒤로는 판의 묶음을 나누고 붙여 다시 짤 수 있다.
   낼 수 없으면 1장 가져온다. 한 차례 1분: 아무것도 안 했으면 1장, 옮기던 중이면 처음대로 되돌리고 3장(6인판 규칙서).
   더미가 비고 모두가 한 바퀴 동안 못 내면 끝 → 받침 합이 가장 작은 사람이 승리(조커 30점).
   타일 코드: 색c(0~3)×16 + 수n(1~13), 조커 = 99. 차례 중 옮기기는 내 디벗 안에서만 하고 [끝내기]를 눌러야 저장된다. */
(function(){
  const arr = v => Array.isArray(v) ? v : (v ? Object.values(v) : []);
  function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
  const JK = 99, LIM = 60, GRACE = 15;
  const col = t => t===JK ? -1 : (t >> 4), num = t => t===JK ? 0 : (t & 15);
  const CC = ['#d32f2f','#1565c0','#f9a825','#212121'], CN = ['빨강','파랑','노랑','검정'];
  const FIX = g => { const s = g.s = g.s || {}; s.pool = arr(s.pool); s.racks = s.racks || {}; s.table = arr(s.table).map(arr); s.melded = s.melded || {};
    (g.order||[]).forEach(k=>{ s.racks[k] = arr(s.racks[k]); }); return g; };
  function deck(L){ const d = [], cp = L >= 5 ? 3 : 2; for(let r=0;r<cp;r++) for(let c=0;c<4;c++) for(let n=1;n<=13;n++) d.push(c*16+n); for(let j=0;j<(L>=5?4:2);j++) d.push(JK); return shuffle(d); }
  function name(g,k){ return g.players[k].no+'번'; }
  // 묶음 판정: {ok, kind, vals(자리마다 수), sum}
  function judge(set){
    const n = set.length, nj = set.filter(t=>t!==JK), jk = n - nj.length;
    if(n < 3) return { ok:false, why:'3장 이상이어야 해요' };
    if(!nj.length) return { ok:true, kind:'g', sum:0, vals:set.map(()=>0) };
    const n0 = num(nj[0]);
    if(nj.every(t=> num(t)===n0)){
      const cs = nj.map(col); if(n > 4) return { ok:false, why:'같은 수 묶음은 4장까지' };
      if(new Set(cs).size !== cs.length) return { ok:false, why:'같은 수 묶음은 색이 모두 달라야 해요' };
      return { ok:true, kind:'g', sum:n0*n, vals:set.map(()=>n0) };
    }
    const c0 = col(nj[0]); if(!nj.every(t=> col(t)===c0)) return { ok:false, why:'이어지는 수는 같은 색끼리' };
    const ns = nj.map(num).sort((a,b)=>a-b); for(let i=1;i<ns.length;i++) if(ns[i]===ns[i-1]) return { ok:false, why:'같은 수가 두 번 있어요' };
    const gaps = ns[ns.length-1] - ns[0] + 1 - ns.length; if(gaps > jk) return { ok:false, why:'수가 이어지지 않아요' };
    let lo = ns[0], hi = ns[ns.length-1], left = jk - gaps;
    while(left > 0 && hi < 13){ hi++; left--; } while(left > 0 && lo > 1){ lo--; left--; }
    if(left > 0) return { ok:false, why:'1~13 안에서 이어져야 해요' };
    let sum = 0; for(let v=lo; v<=hi; v++) sum += v;
    return { ok:true, kind:'r', lo, hi, sum };
  }
  // 보기 좋게 정렬: 런은 수 순서(조커는 빈자리), 그룹은 색 순서
  function arrange(set){
    const J = judge(set), nj = set.filter(t=>t!==JK), jk = set.length - nj.length;
    if(J.ok && J.kind==='r'){ const out = []; for(let v=J.lo; v<=J.hi; v++){ const t = nj.find(x=> num(x)===v); out.push(t!=null ? t : JK); } return out; }
    return nj.sort((a,b)=> num(a)-num(b) || col(a)-col(b)).concat(Array(jk).fill(JK));
  }
  const rackVal = r => r.reduce((a,t)=> a + (t===JK ? 30 : num(t)), 0);
  const sortRack = (r, by) => r.slice().sort((a,b)=> a===JK ? 1 : b===JK ? -1 : by==='n' ? (num(a)-num(b) || col(a)-col(b)) : (col(a)-col(b) || num(a)-num(b)));
  const tile = (t, cls) => '<span class="rt'+(cls?' '+cls:'')+'" style="--c:'+(t===JK?'#7b1fa2':CC[col(t)])+'"><b>'+(t===JK?'☺':num(t))+'</b></span>';
  const W = {}; let LAST = null, TIMER = null, TAP = 0;  // TAP: 판 타일을 누르면 바깥 묶음(drop)까지 눌리는 것 막기
  function endTurn(g){ const s = g.s, L = g.order.length; g.turn = (g.turn+1)%L; g.turns = (g.turns||0)+1; s.tStart = Date.now(); }
  function draw(s, k, n){ for(let i=0;i<n && s.pool.length;i++){ s.racks[k] = s.racks[k].concat([s.pool[s.pool.length-1]]); s.pool = s.pool.slice(0,-1); } }
  function noPlay(g2, k, n, why){ const s = g2.s; if(g2.phase !== 'play') return; // 이미 이긴 판은 건드리지 않는다(12-28)
   
    if(s.pool.length){ draw(s, k, n); s.passes = 0; BGP.addLog(g2, name(g2,k)+' '+why+' → '+n+'장 가져옴'); }
    else { s.passes = (s.passes||0) + 1; BGP.addLog(g2, name(g2,k)+' '+why+' (더미 없음)');
      if(s.passes >= g2.order.length){ g2.phase = 'done'; let w = g2.order[0]; g2.order.forEach(x=>{ if(rackVal(s.racks[x]) < rackVal(s.racks[w])) w = x; }); g2.winner = w; BGP.addLog(g2, '더미가 비고 모두 못 내서 끝 → 받침 합이 가장 작은 '+name(g2,w)+' 승리'); return; } }
    endTurn(g2); }
  BGP.register('rummy', {
    title:'🀄 숫자 타일 잇기 (루미큐브 방식)', n:70, gate:70, min:2, max:5, fb:'rummy', video:'https://www.youtube.com/watch?v=gS5xUMDpX3k',
    what:'1~13이 적힌 네 가지 색 타일로 "같은 수 묶음"이나 "이어지는 수 묶음"을 만들어 내 타일을 먼저 모두 내려놓는 게임이에요. 보드게임 「루미큐브」와 비슷한 방식의 학교판이에요.',
    info:'모둠 2~5명 · 디벗 1인 1대 · 2~4명 106장, 5명은 6인판처럼 160장 · 한 차례 1분',
    q:['처음 30점을 넘기려고 어떤 묶음을 찾았나요?','판의 묶음을 나누거나 붙여서 타일을 낸 적이 있나요? 어떻게 했나요?'],
    rules:['🎲 보드게임 「루미큐브」와 비슷한 방식으로 만든 우리 학교판 게임이에요(화면은 새로 만들었어요).',
           '타일: 1~13 네 가지 색, 2~4명은 2벌+조커 2장(106장), 5명은 3벌+조커 4장(160장, 원작 6인판). 처음에 14장씩.',
           '묶음 ① 같은 수·다른 색 3~4장 ② 같은 색·이어지는 수 3장 이상(13 다음 1은 안 돼요). 조커(☺)는 아무 타일 대신 써요.',
           '처음 내려놓을 때는 내 타일로만 만든 묶음의 합이 30 이상이어야 해요.',
           '그다음부터는 판에 있는 묶음을 나누고 붙여서 내 타일을 끼워 넣을 수 있어요. 끝날 때 판의 묶음이 모두 맞아야 해요.',
           '타일을 누르고(여러 장 가능) → 놓을 묶음이나 [＋ 새 묶음]을 눌러요. 다 됐으면 [✓ 끝내기].',
           '낼 수 없으면 [🎴 1장 가져오기]. 한 차례 1분! 그냥 넘기면 1장, 옮기던 중에 시간이 끝나면 처음대로 돌아가고 3장을 가져가요.',
           '내 타일을 먼저 모두 내려놓으면 승리! 더미가 비고 모두 못 내면 남은 타일 합이 가장 작은 사람이 이겨요(조커 30점).'],
    _judge: judge,
    init(order){ const d = deck(order.length), s = { pool:[], racks:{}, table:[], melded:{}, tStart:Date.now(), passes:0 };
      order.forEach(k=>{ s.racks[k] = d.splice(0,14); }); s.pool = d; return s; },
    summary(g,k){ FIX(g); return ' 🀄 '+g.s.racks[k].length+(g.s.melded[k]?' · 등록':''); },
    view(g, me, A0){
      FIX(g); LAST = { g, me, A0 }; const A = Object.assign({}, A0, { tx: fn => A0.tx(g2=> fn(FIX(g2))) });
      const s = g.s, E = BGP.esc, cur = g.order[g.turn], myTurn = g.phase==='play' && cur===me && g.order.indexOf(me) >= 0;
      const key = (A0.id||'x')+me, tk = g.turns||0;
      let w = W[key];
      if(!w || w.tk !== tk || !myTurn){ w = W[key] = { tk, table: s.table.map(x=>x.slice()), rack: (s.racks[me]||[]).slice(), played: [], sel: [], by: (w&&w.by)||'c', msg:'', base: s.table.map(x=>x.slice()) }; }
      const rerender = () => BGP.GAMES.rummy.view(LAST.g, LAST.me, LAST.A0);
      const melded = !!s.melded[me], changed = w.played.length > 0 || JSON.stringify(w.table) !== JSON.stringify(s.table);
      const isSel = (f,i,j) => w.sel.some(x=> x.f===f && x.i===i && x.j===j);
      // 판
      let h = '<div class="tbl"><div class="tbar"><span>🀄 더미 '+s.pool.length+'장</span><span id="rmT">'+(g.phase==='play'?E(name(g,cur))+' 차례':'')+'</span></div>';
      if(g.phase==='play') h += '<div class="tmw"><div class="tmb" id="rmB"></div></div>';
      const T = myTurn ? w.table : s.table;
      h += '<div class="sets">'+(T.length ? T.map((set,i)=>{ const J = judge(set);
          const tiles = set.map((t,j)=>{ return myTurn ? '<button class="tt" data-a="tsel" data-i="'+i+'" data-j="'+j+'">'+tile(t, isSel('t',i,j)?'sel':'')+'</button>' : tile(t); }).join('');
          return '<div class="set'+(myTurn && !J.ok?' bad':'')+'"'+(myTurn?' data-a="drop" data-i="'+i+'"':'')+'>'+tiles+(myTurn && !J.ok?'<small>⚠ '+E(J.why)+'</small>':'')+'</div>'; }).join('') : '<p class="emp">아직 판에 놓인 묶음이 없어요</p>')
        + (myTurn ? '<button class="set newset" data-a="drop" data-i="-1">＋ 새 묶음</button>' : '') + '</div>';
      h += '<div class="seats">'+g.order.map(k=>{ const p = g.players[k];
        return '<span class="seat'+(k===cur&&g.phase==='play'?' on':'')+(k===me?' me':'')+'">'+E(p.no)+'번 '+E(p.name)+'<small>🀄 '+s.racks[k].length+(s.melded[k]?' · 등록':'')+'</small></span>'; }).join('')+'</div></div>';
      // 내 받침
      if(g.order.indexOf(me) >= 0){
        const R = myTurn ? w.rack : s.racks[me];
        const order = sortRack(R.map((t,i)=>i).map(i=>R[i]), w.by); // 보이는 순서
        const idx = []; const used = R.map(()=>false); order.forEach(t=>{ const i = R.findIndex((x,ii)=> x===t && !used[ii]); used[i] = true; idx.push(i); });
        h += '<div class="rack"><div class="rh"><b>내 타일 '+R.length+'장</b>'+(melded?' <span class="ok">✓ 등록함</span>':' <span class="need">처음엔 내 타일로 합 30 이상</span>')
          + '<span class="sp"></span><button class="b sm" data-a="sort">'+(w.by==='c'?'수 순서로':'색 순서로')+'</button></div><div class="rk">'
          + idx.map(i=> myTurn ? '<button class="tt" data-a="rsel" data-i="'+i+'">'+tile(R[i], isSel('r',i,-1)?'sel':'')+'</button>' : tile(R[i])).join('')+'</div></div>';
      }
      if(g.phase==='play' && g.order.indexOf(me) >= 0){
        if(!myTurn) h += '<p class="say">⏳ '+E(name(g,cur))+'이(가) 생각하는 중… (옮기는 동안에는 보이지 않고, 끝내면 판이 바뀌어요)</p>';
        else {
          const bad = w.table.some(x=> !judge(x).ok), newSum = w.table.filter((x,i)=> isPlayedSet(w,i)).reduce((a,x)=> a + (judge(x).ok ? judge(x).sum : 0), 0);
          const okEnd = changed && w.played.length && !bad && (melded || newSum >= 30);
          h += '<p class="say">'+(w.msg ? '👉 '+E(w.msg) : w.sel.length ? '👉 놓을 묶음이나 [＋ 새 묶음]을 눌러요.' : '🙋 내 차례! 타일을 눌러 골라요.')+(!melded && w.played.length ? ' (지금 합 '+newSum+' / 30)' : '')+'</p>'
            + '<div class="acts">'+(changed ? '<button class="b main" data-a="end"'+(okEnd?'':' disabled')+'>✓ 끝내기</button><button class="b" data-a="reset">↶ 처음대로</button>' : '<button class="b main" data-a="draw">🎴 1장 가져오기'+(s.pool.length?'':' (더미 없음 → 넘기기)')+'</button>')
            + (w.sel.some(x=>x.f==='t') ? '<button class="b" data-a="back">↩ 내 타일로 돌리기</button>' : '')+'</div>';
        }
      }
      A.html('<div class="rmL" data-uim-nogap>'+h+'</div>');
      // 1분 타이머
      clearInterval(TIMER);
      if(g.phase==='play' && s.tStart){
        const tick = ()=>{ const el = document.getElementById('rmB'); if(!el){ clearInterval(TIMER); return; }
          const left = Math.max(0, Math.ceil(LIM - (Date.now()-s.tStart)/1000)); el.style.width = (left/LIM*100)+'%'; el.classList.toggle('low', left<=10);
          const tt = document.getElementById('rmT'); if(tt) tt.textContent = name(g,cur)+' 차례 · ⏱ '+left+'초';
          if(left===0 && myTurn){ clearInterval(TIMER); const ch = W[key] && (W[key].played.length || JSON.stringify(W[key].table) !== JSON.stringify(s.table));
            W[key] = null; A.tx(g2=>{ if(g2.order[g2.turn]!==me || (g2.turns||0)!==tk) return; noPlay(g2, me, ch?3:1, ch?'시간 끝(옮기던 중)':'시간 끝'); return g2; }); }
          // 차례인 친구 디벗이 꺼졌으면 다른 사람 디벗이 대신 넘긴다(1장)
          if(!myTurn && Date.now()-s.tStart > (LIM+GRACE)*1000){ clearInterval(TIMER); A.tx(g2=>{ if((g2.turns||0)!==tk || Date.now()-g2.s.tStart < (LIM+GRACE)*1000) return; noPlay(g2, g2.order[g2.turn], 1, '시간 끝'); return g2; }); } };
        tick(); TIMER = setInterval(tick, 1000);
      }
      if(!myTurn) return;
      A.on('sort', ()=>{ w.by = w.by==='c' ? 'n' : 'c'; rerender(); });
      A.on('rsel', el=>{ const i = +el.dataset.i, k = w.sel.findIndex(x=> x.f==='r' && x.i===i); if(k>=0) w.sel.splice(k,1); else w.sel.push({f:'r',i,j:-1}); w.msg=''; rerender(); });
      A.on('tsel', el=>{ TAP = Date.now(); const i = +el.dataset.i, j = +el.dataset.j;
        if(!melded && !isPlayedSet(w,i)){ w.msg = '처음 내려놓기 전에는 판에 있던 묶음을 건드릴 수 없어요'; rerender(); return; }
        const k = w.sel.findIndex(x=> x.f==='t' && x.i===i && x.j===j); if(k>=0) w.sel.splice(k,1); else w.sel.push({f:'t',i,j}); w.msg=''; rerender(); });
      A.on('drop', el=>{ if(Date.now() - TAP < 50 || !w.sel.length) return; const di = +el.dataset.i;
        if(!melded && di >= 0 && !isPlayedSet(w,di)){ w.msg = '처음 내려놓을 때는 새 묶음만 만들 수 있어요'; rerender(); return; }
        const moving = takeSel(w); if(di >= 0 && w.table[di]) w.table[di] = arrange(w.table[di].concat(moving.map(m=>m.t))); else w.table.push(arrange(moving.map(m=>m.t)));
        // 빈 묶음 정리 + 새 묶음 표시 다시 계산
        w.table = w.table.filter(x=> x.length); w.msg='';
        if(!w.rack.length && canEnd()){ finish(); return; } // 마지막 타일까지 맞게 놓으면 바로 승리(12-28: 끝내기를 안 눌러 시간이 끝나면 타일이 돌아오던 문제)
        rerender(); });
      A.on('back', ()=>{ // 이번 차례에 낸 타일만 받침으로
        const pl = w.played.slice(), keep = [];
        w.sel.filter(x=>x.f==='t').forEach(x=>{ const t = w.table[x.i][x.j]; const p = pl.indexOf(t); if(p>=0){ pl.splice(p,1); keep.push(x); } });
        if(!keep.length){ w.msg = '판에 원래 있던 타일은 내 타일로 가져올 수 없어요'; rerender(); return; }
        w.sel = keep; const moving = takeSel(w); moving.forEach(m=>{ w.rack.push(m.t); const p = w.played.indexOf(m.t); if(p>=0) w.played.splice(p,1); });
        w.table = w.table.filter(x=> x.length); w.msg=''; rerender(); });
      A.on('reset', ()=>{ W[key] = null; rerender(); });
      A.on('draw', ()=>{ W[key] = null; A.tx(g2=>{ if(g2.phase!=='play' || g2.order[g2.turn]!==me || (g2.turns||0)!==tk) return; noPlay(g2, me, 1, '낼 게 없어서'); return g2; }); });
      A.on('end', finish);
      function canEnd(){ return w.played.length > 0 && !w.table.some(x=> !judge(x).ok) && (melded || w.table.filter((x,i)=> isPlayedSet(w,i)).reduce((a,x)=> a + judge(x).sum, 0) >= 30); }
      function finish(){ const fin = { table: w.table.map(x=>x.slice()), rack: w.rack.slice(), played: w.played.slice() };
        A.tx(g2=>{ const t = g2.s; if(g2.phase!=='play' || g2.order[g2.turn]!==me || (g2.turns||0)!==tk) return;
          if(JSON.stringify(t.table) !== JSON.stringify(w.base || t.table)) return;
          if(fin.table.some(x=> !judge(x).ok) || !fin.played.length) return;
          // 판의 타일은 하나도 빠지면 안 된다(원래 판 + 낸 타일 = 새 판)
          const cnt = a => a.reduce((m,x)=>(m[x]=(m[x]||0)+1,m),{}), A1 = cnt([].concat(...t.table, fin.played)), B1 = cnt([].concat(...fin.table));
          if(JSON.stringify(Object.keys(A1).sort().map(k=>k+':'+A1[k])) !== JSON.stringify(Object.keys(B1).sort().map(k=>k+':'+B1[k]))) return;
          const rk = t.racks[me].slice(); for(const x of fin.played){ const p = rk.indexOf(x); if(p<0) return; rk.splice(p,1); }
          t.table = fin.table; t.racks[me] = rk; t.passes = 0;
          if(!t.melded[me]) t.melded[me] = 1;
          BGP.addLog(g2, name(g2,me)+' 타일 '+fin.played.length+'장 내려놓음');
          if(!rk.length){ g2.phase = 'done'; g2.winner = me; BGP.addLog(g2, '🎉 '+name(g2,me)+' 타일을 모두 내려놓아 승리!'); return g2; }
          endTurn(g2); return g2; });
        W[key] = null; }
      function takeSel(w){ // 고른 타일을 빼서 돌려준다(뒤에서부터 빼야 자리가 안 꼬임)
        const out = [], ts = w.sel.filter(x=>x.f==='t').sort((a,b)=> b.i-a.i || b.j-a.j), rs = w.sel.filter(x=>x.f==='r').sort((a,b)=> b.i-a.i);
        ts.forEach(x=>{ out.push({ t: w.table[x.i][x.j] }); w.table[x.i].splice(x.j,1); });
        rs.forEach(x=>{ const t = w.rack[x.i]; out.push({ t }); w.rack.splice(x.i,1); w.played.push(t); });
        w.sel = []; return out; }
    },
    css:`.tbl{background:radial-gradient(ellipse at 50% 35%,#2f7d57 0%,#1d5c3e 70%,#164a32 100%);border-radius:16px;padding:10px 10px 12px;box-shadow:inset 0 0 0 3px #8d6e63,inset 0 0 18px rgba(0,0,0,.45);color:#fff;margin:4px 0 10px}
      .tbar{display:flex;justify-content:space-between;font-weight:bold;font-size:14px;padding:0 4px 6px}
      .tmw{height:6px;background:rgba(255,255,255,.2);border-radius:3px;margin:0 4px 8px;overflow:hidden}.tmb{height:100%;background:#ffeb3b;transition:width 1s linear}.tmb.low{background:#ff7043}
      .sets{display:flex;flex-wrap:wrap;gap:8px;min-height:80px;align-content:flex-start}
      .set{display:flex;flex-wrap:wrap;align-items:center;gap:3px 8px;background:rgba(0,0,0,.18);border:2px solid rgba(255,255,255,.3);border-radius:10px;padding:5px 6px;cursor:pointer}
      .set.bad{border-color:#ff7043;border-style:dashed}.set small{width:100%;font-size:12.5px;color:#ffccbc}
      .newset{min-height:56px;min-width:96px;border:2px dashed #ffeb3b!important;background:none!important;color:#ffeb3b;font-weight:bold;font-size:14px;font-family:inherit;justify-content:center}
      .emp{opacity:.8;margin:12px auto}
      .rt{display:inline-flex;align-items:center;justify-content:center;width:34px;height:46px;border-radius:6px;background:linear-gradient(160deg,#fffdf4,#ece4cf);color:var(--c);box-shadow:0 2px 0 #b9ab8a,0 3px 5px rgba(0,0,0,.3);flex:none}
      .rt b{font-size:22px;font-family:'Jua',inherit;line-height:1}.rt.sel{transform:translateY(-6px);box-shadow:0 0 0 3px #1565c0,0 4px 8px rgba(0,0,0,.4)}
      .tt{border:none!important;background:none!important;box-shadow:none!important;padding:0;cursor:pointer;min-height:48px;min-width:34px;display:inline-flex;align-items:center}
      .seats{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;justify-content:center}
      .seat{display:flex;flex-direction:column;border:2px solid rgba(255,255,255,.35);border-radius:10px;padding:3px 8px;font-size:13px;line-height:1.25;background:rgba(0,0,0,.18)}.seat small{opacity:.9;font-size:12.5px}
      .seat.on{border-color:#ffeb3b;box-shadow:0 0 0 2px #ffeb3b}.seat.me{font-weight:bold}
      .rack{background:#fff;border:2px solid #1565c0;border-radius:12px;padding:8px 10px;margin-bottom:8px}
      .rh{display:flex;align-items:center;gap:8px;flex-wrap:wrap;color:#1a237e;font-size:14px;margin-bottom:4px}.rh .sp{flex:1}.rh .ok{color:#2e7d32;font-size:12.5px}.rh .need{color:#ef6c00;font-size:12.5px}
      .b.sm{min-height:40px;font-size:13px;padding:4px 10px}
      .rk{display:flex;flex-wrap:wrap;gap:3px 8px}
      .say{margin:6px 0;font-size:15px}.acts{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}.acts .b{min-height:48px}
      @media (min-width:760px){.rt{width:42px;height:58px}.rt b{font-size:28px}}`
  });
  // 이번 차례에 낸 타일만으로 된 묶음인가(처음 내려놓기 전 규칙용)
  function isPlayedSet(w, i){ const set = w.table[i]; if(!set) return false; const pl = w.played.slice();
    for(const t of set){ const p = pl.indexOf(t); if(p<0) return false; pl.splice(p,1); } return true; }
})();
