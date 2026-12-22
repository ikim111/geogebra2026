/* 🃏 학교판 카드 게임 2 (2026-12-15, 이름은 선생님 확정 전) — 숫자 카드를 동시에 내고 작은 수부터 네 줄에 이어 붙이는 게임.
   우리 판 규칙: 카드 1~100, 한 사람 10장, 한 줄은 다섯 장까지(여섯째를 놓으면 그 줄 다섯 장을 가져감).
   벌점: 제곱수 3점, 5의 배수 2점, 나머지 1점(100은 제곱수라 3점). 10판 뒤 벌점이 가장 적은 사람이 승리. */
(function(){
  const PEN = c => (Math.round(Math.sqrt(c))**2 === c) ? 3 : (c % 5 === 0 ? 2 : 1);
  const sum = a => (a||[]).reduce((t,c)=> t + PEN(c), 0);
  const arr = v => Array.isArray(v) ? v : (v ? Object.values(v) : []);
  const PREV = {}; let TIMER = null;
  const PICK_SEC = 30, CH_SEC = 20;   // 시간제한(원래 게임엔 없음, 수업용으로 넣음): 카드 고르기 30초, 줄 고르기 20초
  // 시간이 다 되면: 아직 안 고른 사람은 손의 카드 중 하나를 무작위로 내고, 줄 고르기는 벌점이 가장 적은 줄을 가져간다
  function autoPlay(A){ A.tx(g2=>{ const t = g2.s; if(g2.phase!=='play' || !t.at || Date.now()-t.at < ((t.stage==='choose'?CH_SEC:PICK_SEC)-1)*1000) return;
      if(t.stage==='choose'){ const rows = t.rows.map(arr); let bi = 0; rows.forEach((r,i)=>{ if(sum(r) < sum(rows[bi])) bi = i; });
        const k = t.chooser, c = t.chooseCard; t.pen[k] = arr(t.pen[k]).concat(rows[bi]);
        BGP.addLog(g2, name(g2,k)+' 시간 끝 → '+(bi+1)+'번 줄('+sum(rows[bi])+'점) 자동으로 가져감'); rows[bi] = [c]; t.rows = rows; t.queue = arr(t.queue); t.queue.shift(); resolve(g2); return g2; }
      t.picks = t.picks || {}; let any = false;
      g2.order.forEach(k=>{ if(t.picks[k]==null){ const hd = arr(t.hands[k]); if(!hd.length) return; const c = hd[Math.floor(Math.random()*hd.length)]; t.hands[k] = hd.filter(x=>x!==c); t.picks[k] = c; any = true; BGP.addLog(g2, name(g2,k)+' 시간 끝 → 카드 자동으로 냄'); } });
      if(!any) return;
      t.queue = g2.order.map(k=>[k, t.picks[k]]).sort((a,b)=> a[1]-b[1]);
      t.last = { r:(t.round||0)+1, q:t.queue.map(q=>q.slice()) };
      resolve(g2); return g2; }); }
  // 효과음(기본 꺼짐, 🔇 단추로 켬): 소리 파일 없이 짧은 음만 만든다
  const SND = { on: (()=>{ try{ return !!localStorage.getItem('bgSnd'); }catch(e){ return false; } })(), ctx:null,
    play(kind){ if(!this.on) return; try{ const C = this.ctx || (this.ctx = new (window.AudioContext||window.webkitAudioContext)());
      const o = C.createOscillator(), v = C.createGain(); o.connect(v); v.connect(C.destination);
      const t0 = C.currentTime; o.type = kind==='bad' ? 'sawtooth' : 'triangle';
      o.frequency.setValueAtTime(kind==='bad'?220:660, t0); o.frequency.exponentialRampToValueAtTime(kind==='bad'?110:990, t0+0.15);
      v.gain.setValueAtTime(0.12, t0); v.gain.exponentialRampToValueAtTime(0.001, t0+0.25); o.start(t0); o.stop(t0+0.26); }catch(e){} } };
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
      if(best < 0){ s.stage = 'choose'; s.chooser = k; s.chooseCard = c; s.at = Date.now(); return; }
      if(rows[best].length >= 5){
        s.pen[k] = arr(s.pen[k]).concat(rows[best]);
        BGP.addLog(g, name(g,k)+' '+c+' → '+(best+1)+'번 줄 여섯째! 다섯 장('+sum(rows[best])+'점) 가져감');
        rows[best] = [c];
      } else { rows[best].push(c); }
      s.rows = rows; s.queue.shift();
    }
    s.queue = null; s.stage = 'pick'; s.chooser = null; s.chooseCard = null; s.picks = {}; s.at = Date.now();
    s.round = (s.round||0) + 1;
    if(g.order.every(k=> arr(s.hands[k]).length === 0)){
      g.phase = 'done';
      let w = g.order[0]; g.order.forEach(k=>{ if(sum(arr(s.pen[k])) < sum(arr(s.pen[w]))) w = k; });
      g.winner = w;
    }
  }
  BGP.register('row', {
    title:'🃏 여섯은 안 돼 (젝스님트 방식)', n:63, gate:59, min:2, max:6, wide:true, fb:'sixnimmt', video:'https://www.youtube.com/watch?v=9q7SQ6ylIug',
    what:'1~100 숫자 카드를 네 줄에 놓다가, 한 줄의 여섯 번째 카드를 놓게 되면 그 줄을 벌점으로 가져가는 게임이에요. 보드게임 「젝스님트」와 비슷한 방식의 학교판이에요.',
    info:'모둠 2~6명 · 디벗 1인 1대 · 한 판에 카드 10장',
    q:['어떤 카드를 낼 때 가장 고민했나요?','벌점을 피한 나만의 방법은?'],
    rules:['🎲 보드게임 「젝스님트」와 비슷한 방식으로 만든 우리 학교판 게임이에요(규칙 일부를 바꿨어요).','모두 숫자 카드 10장을 받아요. 가운데에는 카드가 한 장씩 놓인 줄 4개가 있어요.',
           '모두 동시에 카드 한 장을 몰래 골라요. 다 고르면 한꺼번에 공개돼요.',
           '작은 카드부터 차례로, 끝 카드가 내 카드보다 작은 줄 중 가장 가까운 줄 끝에 붙여요.',
           '한 줄에는 다섯 장까지! 여섯째로 놓게 되면 그 줄 다섯 장을 가져가고(벌점) 내 카드가 새 줄이 돼요.',
           '내 카드가 모든 줄 끝보다 작으면 줄 하나를 골라 가져가고, 내 카드가 새 줄이 돼요.',
           '벌점: 제곱수 3점, 5의 배수 2점, 나머지 1점(25·100처럼 둘 다면 제곱수 3점). 손의 카드 10장을 다 내면 끝! 벌점이 가장 적은 사람이 이겨요.',
           '💡 어떤 카드를 내야 안전할까? 다른 사람이 낼 수를 생각해 보세요.'],
    init(order){
      const deck = shuffle(Array.from({length:100}, (_,i)=> i+1));
      const hands = {}, pen = {};
      order.forEach(k=>{ hands[k] = deck.splice(0,10).sort((a,b)=>a-b); pen[k] = []; });
      const rows = [0,1,2,3].map(()=> [deck.pop()]);
      return { hands, pen, rows, picks:{}, queue:null, stage:'pick', round:0, at:Date.now() };
    },
    summary(g, k){ return ' 벌점 '+sum(arr(((g.s||{}).pen||{})[k])); },
    previewMe(g){ const s = g.s||{}; if(s.stage==='choose') return s.chooser; return g.order.find(k=> (s.picks||{})[k]==null) || g.order[0]; },
    turnOf(g){ const s = g.s||{}; if(s.stage==='choose') return s.chooser; return null; },
    view(g, me, A0){
      // 12-22 고침: Firebase는 빈 {}·[]를 저장하지 않아 칸이 사라짐 → 그리기·저장 전에 채워 둔다(빈 게임판 오류)
      const FIX = g=>{ const s = g.s = g.s||{}; s.hands = s.hands||{}; s.pen = s.pen||{}; s.picks = s.picks||{}; (g.order||[]).forEach(k=>{ s.hands[k] = s.hands[k]||[]; s.pen[k] = s.pen[k]||[]; }); return g; }; FIX(g);
      const A = Object.assign({}, A0, { tx: fn => A0.tx(g2=> fn(FIX(g2))) });
      const s = g.s, E = BGP.esc, picks = s.picks || {};
      // 움직임: 앞 화면과 비교해 새로 놓인 카드·가져간 줄·새 공개를 찾는다(화면 꾸밈만, 저장 안 함)
      const P = PREV[A.id||'x'] || {}; const rowsNow = s.rows.map(arr);
      const newC = {}, taken = {};
      rowsNow.forEach((r,i)=>{ const o = (P.rows||[])[i]; if(!o) return;
        if(r.length < o.length || (r.length===1 && o[0]!==r[0])) taken[i] = sum(o);
        r.forEach((c,j)=>{ if(o.indexOf(c)<0) newC[c] = 1; }); });
      const lastKey = s.last ? s.last.r+':'+s.last.q.map(q=>q[1]).join(',') : '';
      const freshReveal = lastKey && P.lastKey !== undefined && P.lastKey !== lastKey;
      const myPen = sum(arr(s.pen[me])), penUp = P.myPen!=null && myPen > P.myPen;
      if(P.rows && (Object.keys(newC).length || freshReveal)) SND.play(Object.keys(taken).length ? 'bad' : 'card');
      PREV[A.id||'x'] = { rows: rowsNow, lastKey, myPen };
      const card = (c, cls, st) => '<span class="nc t'+PEN(c)+(cls?' '+cls:'')+'"'+(st?' style="'+st+'"':'')+'><i>'+'●'.repeat(PEN(c))+'</i><b>'+c+'</b><i class="bt">'+'●'.repeat(PEN(c))+'</i></span>';
      let h = '<div class="tbl"><div class="tbar"><span>🃏 카드 내기 '+Math.min((s.round||0)+(g.phase==='done'?0:1),10)+' / 10</span>'
        + '<button class="snd" data-a="snd">'+(SND.on?'🔊':'🔇')+'</button></div>';
      if(s.last && s.last.q){
        h += '<div class="rev'+(freshReveal?' go':'')+'"><span class="rl">공개!</span>'+s.last.q.map((q,i)=>
          '<span class="rc"><span class="flip" style="animation-delay:'+(i*0.18)+'s"><span class="fb"></span>'+card(q[1],'ff')+'</span><small>'+E(g.players[q[0]].no)+'번</small></span>').join('')+'</div>';
      }
      h += '<div class="rows">';
      rowsNow.forEach((r,i)=>{
        h += '<div class="rw'+(taken[i]!=null?' gone':'')+'"><b class="lab">'+(i+1)+'</b>';
        for(let j=0;j<6;j++){
          const c = r[j];
          if(c!=null) h += card(c, newC[c]?'drop':'', newC[c]?'animation-delay:'+(Object.keys(newC).indexOf(String(c))*0.25+0.5)+'s':'');
          else h += '<span class="sl'+(j===5?' s6':'')+'">'+(j===5?'✋':'')+'</span>';
        }
        if(taken[i]!=null) h += '<span class="pop">+'+taken[i]+'점</span>';
        if(s.stage==='choose' && s.chooser===me) h += '<button class="tk" data-a="take" data-i="'+i+'">가져가기<br>'+sum(r)+'점</button>';
        h += '</div>';
      });
      h += '</div></div><div class="seats">'+g.order.map(k=>{
          const p = g.players[k], done = picks[k]!=null;
          const wait = g.phase==='play' && (s.stage==='choose' ? s.chooser===k : !done);
          return '<span class="seat'+(k===me?' me':'')+(wait?' on':'')+'">'+(wait?'<b class="wt">'+(s.stage==='choose'?'고르는 중':'생각 중')+'</b>':'')+'<span class="mini'+(done?' on':'')+'"></span><span>'+E(p.no)+'번 '+E(p.name)+'<br><small>벌점 <b class="pn'+(k===me&&penUp?' up':'')+'">'+sum(arr(s.pen[k]))+'</b></small></span></span>'; }).join('')+'</div>';
      h += '</div><div class="rwR">';   // 디벗 가로: 판 왼쪽 · 손패 오른쪽(선생님 12-18)
      const LIM = s.stage==='choose' ? CH_SEC : PICK_SEC;
      if(g.phase==='play') h += '<div class="tm"><div class="tmb" id="tmb"></div><span id="tmt"></span></div>';
      if(s.stage === 'choose'){
        h += '<p class="say">'+(s.chooser===me ? '🙋 내 카드 <b>'+s.chooseCard+'</b>이(가) 모든 줄 끝보다 작아요. 가져갈 줄을 골라 주세요.' : '⏳ '+E(g.players[s.chooser].no)+'번이 가져갈 줄을 고르는 중이에요.')+'</p>';
      } else if(g.phase === 'play'){
        const mine = picks[me], hand = arr(s.hands[me]), n = hand.length;
        h += '<p class="say">'+(mine!=null ? '✔ <b>'+mine+'</b>을(를) 냈어요. 친구들을 기다려요.' : '👇 낼 카드를 하나 눌러요.')+'</p><div class="hand">';
        hand.forEach((c,i)=>{
          h += '<button class="cbtn" data-a="pick" data-c="'+c+'"'+(mine!=null?' disabled':'')+'>'+card(c,'big')+'</button>'; });
        h += '</div>';
      }
      A.html('<div class="rwL"><div>'+h+'</div></div>');
      clearInterval(TIMER);
      if(g.phase==='play' && s.at){
        const tick = ()=>{ const left = Math.max(0, Math.ceil(LIM - (Date.now()-s.at)/1000)); const b = document.getElementById('tmb'), tx = document.getElementById('tmt');
          if(!b){ clearInterval(TIMER); return; }
          b.style.width = (left/LIM*100)+'%'; b.classList.toggle('low', left<=10);
          tx.textContent = '⏱ '+left+'초'+(s.stage==='choose'?' — 줄 고르기':' — 카드 고르기')+(left===0?' · 시간 끝! 자동으로 정해요':'');
          if(left===0){ clearInterval(TIMER); autoPlay(A); } };
        tick(); TIMER = setInterval(tick, 1000);
      }
      A.on('snd', ()=>{ SND.on = !SND.on; try{ localStorage.setItem('bgSnd', SND.on?'1':''); }catch(e){} A.html && A.rerender && A.rerender(); const b=document.querySelector('.snd'); if(b) b.textContent = SND.on?'🔊':'🔇'; if(SND.on) SND.play('card'); });
      A.on('pick', el=> A.tx(g2=>{ const t = g2.s; if(t.stage!=='pick' || (t.picks||{})[me]!=null) return;
        const c = +el.dataset.c, hand = arr(t.hands[me]); if(hand.indexOf(c) < 0) return;
        t.hands[me] = hand.filter(x=>x!==c); t.picks = t.picks || {}; t.picks[me] = c;
        if(g2.order.every(k=> t.picks[k]!=null)){
          t.queue = g2.order.map(k=>[k, t.picks[k]]).sort((a,b)=> a[1]-b[1]);
          t.last = { r:(t.round||0)+1, q:t.queue.map(q=>q.slice()) };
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
    css:`.tbl{background:radial-gradient(ellipse at 50% 35%,#2f7d57 0%,#1d5c3e 70%,#164a32 100%);border-radius:16px;padding:10px 8px 12px;box-shadow:inset 0 0 0 3px #8d6e63,inset 0 0 18px rgba(0,0,0,.45);color:#fff;margin:4px 0 10px}
      .tbar{display:flex;justify-content:space-between;align-items:center;font-weight:bold;font-size:14px;padding:0 4px 6px}
      .snd{background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.4);border-radius:10px;color:#fff;font-size:18px;min-width:44px;min-height:36px;cursor:pointer}
      .rows{display:flex;flex-direction:column;gap:7px}
      .rw{position:relative;display:flex;align-items:center;gap:4px}.rw .lab{width:16px;font-size:13px;opacity:.8;text-align:center}
      .nc{position:relative;display:inline-flex;flex-direction:column;align-items:center;justify-content:space-between;width:40px;height:58px;border-radius:7px;background:linear-gradient(160deg,#fffdf6,#f3ead6);box-shadow:0 2px 4px rgba(0,0,0,.35);color:#1a237e;padding:3px 0;flex:none;border:2px solid #fff}
      .nc b{font-size:17px;line-height:1;font-family:'Jua',inherit}.nc i{font-style:normal;font-size:7px;letter-spacing:-1px;line-height:1}.nc .bt{transform:rotate(180deg)}
      .nc.t1 i{color:#1565c0}.nc.t2{border-color:#ffb74d}.nc.t2 i,.nc.t2 b{color:#e65100}.nc.t3{border-color:#e57373}.nc.t3 i,.nc.t3 b{color:#c62828}
      .sl{width:40px;height:58px;border:2px dashed rgba(255,255,255,.35);border-radius:7px;flex:none;display:inline-flex;align-items:center;justify-content:center;font-size:16px}
      .sl.s6{border-color:#ff8a80;background:rgba(229,57,53,.18)}
      .drop{animation:drop .45s cubic-bezier(.2,1.4,.5,1) both}
      @keyframes drop{from{transform:translateY(-40px) scale(1.25) rotate(-8deg);opacity:0}to{transform:none;opacity:1}}
      .gone{animation:shake .5s .3s}
      @keyframes shake{0%,100%{transform:none}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
      .pop{position:absolute;right:6px;top:8px;background:#c62828;color:#fff;font-weight:bold;border-radius:10px;padding:3px 8px;font-size:13px;animation:pop 1.6s .4s both}
      @keyframes pop{0%{transform:scale(.3);opacity:0}20%{transform:scale(1.2);opacity:1}70%{opacity:1}100%{transform:translateY(-24px);opacity:0}}
      .tk{position:absolute;right:0;top:0;bottom:0;border:none;border-radius:8px;background:#1565c0;color:#fff;font-weight:bold;font-size:12px;padding:0 8px;min-width:64px;cursor:pointer;font-family:inherit}
      .rev{display:flex;align-items:flex-end;gap:5px;flex-wrap:wrap;background:rgba(0,0,0,.18);border-radius:10px;padding:6px 8px;margin-bottom:8px}
      .rev .rl{font-weight:bold;font-size:13px;margin-right:2px;align-self:center}.rc{display:flex;flex-direction:column;align-items:center;font-size:11px}
      .flip{position:relative;display:inline-block;width:40px;height:58px}.flip .nc{position:absolute;inset:0}
      .fb{position:absolute;inset:0;border-radius:7px;border:2px solid #fff;background:repeating-linear-gradient(45deg,#1a237e 0 5px,#283593 5px 10px);box-shadow:0 2px 4px rgba(0,0,0,.35)}
      .rev.go .flip .fb{animation:fbk .5s both;animation-delay:inherit}.rev.go .flip .ff{animation:ffr .5s both;animation-delay:inherit}
      .rev:not(.go) .fb{display:none}
      .flip{animation-name:none}.rev.go .flip>*{animation-delay:inherit}
      @keyframes fbk{0%{transform:rotateY(0)}50%,100%{transform:rotateY(90deg);opacity:0}}
      @keyframes ffr{0%,50%{transform:rotateY(90deg)}100%{transform:rotateY(0)}}
      .seats{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px}
      .seat{display:flex;align-items:center;gap:6px;border:2px solid #9aa3c7;border-radius:10px;padding:4px 8px;font-size:13px;background:#fff;line-height:1.25}.seat.me{border-color:#1565c0}
      .mini{width:16px;height:22px;border-radius:3px;border:2px dashed #b0b7d6}.mini.on{border:2px solid #fff;background:repeating-linear-gradient(45deg,#1a237e 0 3px,#283593 3px 6px);box-shadow:0 1px 2px rgba(0,0,0,.4);animation:drop .35s both}
      .pn.up{color:#c62828;animation:pop2 .8s}@keyframes pop2{40%{transform:scale(1.8)}}
      .say{margin:6px 0;font-size:15px}
      .hand{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 5px;padding:10px 4px 4px}
      .cbtn{border:none;background:none;padding:0;margin:0;cursor:pointer;transition:transform .15s}
      .cbtn:not(:disabled):hover,.cbtn:not(:disabled):active{transform:translateY(-10px);z-index:2}
      .cbtn:disabled{opacity:.45;cursor:default;border:none!important;background:none!important;outline:none!important}
      .nc.big{width:50px;height:74px;border-radius:9px}.nc.big b{font-size:22px}.nc.big i{font-size:9px}
      .b.red{border-color:#c62828;color:#c62828;min-height:44px}
      .seat{position:relative}.seat.on{border-color:#f9a825;box-shadow:0 0 0 3px #ffe082;animation:glow 1.1s infinite alternate}@keyframes glow{to{box-shadow:0 0 0 3px #ffe082,0 0 12px 2px #ffca28}}
      .wt{position:absolute;top:-10px;right:6px;background:#f9a825;color:#fff;font-size:10px;border-radius:8px;padding:1px 6px}
      .tm{position:relative;height:22px;border-radius:11px;background:#eceff1;overflow:hidden;margin:6px 0}.tmb{position:absolute;left:0;top:0;bottom:0;background:#1565c0;transition:width 1s linear}.tmb.low{background:#e65100}
      .tm span{position:relative;display:block;text-align:center;font-size:13px;font-weight:bold;line-height:22px;color:#1a237e}
      @media (min-width:1000px){.rwL{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:16px;align-items:start}.rwR .hand{justify-content:flex-start}}
      @media (max-width:420px){.nc,.sl,.flip{width:36px;height:52px}.nc b{font-size:15px}.nc.big{width:46px;height:68px}}
      @media (min-width:760px){.rw{justify-content:center}.tk{position:static;min-height:90px}.tbl{padding:16px 18px 18px}.rows{gap:10px}.rw{gap:8px}.rw .lab{width:24px;font-size:16px}.nc,.sl,.flip{width:62px;height:90px;border-radius:10px}.nc b{font-size:28px}.nc i{font-size:11px}.nc.big{width:76px;height:110px}.nc.big b{font-size:32px}.nc.big i{font-size:13px}.seat{font-size:15px;padding:6px 12px}.mini{width:22px;height:30px}.tbar{font-size:17px}.say{font-size:17px}}`
  });
})();
