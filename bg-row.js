/* 🃏 학교판 카드 게임 2 (2026-12-15, 이름은 선생님 확정 전) — 숫자 카드를 동시에 내고 작은 수부터 네 줄에 이어 붙이는 게임.
   우리 판 규칙: 카드 1~100, 한 사람 10장, 한 줄은 다섯 장까지(여섯째를 놓으면 그 줄 다섯 장을 가져감).
   벌점: 제곱수 3점, 5의 배수 2점, 나머지 1점(100은 제곱수라 3점). 10판 뒤 벌점이 가장 적은 사람이 승리. */
(function(){
  const PEN = c => (Math.round(Math.sqrt(c))**2 === c) ? 3 : (c % 5 === 0 ? 2 : 1);
  const sum = a => (a||[]).reduce((t,c)=> t + PEN(c), 0);
  const arr = v => Array.isArray(v) ? v : (v ? Object.values(v) : []);
  function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
  function name(g,k){ return g.players[k].no+'번'; }
  // 낸 카드를 작은 수부터 차례로 놓는다. 어느 줄에도 못 놓는 카드가 나오면 그 사람이 가져갈 줄을 고를 때까지 멈춘다.
  function resolve(g){
    const s = g.s;
    while(s.queue && s.queue.length){
      const [k, c] = s.queue[0];
      const rows = s.rows.map(arr);
      let best = -1;
      rows.forEach((r,i)=>{ const last = r[r.length-1]; if(last < c && (best < 0 || last > rows[best][rows[best].length-1])) best = i; });
      if(best < 0){ s.stage = 'choose'; s.chooser = k; s.chooseCard = c; return; }
      if(rows[best].length >= 5){
        s.pen[k] = arr(s.pen[k]).concat(rows[best]);
        BGP.addLog(g, name(g,k)+' '+c+' → '+(best+1)+'번 줄 여섯째! 다섯 장('+sum(rows[best])+'점) 가져감');
        rows[best] = [c];
      } else { rows[best].push(c); }
      s.rows = rows; s.queue.shift();
    }
    s.queue = null; s.stage = 'pick'; s.chooser = null; s.chooseCard = null; s.picks = {};
    s.round = (s.round||0) + 1;
    if(g.order.every(k=> arr(s.hands[k]).length === 0)){
      g.phase = 'done';
      let w = g.order[0]; g.order.forEach(k=>{ if(sum(arr(s.pen[k])) < sum(arr(s.pen[w]))) w = k; });
      g.winner = w;
    }
  }
  BGP.register('row', {
    title:'🃏 여섯은 안 돼', n:63, gate:59, min:2, max:6,
    rules:['🎲 보드게임 「젝스님트」와 비슷한 방식으로 만든 우리 학교판 게임이에요(규칙 일부를 바꿨어요).','모두 숫자 카드 10장을 받아요. 가운데에는 카드가 한 장씩 놓인 줄 4개가 있어요.',
           '모두 동시에 카드 한 장을 몰래 골라요. 다 고르면 한꺼번에 공개돼요.',
           '작은 카드부터 차례로, 끝 카드가 내 카드보다 작은 줄 중 가장 가까운 줄 끝에 붙여요.',
           '한 줄에는 다섯 장까지! 여섯째로 놓게 되면 그 줄 다섯 장을 가져가고(벌점) 내 카드가 새 줄이 돼요.',
           '내 카드가 모든 줄 끝보다 작으면 줄 하나를 골라 가져가고, 내 카드가 새 줄이 돼요.',
           '벌점: 제곱수 3점, 5의 배수 2점, 나머지 1점. 10판 뒤 벌점이 가장 적은 사람이 이겨요.',
           '💡 어떤 카드를 내야 안전할까? 다른 사람이 낼 수를 생각해 보세요.'],
    init(order){
      const deck = shuffle(Array.from({length:100}, (_,i)=> i+1));
      const hands = {}, pen = {};
      order.forEach(k=>{ hands[k] = deck.splice(0,10).sort((a,b)=>a-b); pen[k] = []; });
      const rows = [0,1,2,3].map(()=> [deck.pop()]);
      return { hands, pen, rows, picks:{}, queue:null, stage:'pick', round:0 };
    },
    summary(g, k){ return ' 벌점 '+sum(arr(((g.s||{}).pen||{})[k])); },
    previewMe(g){ const s = g.s||{}; if(s.stage==='choose') return s.chooser; return g.order.find(k=> (s.picks||{})[k]==null) || g.order[0]; },
    turnOf(g){ const s = g.s||{}; if(s.stage==='choose') return s.chooser; return null; },
    view(g, me, A){
      const s = g.s, E = BGP.esc, picks = s.picks || {};
      const cardH = (c, extra) => '<span class="nc'+(PEN(c)===3?' p3':PEN(c)===2?' p2':'')+'"'+(extra||'')+'><b>'+c+'</b><small>'+'●'.repeat(PEN(c))+'</small></span>';
      let h = '<p class="hint">'+Math.min((s.round||0)+1,10)+' / 10판</p><div class="rows">';
      s.rows.forEach((r,i)=>{ r = arr(r); h += '<div class="rw"><b class="lab">'+(i+1)+'</b>'+r.map(c=>cardH(c)).join('')+'<span class="slot">'+(r.length>=5?'⚠️ 다음은 여섯째':'')+'</span>'+(s.stage==='choose'&&s.chooser===me?'<button class="b red" data-a="take" data-i="'+i+'">이 줄 가져가기 ('+sum(r)+'점)</button>':'')+'</div>'; });
      h += '</div><div class="who">'+g.order.map(k=>'<span>'+(picks[k]!=null?'✔ ':'… ')+E(g.players[k].no)+'번 '+E(g.players[k].name)+' · 벌점 '+sum(arr(s.pen[k]))+'</span>').join('')+'</div>';
      if(s.stage === 'choose'){
        h += '<p>'+(s.chooser===me ? '🙋 내 카드 <b>'+s.chooseCard+'</b>이(가) 모든 줄 끝보다 작아요. 가져갈 줄을 골라 주세요.' : '⏳ '+E(g.players[s.chooser].no)+'번이 가져갈 줄을 고르는 중이에요.')+'</p>';
      } else if(g.phase === 'play'){
        const mine = picks[me];
        h += '<p>'+(mine!=null ? '✔ <b>'+mine+'</b>을(를) 냈어요. 친구들을 기다려요.' : '낼 카드를 하나 골라요.')+'</p><div class="hand">';
        arr(s.hands[me]).forEach(c=>{ h += '<button class="cbtn" data-a="pick" data-c="'+c+'"'+(mine!=null?' disabled':'')+'>'+cardH(c)+'</button>'; });
        h += '</div>';
      }
      A.html(h);
      A.on('pick', el=> A.tx(g2=>{ const t = g2.s; if(t.stage!=='pick' || (t.picks||{})[me]!=null) return;
        const c = +el.dataset.c, hand = arr(t.hands[me]); if(hand.indexOf(c) < 0) return;
        t.hands[me] = hand.filter(x=>x!==c); t.picks = t.picks || {}; t.picks[me] = c;
        if(g2.order.every(k=> t.picks[k]!=null)){
          t.queue = g2.order.map(k=>[k, t.picks[k]]).sort((a,b)=> a[1]-b[1]);
          BGP.addLog(g2, '공개: '+t.queue.map(q=> name(g2,q[0])+' '+q[1]).join(', '));
          resolve(g2);
        }
        return g2; }));
      A.on('take', el=> A.tx(g2=>{ const t = g2.s; if(t.stage!=='choose' || t.chooser!==me) return;
        const i = +el.dataset.i, rows = t.rows.map(arr), c = t.chooseCard;
        t.pen[me] = arr(t.pen[me]).concat(rows[i]);
        BGP.addLog(g2, name(g2,me)+' '+c+' → '+(i+1)+'번 줄('+sum(rows[i])+'점) 가져감');
        rows[i] = [c]; t.rows = rows; t.queue = arr(t.queue); t.queue.shift();
        resolve(g2); return g2; }));
    },
    css:`.rows{display:flex;flex-direction:column;gap:6px;margin:6px 0}
      .rw{display:flex;align-items:center;gap:4px;flex-wrap:wrap}.rw .lab{width:18px}
      .nc{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;width:42px;height:52px;border:2px solid #1a237e;border-radius:7px;background:#fff;line-height:1.1}
      .nc b{font-size:16px}.nc small{font-size:9px;color:#1a237e}.nc.p2 small{color:#ef6c00}.nc.p3 small{color:#c62828}
      .slot{font-size:12px;color:#e65100}
      .who{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.who span{border:2px solid #9aa3c7;border-radius:8px;padding:3px 8px;font-size:13px}
      .hand{display:flex;flex-wrap:wrap;gap:6px}.cbtn{border:none;background:none;padding:0;cursor:pointer;min-height:52px}
      .cbtn:disabled{opacity:.4;cursor:default}.b.red{border-color:#c62828;color:#c62828;min-height:44px}`
  });
})();
