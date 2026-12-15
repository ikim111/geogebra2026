/* ⛰️ SUM PEAK (학교판, 이름은 선생님 확정 전, 2026-12-15) — 주사위 4개를 두 쌍으로 나눈 합으로 2~12번 길을 오르는 확률 게임.
   우리 판 규칙: 길 길이 = (주사위 두 개로 그 합이 나오는 경우의 수) + 2 → 2·12번 3칸 … 7번 8칸.
   한 차례에 새로 오를 수 있는 길은 3개까지. 갈 길이 없으면 이번 차례에 오른 것이 사라진다. 길 3개를 먼저 차지하면 승리. */
(function(){
  const SUMS = [2,3,4,5,6,7,8,9,10,11,12];
  const WAYS = s => 6 - Math.abs(7 - s);
  const LEN = s => WAYS(s) + 2;
  const COLORS = ['#1565c0','#d81b60','#00897b','#ef6c00','#6d4c41','#5e35b1'];
  const d6 = () => 1 + Math.floor(Math.random()*6);
  const pairings = d => [[d[0]+d[1], d[2]+d[3]], [d[0]+d[2], d[1]+d[3]], [d[0]+d[3], d[1]+d[2]]];
  function canUse(s, sum, me){
    if(s.claimed && s.claimed[sum] != null) return false;
    const cur = ((s.temp||{})[sum] != null) ? s.temp[sum] : (((s.pos||{})[me]||{})[sum] || 0);
    return cur < LEN(sum);
  }
  // 이 쌍을 골랐을 때 실제로 오를 수 있는 합 목록
  function moves(s, pair, me){
    const t = Object.assign({}, s.temp||{}); const out = [];
    pair.forEach(sum=>{
      if(!canUse(Object.assign({}, s, {temp:t}), sum, me)) return;
      if(t[sum] == null && Object.keys(t).length >= 3) return;
      const base = t[sum] != null ? t[sum] : (((s.pos||{})[me]||{})[sum] || 0);
      t[sum] = base + 1; out.push(sum);
    });
    return out;
  }
  BGP.register('climb', {
    title:'⛰️ 정상까지', n:62, min:2, max:6,
    rules:['🎲 보드게임 「CAN\'T STOP」와 비슷한 방식으로 만든 우리 학교판 게임이에요(규칙 일부를 바꿨어요).','주사위 4개를 굴린 뒤 두 개씩 두 쌍으로 나눠 합 두 개를 만들어요.',
           '그 합의 번호 길에서 한 칸씩 올라가요. 한 차례에 새로 오를 수 있는 길은 3개까지예요.',
           '계속 굴릴지(🎲) 멈출지(✋) 골라요. 멈추면 올라간 자리가 저장돼요.',
           '어떤 쌍으로도 오를 길이 없으면 이번 차례에 오른 것이 모두 사라져요.',
           '길 꼭대기에 도착하면 그 길은 내 것! 길 3개를 먼저 차지하면 승리예요.',
           '💡 길 길이가 왜 다를까? 두 주사위 합의 경우의 수를 떠올려 보세요.'],
    init(order){ const pos = {}; order.forEach(k=> pos[k] = {}); return { pos, claimed:{}, temp:null, dice:null, stage:'roll' }; },
    view(g, me, A){
      const s = g.s, E = BGP.esc, myTurn = g.phase === 'play' && g.order[g.turn] === me, cur = g.order[g.turn];
      const col = k => COLORS[g.order.indexOf(k) % 6];
      let h = '<div class="board">';
      SUMS.forEach(sum=>{
        const L = LEN(sum), owner = s.claimed[sum];
        h += '<div class="row'+(owner!=null?' done':'')+'"><b class="lab">'+sum+'</b><div class="cells">';
        for(let i=1;i<=L;i++){
          let dots = '';
          g.order.forEach(k=>{ if(((s.pos[k]||{})[sum]||0) === i) dots += '<i style="background:'+col(k)+'"></i>'; });
          if(s.temp && s.temp[sum] === i) dots += '<i class="tmp" style="border-color:'+col(cur)+'">⛺</i>';
          h += '<span class="cell'+(owner!=null?'" style="background:'+col(owner)+'33':'')+'">'+dots+'</span>';
        }
        h += '</div><small>'+(owner!=null ? '🚩'+E(g.players[owner].no)+'번' : L+'칸')+'</small></div>';
      });
      h += '</div><div class="who">'+g.order.map(k=>'<span style="border-color:'+col(k)+'"><i style="background:'+col(k)+'"></i>'+E(g.players[k].no)+'번 '+E(g.players[k].name)+' 🚩'+Object.values(s.claimed).filter(x=>x===k).length+'</span>').join('')+'</div>';
      h += '<div class="act">';
      if(!myTurn && g.phase === 'play') h += '<p>⏳ '+E(g.players[cur].no)+'번 '+E(g.players[cur].name)+' 차례예요.</p>';
      if(s.dice) h += '<p class="dice">'+s.dice.map(d=>'<span>'+d+'</span>').join('')+'</p>';
      if(myTurn && s.stage === 'roll') h += '<button class="b main" data-a="roll">🎲 주사위 굴리기</button>';
      if(myTurn && s.stage === 'pick'){
        h += '<p>어떤 쌍으로 오를까요?</p>';
        pairings(s.dice).forEach((p,i)=>{ const m = moves(s,p,me); h += '<button class="b" data-a="pick" data-i="'+i+'"'+(m.length?'':' disabled')+'>'+p[0]+'과 '+p[1]+(m.length? ' → '+m.join('·')+'번 길 오르기' : ' (갈 수 없음)')+'</button>'; });
      }
      if(myTurn && s.stage === 'decide') h += '<button class="b main" data-a="roll">🎲 또 굴리기</button><button class="b ok" data-a="stop">✋ 멈추고 저장</button>';
      h += '</div>';
      A.html(h);
      A.on('roll', ()=> A.tx(g2=>{ const t=g2.s; if(g2.order[g2.turn]!==me || (t.stage!=='roll'&&t.stage!=='decide')) return;
        t.dice = [d6(),d6(),d6(),d6()];
        if(pairings(t.dice).every(p=> moves(t,p,me).length===0)){ BGP.addLog(g2, g2.players[me].no+'번: '+t.dice.join(',')+' → 오를 길이 없어 이번 차례 실패!'); t.temp=null; t.stage='roll'; t.dice=null; BGP.nextTurn(g2); }
        else t.stage='pick';
        return g2; }));
      A.on('pick', el=> A.tx(g2=>{ const t=g2.s; if(g2.order[g2.turn]!==me || t.stage!=='pick') return;
        const p = pairings(t.dice)[+el.dataset.i], m = moves(t,p,me); if(!m.length) return;
        t.temp = t.temp || {}; m.forEach(sum=>{ t.temp[sum] = (t.temp[sum]!=null ? t.temp[sum] : ((t.pos[me]||{})[sum]||0)) + 1; });
        BGP.addLog(g2, g2.players[me].no+'번: '+m.join('·')+'번 길 한 칸'); t.stage='decide'; return g2; }));
      A.on('stop', ()=> A.tx(g2=>{ const t=g2.s; if(g2.order[g2.turn]!==me || t.stage!=='decide') return;
        t.pos[me] = t.pos[me] || {};
        Object.keys(t.temp||{}).forEach(sum=>{ t.pos[me][sum] = t.temp[sum]; if(t.temp[sum] >= LEN(+sum)) t.claimed[sum] = me; });
        BGP.addLog(g2, g2.players[me].no+'번: 멈추고 저장 ✋');
        t.temp=null; t.dice=null; t.stage='roll';
        if(Object.values(t.claimed).filter(x=>x===me).length >= 3){ g2.phase='done'; g2.winner=me; }
        else if(SUMS.every(n=> t.claimed[n] != null)){ // 5~6명이면 길이 모두 차지되어도 3개가 안 될 수 있음 → 가장 많이 차지한 사람 승리(GPT 검토 12-15)
          const cnt = k=> Object.values(t.claimed).filter(x=>x===k).length; let w = me; g2.order.forEach(k=>{ if(cnt(k) > cnt(w)) w = k; });
          g2.phase='done'; g2.winner=w; }
        else BGP.nextTurn(g2);
        return g2; }));
    },
    css:`.board{display:flex;flex-direction:column;gap:4px;margin:6px 0}
      .row{display:flex;align-items:center;gap:6px}.row .lab{width:24px;text-align:right}.row small{width:44px;font-size:12px;color:#666}
      .cells{display:flex;gap:3px;flex:1}.cell{flex:0 0 28px;height:28px;border:1.5px solid #9aa3c7;border-radius:6px;display:flex;align-items:center;justify-content:center;gap:1px;flex-wrap:wrap}
      .cell i{width:9px;height:9px;border-radius:50%;display:inline-block}.cell i.tmp{width:auto;height:auto;background:none;font-style:normal;font-size:13px}
      .who{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.who span{border:2px solid;border-radius:8px;padding:3px 8px;font-size:13px}.who i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:4px}
      .dice span{display:inline-flex;width:40px;height:40px;border:2px solid #1a237e;border-radius:8px;align-items:center;justify-content:center;font-size:20px;font-weight:bold;margin-right:6px}`
  });
})();
