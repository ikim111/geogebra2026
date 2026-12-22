/* 👑 학교판 카드 게임 4 (2026-12-15, 이름은 선생님 확정 전) — 달무티와 비슷한 방식의 학교판.
   원래 게임 구성 참고: 카드 80장 = 1이 1장, 2가 2장, … 12가 12장 + 광대(13) 2장. 수가 작을수록 센 카드. 카드를 모두 나눠 준다.
   우리 판 규칙: 3라운드, 라운드 등수로 점수(1등부터 n-1, …, 0점). 2라운드부터 카드 바꾸기는 원래 게임처럼
   꼴찌→1등 가장 센 카드 2장, 1등→꼴찌 가장 약한 카드 2장, 끝에서 2등↔2등 1장씩(자동). 깍두기는 다른 카드와 함께 내면 그 수로 쓴다. */
(function(){
  const arr = v => Array.isArray(v) ? v : (v ? Object.values(v) : []);
  function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
  const ROUNDS = 3, J = 13;
  const RC = ['','#6a1b9a','#4527a0','#283593','#1565c0','#0277bd','#00838f','#00695c','#2e7d32','#558b2f','#9e9d24','#f9a825','#ef6c00','#c62828'];
  // 계급 이름(선생님 요청 12-18: 숫자만 말고 역할도) — 새로 지은 이름. 1이 가장 높고 수가 클수록 낮다. 13 = 깍두기(어느 편에나 끼는 아이 = 다른 카드와 함께 내면 그 수)
  // 12-18 선생님 선택: 중세판(원작 이름은 쓰지 않고 새로 지음)
  const ROLE = ['','왕','왕비','재상','장군','기사','학자','상인','대장장이','빵집 주인','어부','나무꾼','떠돌이','깍두기'];
  const ROLE_IC = ['','👑','👸','📜','⚔️','🛡️','📚','💰','🔨','🍞','🐟','🪓','🎒','🃏'];
  function name(g,k){ return g.players[k].no+'번'; }
  function deal(g){
    const s = g.s, d = [];
    for(let r=1;r<=12;r++) for(let i=0;i<r;i++) d.push(r);
    d.push(J, J); shuffle(d);
    const L = g.order.length; s.hands = {}; g.order.forEach(k=> s.hands[k] = []);
    d.forEach((c,i)=> s.hands[g.order[i % L]].push(c));
    // 2라운드부터 카드 바꾸기(앞 라운드 등수 기준)
    const R = arr(s.rank);
    if(R.length >= 2){
      const swap = (lo, hi, n) => {
        const a = s.hands[lo].sort((x,y)=>x-y), b = s.hands[hi].sort((x,y)=>x-y);
        const give = a.filter(c=>c!==J).slice(0,n); give.forEach(c=> a.splice(a.indexOf(c),1));
        b.push(...give); b.sort((x,y)=>x-y);
        const back = b.filter(c=>c!==J).slice(-n); back.forEach(c=> b.splice(b.lastIndexOf(c),1));
        a.push(...back);
        BGP.addLog(g, '카드 바꾸기: '+name(g,lo)+' → '+name(g,hi)+' ['+give.join(',')+'] / ['+back.join(',')+'] 돌려줌');
      };
      swap(R[R.length-1], R[0], 2);
      if(R.length >= 4) swap(R[R.length-2], R[1], 1);
    }
    g.order.forEach(k=> s.hands[k].sort((x,y)=>x-y));
    s.table = null; s.pass = 0; s.out = [];
    g.turn = R.length ? g.order.indexOf(R[0]) : 0;   // 1등이 먼저(첫 라운드는 첫 사람)
  }
  const active = (g) => g.order.filter(k=> arr(g.s.hands[k]).length > 0);
  function advance(g){
    const s = g.s, L = g.order.length;
    for(let i=1;i<=L;i++){ const t = (g.turn+i)%L; if(arr(s.hands[g.order[t]]).length){ g.turn = t; g.turns=(g.turns||0)+1; return; } }
  }
  function endRoundIfNeeded(g){
    const s = g.s, act = active(g);
    if(act.length > 1) return false;
    const out = arr(s.out).concat(act); s.rank = out;
    const L = g.order.length; out.forEach((k,i)=> s.score[k] = (s.score[k]||0) + (L-1-i));
    BGP.addLog(g, s.round+'라운드 등수: '+out.map((k,i)=>(i+1)+'등 '+name(g,k)).join(', '));
    if(s.round >= ROUNDS){ g.phase='done'; let w = g.order[0]; g.order.forEach(k=>{ if((s.score[k]||0) > (s.score[w]||0)) w = k; }); g.winner = w; return true; }
    s.round++; deal(g); return true;
  }
  function check(sel, table){
    if(!sel.length) return '카드를 골라요';
    const nj = sel.filter(c=>c!==J); const r = nj.length ? nj[0] : J;
    if(nj.some(c=>c!==r)) return '같은 수끼리만 낼 수 있어요(깍두기는 함께 낼 수 있어요)';
    if(table){ if(sel.length !== table.n) return table.n+'장을 내야 해요'; if(r >= table.r) return table.r+'보다 작은 수만 낼 수 있어요'; }
    return null;
  }
  const SEL = {}; const PREV = {};
  BGP.register('rank', {
    title:'👑 작은 수가 왕 (달무티 방식)', n:68, gate:68, min:2, max:6, wide:true, fb:'rank', video:'https://www.youtube.com/watch?v=YQstOuEE_I4',
    what:'수가 작을수록 센 카드로, 손에 든 카드를 먼저 다 내는 사람이 이기는 카드 게임이에요. 1(왕)은 1장뿐, 12(떠돌이)는 12장 — 카드마다 개수가 달라서, 어떤 카드가 남았는지 세어 보면 유리해요.',
    info:'모둠 2~6명 · 디벗 1인 1대 · 3라운드',
    q:['어떤 카드를 언제 낼지 정할 때 무엇을 세어 보거나 따져 봤나요?','게임을 하면서 가장 재미있었던(또는 아쉬웠던) 순간은?'],
    guideTitle:'🃏 카드 계급 (작을수록 높아요)',
    guideHtml(){ return '<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center">'+ROLE.map((r,c)=> c ? '<div style="text-align:center;font-size:12px;color:#555"><span class="rk" style="--c:'+RC[c]+'"><i>'+(c===J?'🃏':c)+'</i><b>'+(c===J?'🃏':c)+'</b><small>'+ROLE_IC[c]+' '+r+'</small></span><br>'+(c===J?'2장':c+'장')+'</div>' : '').join('')+'</div><p class="hint" style="text-align:center">🃏 깍두기는 다른 카드와 함께 내면 그 수로 쓸 수 있어요.</p>'; },
    rules:['🎲 보드게임 「달무티」와 비슷한 방식으로 만든 우리 학교판 게임이에요(규칙 일부를 바꿨어요).',
           '카드는 1이 1장, 2가 2장, … 12가 12장, 깍두기(🃏 13) 2장. 수가 작을수록 센 카드예요. 카드를 모두 나눠 가져요.',
           '먼저 내는 사람은 같은 수 카드를 몇 장이든 내요. 다음 사람은 같은 장수로, 더 작은 수를 내거나 넘겨요.',
           '모두 넘기면 마지막에 낸 사람이 새로 시작해요. 깍두기는 다른 카드와 함께 내면 그 수로 쓸 수 있어요.',
           '카드를 먼저 다 낸 순서대로 등수! 1등부터 점수를 많이 받아요. 3라운드 점수 합이 가장 큰 사람이 승리.',
           '2라운드부터: 꼴찌는 가장 센 카드 2장을 1등에게 주고, 1등은 가장 약한 카드 2장을 돌려줘요(끝에서 2등↔2등은 1장, 자동).',
           '💡 카드 80장 중 1은 1장뿐, 12는 12장! 어떤 수가 남았을지 세어 보면 유리해요.'],
    init(order){ const g = { order, players:{}, s:{ round:1, score:{}, rank:[] } }; deal(g); return g.s; },
    summary(g,k){ const s=g.s||{}; return ' 🂠 '+arr((s.hands||{})[k]).length+' · ⭐ '+((s.score||{})[k]||0); },
    view(g, me, A0){
      // 12-22 고침: Firebase는 빈 {}·[]를 저장하지 않아 칸이 사라짐 → 그리기·저장 전에 채워 둔다(빈 게임판 오류)
      const FIX = g=>{ const s = g.s = g.s||{}; s.score = s.score||{}; s.rank = s.rank||[]; s.hands = s.hands||{}; s.out = s.out||[]; (g.order||[]).forEach(k=>{ s.hands[k] = s.hands[k]||[]; }); return g; }; FIX(g);
      const A = Object.assign({}, A0, { tx: fn => A0.tx(g2=> fn(FIX(g2))) });
      const s = g.s, E = BGP.esc;
      const cur = g.order[g.turn], myTurn = g.phase==='play' && cur===me;
      const hand = arr(s.hands[me]);
      const key = (A.id||'x')+me; const have = {}; hand.forEach(c=> have[c] = (have[c]||0)+1);
      const selc = SEL[key] || {}; Object.keys(selc).forEach(c=>{ if(!have[c]) delete selc[c]; else selc[c] = Math.min(selc[c], have[c]); });
      const sel = []; Object.keys(selc).forEach(c=>{ for(let i=0;i<selc[c];i++) sel.push(+c); });
      const P = PREV[A.id||'x'] || {}; const tk = s.table ? s.table.r+'x'+s.table.n+s.table.k+(g.turns||0) : '';
      const fresh = s.table && P.tk !== tk; PREV[A.id||'x'] = { tk };
      const card = (c, cls) => '<span class="rk'+(cls?' '+cls:'')+'" style="--c:'+RC[c]+'"><i>'+(c===J?'🃏':c)+'</i><b>'+(c===J?'🃏':c)+'</b><small>'+ROLE[c]+'</small></span>';
      let h = '<div class="tbl"><div class="tbar"><span>👑 '+s.round+' / '+ROUNDS+' 라운드</span><span>'+(s.table? s.table.n+'장 · '+s.table.r+'보다 작게' : '새로 시작')+'</span></div>';
      h += '<div class="pot">'+(s.table ? '<div class="set'+(fresh?' drop':'')+'">'+Array.from({length:s.table.n},(_,i)=> card(s.table.c ? s.table.c[i] : s.table.r)).join('')+'</div><small>'+E(name(g,s.table.k))+'이(가) 냄</small>' : '<span class="emp">'+E(name(g,cur))+'이(가) 아무 장수로 시작해요</span>')+'</div>';
      h += '<div class="ring">'+g.order.map((k,i)=>{ const p=g.players[k], n=arr(s.hands[k]).length, pl = arr(s.out).indexOf(k);
          return '<span class="seat'+(k===cur&&g.phase==='play'?' on':'')+(k===me?' me':'')+'">'+(pl>=0?'<b class="medal">'+(pl+1)+'등</b>':'')+'<span>'+E(p.no)+'번 '+E(p.name)+'<br><small>🂠 '+n+' · ⭐ '+(s.score[k]||0)+'</small></span></span>'; }).join('')+'</div></div>';
      h += '<div class="rkR">';
      if(g.phase==='play'){
        if(arr(s.out).indexOf(me) >= 0) h += '<p class="say">🎉 '+(arr(s.out).indexOf(me)+1)+'등으로 다 냈어요! 친구들을 응원해요.</p>';
        else if(myTurn){
          const err = check(sel, s.table);
          h += '<p class="say">🙋 내 차례! '+(s.table ? s.table.n+'장을 '+s.table.r+'보다 작은 수로 내거나 넘겨요.' : '같은 수 카드를 몇 장이든 골라 내요.')+'</p>'
            + '<div class="acts"><button class="b main go" data-a="play"'+(err?' disabled':'')+'>내기'+(sel.length?' ('+sel.length+'장)':'')+'</button>'+(s.table?'<button class="b" data-a="pass">넘기기</button>':'')+'</div>'
            + (sel.length && err ? '<p class="hint">👉 '+err+'</p>' : '');
        } else h += '<p class="say">⏳ '+E(name(g,cur))+' 차례예요.</p>';
        // 손패: 같은 수 카드를 장수만큼 모두 보여 준다(선생님 요청 12-18). 묶음의 i번째 카드를 누르면 i장을 고른다.
        h += '<p class="hint" style="margin:2px 0">'+(myTurn?'낼 만큼 카드를 눌러요 — 같은 수 3장 중 세 번째를 누르면 3장이 올라가요.':'')+'</p><div class="hand">'+Object.keys(have).map(Number).sort((a,b)=>a-b).map(c=>{ const n = selc[c]||0;
          return '<span class="fan">'+Array.from({length:have[c]},(_,i)=>'<button class="cbtn'+(i<n?' sel':'')+'" data-a="sel" data-c="'+c+'" data-i="'+(i+1)+'"'+(myTurn?'':' disabled')+'>'+card(c,'big')+'</button>').join('')+'<em>'+ROLE[c]+' '+have[c]+'장</em></span>'; }).join('')+'</div>';
      }
      h += '</div>';
      A.html('<div class="rkL">'+h+'</div>');
      A.on('sel', el=>{ const c = +el.dataset.c, cur = SEL[key] = selc; const nj = Object.keys(cur).filter(x=> cur[x] && +x!==J && +x!==c);
        if(c!==J && nj.length) nj.forEach(x=> delete cur[x]);   // 다른 수를 고르면 앞에 고른 수는 풀린다(광대는 함께)
        const i = +el.dataset.i; cur[c] = (cur[c] === i) ? i-1 : i;
        // 다시 그리기(저장 없음): 같은 판으로 view를 한 번 더 부른다
        BGP.GAMES.rank.view(g, me, A); });
      A.on('play', ()=>{ const pick = sel.slice(); SEL[key] = {};
        A.tx(g2=>{ const t = g2.s; if(g2.phase!=='play' || g2.order[g2.turn]!==me) return;
          const hd = arr(t.hands[me]).slice(); for(const c of pick){ const j = hd.indexOf(c); if(j<0) return; hd.splice(j,1); }
          if(check(pick, t.table)) return;
          const nj = pick.filter(c=>c!==J), r = nj.length ? nj[0] : J;
          t.hands[me] = hd; t.table = { r, n:pick.length, k:me, c:pick.slice().sort((a,b)=>a-b) }; t.pass = 0;
          BGP.addLog(g2, name(g2,me)+' '+(r===J?'깍두기':r)+' '+pick.length+'장');
          if(!hd.length){ t.out = arr(t.out).concat([me]); BGP.addLog(g2, name(g2,me)+' '+t.out.length+'등!'); if(endRoundIfNeeded(g2)) return g2; }
          advance(g2); return g2; }); });
      A.on('pass', ()=>{ SEL[key] = {}; A.tx(g2=>{ const t = g2.s; if(g2.order[g2.turn]!==me || !t.table) return;
        t.pass = (t.pass||0) + 1;
        const act = active(g2), others = act.filter(k=> k!==t.table.k).length;
        advance(g2);
        if(t.pass >= others){ // 모두 넘김 → 마지막에 낸 사람(다 냈으면 그다음 사람)이 새로 시작
          const lk = t.table.k; t.table = null; t.pass = 0;
          if(arr(t.hands[lk]).length) g2.turn = g2.order.indexOf(lk);
          else { g2.turn = g2.order.indexOf(lk); advance(g2); }
          BGP.addLog(g2, '모두 넘김 → '+name(g2, g2.order[g2.turn])+' 새로 시작');
        }
        return g2; }); });
    },
    css:`.tbl{background:radial-gradient(ellipse at 50% 35%,#2f7d57 0%,#1d5c3e 70%,#164a32 100%);border-radius:16px;padding:10px 8px 12px;box-shadow:inset 0 0 0 3px #8d6e63,inset 0 0 18px rgba(0,0,0,.45);color:#fff;margin:4px 0 10px}
      .tbar{display:flex;justify-content:space-between;font-weight:bold;font-size:14px;padding:0 4px 8px}
      .pot{min-height:120px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;background:rgba(0,0,0,.2);border-radius:12px;margin-bottom:8px;padding:8px}
      .emp{opacity:.8}.set{display:flex;gap:4px;flex-wrap:wrap;justify-content:center}
      .rk{position:relative;display:inline-flex;flex-direction:column;align-items:center;justify-content:space-between;width:54px;height:78px;border-radius:9px;background:linear-gradient(160deg,#fffdf6,#f3ead6);border:3px solid var(--c);color:var(--c);box-shadow:0 2px 4px rgba(0,0,0,.35);padding:3px 0;flex:none}
      .rk i{font-style:normal;font-size:11px;font-weight:bold;align-self:flex-start;margin-left:5px}.rk b{font-size:26px;line-height:1;font-family:'Jua',inherit}.rk small{font-size:9px;opacity:.8}
      .drop{animation:drop .45s cubic-bezier(.2,1.4,.5,1) both}@keyframes drop{from{transform:translateY(-40px) scale(1.2);opacity:0}to{transform:none;opacity:1}}
      .ring{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
      .seat{display:flex;align-items:center;gap:6px;border:2px solid rgba(255,255,255,.35);border-radius:10px;padding:4px 8px;font-size:13px;line-height:1.25;background:rgba(0,0,0,.18)}
      .seat.on{border-color:#ffeb3b;box-shadow:0 0 0 2px #ffeb3b}.seat.me{font-weight:bold}.medal{background:#ffd54f;color:#5d4037;border-radius:8px;padding:1px 5px;font-size:12px}
      .say{margin:6px 0;font-size:15px}.acts{display:flex;gap:8px;margin-bottom:6px}.acts .b{min-height:46px}
      .hand{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 0;padding:14px 8px 4px}
      .cbtn{border:none;background:none;padding:0;cursor:pointer;transition:transform .15s}
      .cbtn.sel{transform:translateY(-16px);z-index:2}.cbtn.sel .rk{box-shadow:0 0 0 3px #1565c0,0 4px 8px rgba(0,0,0,.4)}
      .cbtn:disabled{cursor:default;border:none!important;background:none!important;outline:none!important}
      .rk.big{width:52px;height:76px}.cbtn{margin:0 3px}.stk{position:relative;display:inline-block}.stk .sh{position:absolute;inset:0;transform:translate(4px,4px);border-radius:9px;background:#e0d6bd;border:2px solid #bbb}.stk .rk{position:relative}.stk em{position:absolute;left:50%;bottom:-16px;transform:translateX(-50%);font-style:normal;font-size:11px;color:#555;white-space:nowrap}.stk u{position:absolute;top:-8px;right:-8px;background:#1565c0;color:#fff;text-decoration:none;border-radius:50%;width:24px;height:24px;font-size:13px;font-weight:bold;display:flex;align-items:center;justify-content:center;border:2px solid #fff}.hand{gap:22px 6px}
      .fan{position:relative;display:inline-flex;padding-bottom:18px;margin:0 6px}.fan .cbtn{margin:0}.fan .cbtn+.cbtn{margin-left:-42px}.fan em{position:absolute;left:0;right:0;bottom:0;text-align:center;font-style:normal;font-size:11px;color:#555;white-space:nowrap}
      .rk small{white-space:nowrap;font-weight:bold;letter-spacing:-.3px}
      @media (min-width:1000px){.rkL{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start}.rkL .tbl{position:sticky;top:90px}.rkL .hand{justify-content:flex-start}}
      @media (min-width:760px){.rk,.rk.big{width:66px;height:96px}.rk b{font-size:32px}}`
  });
})();
