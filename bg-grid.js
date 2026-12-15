/* 🔢 학교판 격자 게임 3 (2026-12-15, 이름은 선생님 확정 전) — 4×4 내 판에 숫자 타일을 가로·세로 모두 커지게 채우는 게임.
   우리 판 규칙: 타일 1~20을 사람 수만큼 섞어 쓴다. 시작할 때 4장을 작은 수부터 대각선에 놓는다.
   내 차례: 주머니에서 한 장 뽑거나(→ 놓거나 버림) 가운데 공개 타일을 한 장 가져와(→ 꼭 놓음) 내 판에 놓는다.
   이미 있는 타일 자리에 놓으면 원래 타일은 가운데로 나간다. 16칸을 먼저 다 채우면 승리. */
(function(){
  const arr = v => Array.isArray(v) ? v : (v ? Object.values(v) : []);
  const grid = (s,k) => { const g = arr((s.grid||{})[k]); while(g.length<16) g.push(0); return g.map(x=>+x||0); };
  function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
  // idx 칸에 v를 놓아도 가로·세로가 모두 '커지는 순서'인가?
  function ok(g, idx, v){
    const r = Math.floor(idx/4), c = idx%4;
    for(let j=0;j<4;j++){ const x = g[r*4+j]; if(!x || j===c) continue; if(j<c && x>=v) return false; if(j>c && x<=v) return false; }
    for(let i=0;i<4;i++){ const x = g[i*4+c]; if(!x || i===r) continue; if(i<r && x>=v) return false; if(i>r && x<=v) return false; }
    return true;
  }
  const filled = g => g.filter(x=>x).length;
  const nm = (g,k) => g.players[k].no+'번';
  function endTurn(g2, me){
    const t = g2.s; t.hand = null; t.from = null; t.stage = 'take';
    if(filled(grid(t,me)) === 16){ g2.phase = 'done'; g2.winner = me; return; }
    if(!arr(t.bag).length){ // 주머니가 비면 그 차례로 끝: 가장 많이 채운 사람이 승리(같으면 먼저 한 사람)
      let w = g2.order[0]; g2.order.forEach(k=>{ if(filled(grid(t,k)) > filled(grid(t,w))) w = k; });
      g2.phase = 'done'; g2.winner = w; return;
    }
    BGP.nextTurn(g2);
  }
  BGP.register('grid', {
    title:'🍀 행운의 칸', n:64, gate:61, min:2, max:6,
    rules:['🎲 보드게임 「행운의 숫자」와 비슷한 방식으로 만든 우리 학교판 게임이에요(규칙 일부를 바꿨어요).','내 판은 4×4 칸이에요. 처음에 타일 4장이 작은 수부터 대각선에 놓여요.',
           '내 차례에는 ① 주머니에서 한 장 뽑기 또는 ② 가운데 공개 타일 한 장 가져오기 중 하나를 해요.',
           '가져온 타일을 내 판에 놓아요. 가로는 왼쪽→오른쪽, 세로는 위→아래로 갈수록 수가 커져야 해요(같은 수는 안 돼요).',
           '이미 타일이 있는 칸에 놓으면 원래 타일은 가운데로 나가요.',
           '주머니에서 뽑은 타일은 놓지 않고 가운데에 버릴 수도 있어요. 가운데에서 가져온 타일은 꼭 놓아야 해요.',
           '16칸을 먼저 다 채우면 승리!',
           '💡 이 칸에 올 수 있는 수는 어디부터 어디까지일까? 부등식으로 생각해 보세요.'],
    init(order){
      const bag = shuffle([].concat(...order.map(()=> Array.from({length:20}, (_,i)=> i+1))));
      const g = {};
      order.forEach(k=>{ // 서로 다른 4장을 뽑아 작은 수부터 대각선에
        const four = []; while(four.length < 4){ const v = bag.shift(); if(four.includes(v)) bag.push(v); else four.push(v); }
        four.sort((a,b)=>a-b); const m = Array(16).fill(0); [0,5,10,15].forEach((p,i)=> m[p] = four[i]); g[k] = m; });
      return { bag, market:[], grid:g, hand:null, from:null, stage:'take' };
    },
    summary(g, k){ return ' '+filled(grid(g.s||{},k))+'/16칸'; },
    view(g, me, A){
      const s = g.s, E = BGP.esc, myTurn = g.phase === 'play' && g.order[g.turn] === me, cur = g.order[g.turn], my = grid(s, me);
      const placing = myTurn && s.stage === 'place' && s.hand;
      let h = '<div class="gtop"><div><b>가운데 공개 타일</b> <span class="hint">(주머니 '+arr(s.bag).length+'장)</span><div class="mk">';
      const mk = arr(s.market);
      h += mk.length ? mk.map((v,i)=> '<button class="tl" data-a="buy" data-i="'+i+'"'+(myTurn&&s.stage==='take'?'':' disabled')+'>'+v+'</button>').join('') : '<span class="hint">아직 없어요</span>';
      h += '</div></div></div>';
      if(!myTurn && g.phase === 'play') h += '<p>⏳ '+E(g.players[cur].no)+'번 '+E(g.players[cur].name)+' 차례예요.</p>';
      if(myTurn && s.stage === 'take') h += '<p>뽑거나 가져올 타일을 골라요.</p><button class="b main" data-a="draw"'+(arr(s.bag).length?'':' disabled')+'>🎒 주머니에서 뽑기</button>';
      if(placing) h += '<p>가져온 타일 <span class="tl big">'+s.hand+'</span> 놓을 칸을 눌러요. <span class="hint">(놓을 수 있는 칸은 파란 테두리)</span></p>'+(s.from==='bag'?'<button class="b" data-a="drop">가운데에 버리기</button>':'');
      h += '<div class="mine"><b>내 판</b> <span class="hint">'+filled(my)+'/16칸</span><div class="gr">';
      my.forEach((v,i)=>{ const can = placing && ok(my, i, s.hand) && v !== s.hand;
        h += '<button class="cl'+(can?' can':'')+'" data-a="put" data-i="'+i+'"'+(can?'':' disabled')+'>'+(v||'')+'</button>'; });
      h += '</div></div><details class="others"><summary>친구들 판 보기</summary><div class="oth">';
      g.order.filter(k=>k!==me).forEach(k=>{ const o = grid(s,k); h += '<div><small>'+E(g.players[k].no)+'번 '+E(g.players[k].name)+' · '+filled(o)+'/16</small><div class="gr sm">'+o.map(v=>'<span class="cl">'+(v||'')+'</span>').join('')+'</div></div>'; });
      h += '</div></details>';
      A.html(h);
      A.on('draw', ()=> A.tx(g2=>{ const t=g2.s; if(g2.order[g2.turn]!==me || t.stage!=='take') return; const b = arr(t.bag); if(!b.length) return;
        t.hand = b.pop(); t.bag = b; t.from = 'bag'; t.stage = 'place'; return g2; }));
      A.on('buy', el=> A.tx(g2=>{ const t=g2.s; if(g2.order[g2.turn]!==me || t.stage!=='take') return; const m = arr(t.market), i = +el.dataset.i; if(i>=m.length) return;
        t.hand = m.splice(i,1)[0]; t.market = m; t.from = 'market'; t.stage = 'place'; return g2; }));
      A.on('drop', ()=> A.tx(g2=>{ const t=g2.s; if(g2.order[g2.turn]!==me || t.stage!=='place' || t.from!=='bag') return;
        t.market = arr(t.market).concat([t.hand]); BGP.addLog(g2, nm(g2,me)+': '+t.hand+' 가운데에 버림'); endTurn(g2, me); return g2; }));
      A.on('put', el=> A.tx(g2=>{ const t=g2.s; if(g2.order[g2.turn]!==me || t.stage!=='place') return;
        const gg = grid(t, me), i = +el.dataset.i; if(!ok(gg, i, t.hand)) return;
        const old = gg[i]; gg[i] = t.hand; t.grid[me] = gg;
        if(old) t.market = arr(t.market).concat([old]);
        BGP.addLog(g2, nm(g2,me)+': '+t.hand+' 놓음'+(old?' ('+old+' 가운데로)':''));
        endTurn(g2, me); return g2; }));
    },
    css:`.mk{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
      .tl{display:inline-flex;align-items:center;justify-content:center;min-width:44px;height:44px;border:2px solid #1565c0;border-radius:8px;background:#fff;color:#1a237e;font-size:18px;font-weight:bold;font-family:inherit;cursor:pointer}
      .tl:disabled{border-style:dashed;border-color:#bbb;color:#999;cursor:default}.tl.big{min-width:40px;height:40px;cursor:default}
      .mine{margin-top:10px}.gr{display:grid;grid-template-columns:repeat(4,56px);gap:6px;margin-top:6px}
      .cl{width:56px;height:56px;border:2px solid #cfd3dc;border-radius:10px;background:#fff;font-size:20px;font-weight:bold;color:#1a237e;font-family:inherit;display:flex;align-items:center;justify-content:center}
      .cl.can{border-color:#1565c0;border-width:3px;cursor:pointer}.cl:disabled{opacity:1;cursor:default}
      .gr.sm{grid-template-columns:repeat(4,28px);gap:3px}.gr.sm .cl{width:28px;height:28px;font-size:12px;border-width:1px;border-radius:5px}
      .others{margin-top:10px}.others summary{cursor:pointer;color:#1a237e;font-weight:bold}.oth{display:flex;flex-wrap:wrap;gap:12px;margin-top:6px}`
  });
})();
