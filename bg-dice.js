/* 🎰 학교판 주사위 게임 '주사위 카지노' (2026-12-15, 이름 선생님 확정) — 라스베가스와 비슷한 방식의 학교판.
   원래 게임 구성 참고: 카지노 6곳(주사위 눈 1~6), 한 사람 주사위 8개, 4라운드, 상금 지폐 54장(10×6, 20×8, 30×8, 40×6, 50×6, 60×5, 70×5, 80×5, 90×5),
   라운드마다 곳마다 합이 50 이상이 될 때까지 카드를 깐다.
   내 차례: 남은 주사위를 모두 굴려(화면에서, 모둠 모두 같은 결과) 한 눈을 고르고 그 눈이 나온 주사위를 모두 그 곳에 놓는다.
   라운드 끝: 곳마다 주사위가 가장 많은 사람부터 큰 카드를 가져간다. 개수가 같은 사람끼리는 모두 못 가져간다. 4라운드 뒤 점수 합이 가장 큰 사람이 승리. */
(function(){
  const arr = v => Array.isArray(v) ? v : (v ? Object.values(v) : []);
  function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
  const PCOL = ['#e53935','#1565c0','#2e7d32','#fdd835','#7b1fa2','#00838f'];
  const WCOL = '#fafafa';   // 흰 중립 주사위(원작 규칙)
  const PIP = c => (c==='#fdd835'||c===WCOL) ? '#3e2723' : '#fff';
  const CNAME = ['빨강','파랑','초록','노랑','보라','청록'];
  const DIE = n => '<span class="die d'+n+'">'+'<i></i>'.repeat(n)+'</span>';
  const SPOT = ['','🏝️','⛰️','🌋','🏰','🌊','🌲'];
  const ROUNDS = 4, DICE = 8;
  // 12-22 고침: Firebase는 빈 {}를 저장하지 않아 placed 등이 통째로 사라짐 → 쓰기 전에 채워 둔다(4·5명 첫 판 빈 화면 오류)
  const fix = s => { s.placed = s.placed||{}; s.left = s.left||{}; s.wl = s.wl||{}; s.score = s.score||{}; s.bills = s.bills||{}; return s; };
  function bills(){ const d = []; [[10,6],[20,8],[30,8],[40,6],[50,6],[60,5],[70,5],[80,5],[90,5]].forEach(([v,n])=>{ for(let i=0;i<n;i++) d.push(v); }); return shuffle(d); }
  function deal(s){
    s.bills = {}; s.placed = {};
    for(let c=1;c<=6;c++){
      const b = []; let t = 0;
      while(t < 50){ if(!s.deck.length) s.deck = bills(); const v = s.deck.pop(); b.push(v); t += v; }
      s.bills[c] = b.sort((x,y)=>y-x); s.placed[c] = {};
    }
  }
  // 원작: 2명이면 흰 주사위 각자 4개, 3명 이상이면 각자 2개. 3명이면 라운드 시작 때 흰 주사위 2개를 굴려 먼저 놓는다.
  function newRound(s, order){
    order.forEach(k=>{ s.left[k] = DICE; s.wl[k] = order.length===2 ? 4 : 2; });
    deal(s);
    if(order.length===3){ for(let i=0;i<2;i++){ const n = 1+Math.floor(Math.random()*6); s.placed[n]._w = (s.placed[n]._w||0)+1; } }
  }
  function name(g,k){ return k==='_w' ? '흰 주사위' : g.players[k].no+'번'; }
  function payout(g){
    const s = fix(g.s), msg = [];
    for(let c=1;c<=6;c++){
      const pl = s.placed[c] || {}, cnt = {};
      Object.keys(pl).forEach(k=>{ if(pl[k]>0) cnt[k] = pl[k]; });
      const vals = Object.values(cnt), alive = Object.keys(cnt).filter(k=> vals.filter(v=>v===cnt[k]).length === 1).sort((a,b)=> cnt[b]-cnt[a]);
      const b = arr(s.bills[c]).slice();
      alive.forEach(k=>{ if(b.length){ const v = b.shift(); if(k==='_w'){ msg.push(c+'번 흰 주사위(버림) '+v); return; } s.score[k] = (s.score[k]||0) + v; msg.push(c+'번 '+name(g,k)+' +'+v); } });
    }
    BGP.addLog(g, s.round+'라운드 끝: '+(msg.join(', ') || '가져간 사람 없음'));
  }
  function nextTurn(g){
    const s = fix(g.s), L = g.order.length;
    for(let i=1;i<=L;i++){ const t = (g.turn + i) % L; if((s.left[g.order[t]]||0) + ((s.wl||{})[g.order[t]]||0) > 0){ g.turn = t; g.turns = (g.turns||0)+1; return; } }
    // 모두 다 놓음 → 라운드 끝
    payout(g);
    if(s.round >= ROUNDS){
      g.phase = 'done'; let w = g.order[0]; g.order.forEach(k=>{ if((s.score[k]||0) > (s.score[w]||0)) w = k; }); g.winner = w; return;
    }
    s.round++; newRound(s, g.order);
    g.turn = (s.round-1) % L; g.turns = (g.turns||0)+1;   // 라운드마다 시작하는 사람이 바뀐다
  }
  const PREV = {};
  BGP.register('dice', {
    title:'🎰 주사위 카지노 (라스베가스 방식)', n:67, gate:67, min:2, max:5, fb:'dice', video:'https://www.youtube.com/watch?v=Bt2escpWj8Q',
    what:'주사위를 굴려 같은 눈끼리 카지노에 놓고, 카지노마다 주사위를 가장 많이 놓은 사람이 상금을 가져가는 게임이에요. 보드게임 「라스베가스」와 비슷한 방식의 학교판이에요.',
    info:'모둠 2~5명 · 디벗 1인 1대 · 4라운드',
    q:['어느 카지노에 주사위를 놓을지 어떻게 정했나요?','주사위 눈이 나올 가능성(확률)을 생각한 순간이 있었나요?'],
    rules:['🎲 보드게임 「라스베가스」와 비슷한 방식으로 만든 우리 학교판 게임이에요(화면은 새로 만들었어요).',
           '카지노 6곳에 1~6 눈이 하나씩 있고, 곳마다 상금 지폐(합 50 이상)가 놓여요. 한 사람 주사위 8개, 모두 4라운드.',
           '내 차례: [🎲 굴리기]를 누르면 남은 주사위를 모두 굴려요. 나온 눈 하나를 골라, 그 눈이 나온 주사위를 모두 같은 번호 카지노에 놓아요.',
           '모두 주사위를 다 놓으면 라운드 끝! 카지노마다 주사위를 가장 많이 놓은 사람부터 큰 상금을 가져가요.',
           '⚠️ 주사위 개수가 같은 사람끼리는 모두 상금을 못 가져가요(다음 사람이 가져가요).',
           '4라운드 뒤 상금 합이 가장 큰 사람이 승리!',
           '💡 주사위 여러 개를 굴릴 때 어떤 눈이 몇 개 나올까? 남은 주사위 수로 확률을 생각해 보세요.'],
    init(order){
      const s = { round:1, deck:bills(), left:{}, wl:{}, score:{}, roll:null };
      order.forEach(k=>{ s.score[k] = 0; });
      newRound(s, order); return s;
    },
    summary(g, k){ const s = g.s||{}; return ' 💰 '+((s.score||{})[k]||0)+' · 🎲 '+((s.left||{})[k]||0); },
    view(g, me, A){
      const s = fix(g.s), E = BGP.esc, L = g.order.length;
      const cur = g.order[g.turn], myTurn = g.phase==='play' && cur === me;
      const pc = k => k==='_w' ? WCOL : PCOL[g.order.indexOf(k) % PCOL.length]; s.wl = s.wl || {};
      const P = PREV[A.id||'x'] || {}; const rid = s.roll ? s.roll.id : null;
      const fresh = rid && P.rid !== rid; PREV[A.id||'x'] = { rid, pl: JSON.parse(JSON.stringify(s.placed||{})) };
      let h = '<div class="tbl"><div class="tbar"><span>🎰 '+s.round+' / '+ROUNDS+' 라운드</span><span>'+E(name(g,cur))+' 차례</span></div>';
      if(g.order.indexOf(me) >= 0) h += '<div class="mebar">나는 <span class="pc big" style="background:'+pc(me)+'"></span><b>'+CNAME[g.order.indexOf(me)%CNAME.length]+'</b> 주사위 · 남은 🎲 '+(s.left[me]||0)+((s.wl[me]||0)?' + 흰 '+s.wl[me]:'')+' · 💰 '+(s.score[me]||0)+'</div>';
      h += '<div class="isl">';
      for(let c=1;c<=6;c++){
        const pl = s.placed[c] || {};
        const cnt = {}; Object.keys(pl).forEach(k=>{ if(pl[k]>0) cnt[k] = pl[k]; });
        const vals = Object.values(cnt), alive = Object.keys(cnt).filter(k=> vals.filter(v=>v===cnt[k]).length === 1).sort((a,b)=> cnt[b]-cnt[a]);
        const dots = g.order.concat('_w').filter(k=>cnt[k]).map(k=>{ const was = ((P.pl||{})[c]||{})[k]||0, tie = vals.filter(v=>v===cnt[k]).length>1;
          return '<span class="pr'+(tie?' tie':'')+'" style="--c:'+pc(k)+';--p:'+PIP(pc(k))+'">'+Array.from({length:cnt[k]},(_,j)=>'<span class="pdi'+(P.pl && j>=was?' fly':'')+'" style="animation-delay:'+((j-was)*0.07)+'s">'+DIE(c)+'</span>').join('')+'</span>'; }).join('');
        h += '<div class="is" data-a="place" data-c="'+c+'"><div class="sign">'+DIE(c)+'<small>카지노 '+c+'</small></div><div class="pds">'+dots+'</div><div class="bl">'+arr(s.bills[c]).map((v,i)=>'<span class="tc m'+v+'"><small>'+(i+1)+'등</small><b>'+v+'</b></span>').join('')+'</div></div>';
      }
      h += '</div><p class="lg">💵 라운드가 끝나면 카지노마다 주사위가 가장 많은 사람이 1등, 다음 사람이 2등 상금을 가져가요. <b>동점</b>인 사람들은 빠지고 그다음 사람이 가져가요.</p>';
      // 굴린 주사위
      h += '<div class="tray">';
      if(s.roll){
        const d = arr(s.roll.d), wd = arr(s.roll.w), grp = {}, wg = {}; d.forEach(n=> grp[n] = (grp[n]||0)+1); wd.forEach(n=>{ wg[n] = (wg[n]||0)+1; grp[n] = grp[n]||0; }); let i0 = 0;
        h += Object.keys(grp).sort().map(n=>{ const html = '<button class="grp" data-a="put" data-n="'+n+'"'+(myTurn?'':' disabled')+'><span class="gd">'
            + Array.from({length:grp[n]},(_,j)=>'<span class="rd'+(fresh?' tumble':'')+'" style="--c:'+pc(s.roll.k)+';--p:'+PIP(pc(s.roll.k))+';animation-delay:'+((i0+j)*0.05)+'s">'+DIE(+n)+'</span>').join('')
            + Array.from({length:wg[n]||0},(_,j)=>'<span class="rd'+(fresh?' tumble':'')+'" style="--c:'+WCOL+';--p:#3e2723;animation-delay:'+((i0+grp[n]+j)*0.05)+'s">'+DIE(+n)+'</span>').join('')
            + '</span>'+''+'</button>'; i0 += grp[n]+(wg[n]||0); return html; }).join('');
      } else h += (myTurn && g.phase==='play') ? '<button class="rollb" data-a="roll">🎲 굴리기 ('+(s.left[me]||0)+'개'+((s.wl[me]||0)?' + 흰 '+s.wl[me]+'개':'')+')</button>' : '<span class="trayh">⏳ '+E(name(g,cur))+'이(가) 굴릴 차례</span>';
      h += '</div>';
      h += '<div class="seats">'+g.order.map(k=>{ const p = g.players[k];
        return '<span class="seat'+(k===cur&&g.phase==='play'?' on':'')+(k===me?' me':'')+'"><span class="pc" style="background:'+pc(k)+'"></span><span>'+E(p.no)+'번 '+E(p.name)+'<br><small>🎲 '+(s.left[k]||0)+' · 💰 <b>'+(s.score[k]||0)+'</b></small></span></span>'; }).join('')+'</div></div>';
      if(g.phase === 'play'){
        if(myTurn && s.roll){
          const cnt = {}; arr(s.roll.d).forEach(n=> cnt[n] = (cnt[n]||0)+1);
          h += '<p class="say">🙋 놓을 주사위 묶음을 골라요.</p>';
        } else if(s.roll) h += '<p class="say">⏳ '+E(name(g,cur))+'이(가) 놓을 눈을 고르는 중…</p>';
      }
      A.html(h);
      if(fresh){ SND(); }
      A.on('roll', ()=> A.tx(g2=>{ const t = fix(g2.s); if(g2.phase!=='play' || g2.order[g2.turn]!==me || t.roll) return;
        const n = t.left[me]||0, nw = (t.wl||{})[me]||0; if(!n && !nw) return; const R6 = ()=> 1+Math.floor(Math.random()*6);
        t.roll = { k:me, id:Date.now()+'_'+Math.random().toString(36).slice(2,6), d:Array.from({length:n}, R6).sort(), w:Array.from({length:nw}, R6).sort() };
        return g2; }));
      const place = n => A.tx(g2=>{ const t = fix(g2.s); if(g2.order[g2.turn]!==me || !t.roll || t.roll.k!==me) return;
        const c = arr(t.roll.d).filter(x=>x===n).length, cw = arr(t.roll.w).filter(x=>x===n).length; if(!c && !cw) return;
        t.placed[n] = t.placed[n] || {}; t.wl = t.wl || {};
        if(c){ t.placed[n][me] = (t.placed[n][me]||0) + c; t.left[me] = (t.left[me]||0) - c; }
        if(cw){ t.placed[n]._w = (t.placed[n]._w||0) + cw; t.wl[me] = (t.wl[me]||0) - cw; }
        BGP.addLog(g2, name(g2,me)+' '+n+'번 카지노에 주사위 '+c+'개'+(cw?' + 흰 '+cw+'개':'')); t.roll = null; nextTurn(g2); return g2; });
      const say = document.querySelector('.say');
      A.on('put', el=>{ if(!myTurn) return; const n = el.dataset.n;
        document.querySelectorAll('.grp.sel').forEach(b=> b.classList.remove('sel'));
        document.querySelectorAll('.is.hl').forEach(x=> x.classList.remove('hl'));
        document.querySelectorAll('.ghost').forEach(x=> x.remove());
        el.classList.add('sel');
        const t = document.querySelector('.is[data-c="'+n+'"]');
        if(t){ t.classList.add('hl'); const k = el.querySelectorAll('.rd').length;
          t.querySelector('.pds').insertAdjacentHTML('beforeend', '<span class="pr ghost" style="--c:'+pc(me)+';--p:'+PIP(pc(me))+'">'+Array.from({length:k},()=>'<span class="pdi">'+DIE(+n)+'</span>').join('')+'</span>'); }
        if(say) say.innerHTML = '👉 반짝이는 <b>'+n+'번 카지노</b>를 누르면 주사위 '+el.querySelectorAll('.rd').length+'개를 놓아요.';
      });
      A.on('place', el=>{ if(el.classList.contains('hl')) place(+el.dataset.c); });
    },
    css:`.tbl{background:radial-gradient(ellipse at 50% 30%,#2e7d4f 0%,#1b5e3a 65%,#123f27 100%);border-radius:16px;padding:10px 8px 12px;box-shadow:inset 0 0 0 3px #8d6e63,inset 0 0 22px rgba(0,0,0,.35);color:#fff;margin:4px 0 10px}
      .tbar{display:flex;justify-content:space-between;font-weight:bold;font-size:14px;padding:0 4px 8px;text-shadow:0 1px 2px rgba(0,0,0,.5)}
      .isl{display:grid;grid-template-columns:repeat(3,1fr);gap:10px 8px;padding:4px}
      .is{position:relative;background:linear-gradient(180deg,#3a1f5c 0%,#24123d 100%);border-radius:14px;border:3px solid #ffca28;box-shadow:0 0 0 2px #7a4b00,0 6px 0 #0d3320,0 9px 12px rgba(0,0,0,.45);padding:8px 4px 8px;color:#fff;display:flex;flex-direction:column;align-items:center;gap:4px;min-height:132px;color:#5d4037}
      .sign{display:flex;flex-direction:column;align-items:center;gap:2px;margin:-2px 0 2px}.sign small{white-space:nowrap;font-weight:bold;font-size:10px;color:#ffe082;text-shadow:0 0 6px #ffb300}.sign{flex-direction:row!important;gap:4px!important}.sign .die{width:24px;height:24px;padding:3px;border-radius:5px;box-shadow:none;background:#fff}.sign .die i{width:4px;height:4px}.sign small{font-size:12px!important}.is.hl{border-color:#fff;box-shadow:0 0 0 3px #ffeb3b,0 0 22px 6px #ffeb3b;animation:hlp .8s infinite alternate}@keyframes hlp{to{transform:scale(1.04)}}.mebar{display:flex;align-items:center;justify-content:center;gap:6px;margin:0 4px 8px;padding:6px 8px;border-radius:10px;background:rgba(0,0,0,.35);font-size:14px}.pc.big{width:18px;height:18px}.pr{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px;max-width:100%}.pr .die{width:19px;height:19px;padding:2px;background:var(--c);border-radius:4px;box-shadow:0 2px 0 rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.35)}.pr .die i{width:3px;height:3px;background:var(--p,#fff)}.pr.tie{}.pr em{font-style:normal;font-size:10px;font-weight:bold;color:#fff;background:#c62828;border-radius:4px;padding:0 3px}.ghost{opacity:.5;animation:gh .7s infinite alternate}@keyframes gh{to{opacity:.9}}.is[data-a]{cursor:pointer}.grp.sel{box-shadow:0 0 0 3px #fff,0 0 14px 4px #ffeb3b!important;transform:translateY(-4px)}
      .flag{position:absolute;top:-12px;left:50%;transform:translateX(-50%)}
      .flag .die{width:30px;height:30px;box-shadow:0 2px 4px rgba(0,0,0,.4),inset 0 -2px 0 rgba(0,0,0,.15)}
      .bl{display:flex;flex-wrap:wrap;justify-content:center;gap:3px;margin-top:6px}
      .coin{width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff8c4,#ffca28 45%,#f9a825 75%,#c17900);color:#6d4c00;font-weight:bold;font-size:12px;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 2px 0 #a86b00,0 3px 4px rgba(0,0,0,.35)}
      .coin.top{width:38px;height:38px;font-size:15px}.cw{display:inline-flex;flex-direction:column;align-items:center;line-height:1}.cw small{font-size:10px;font-weight:bold;color:#6d4c41;margin-top:1px}
      .pds{display:flex;flex-direction:column;gap:4px;align-items:center;justify-content:center;flex:1;min-height:70px;width:92%;background:rgba(255,255,255,.08);border:2px dashed rgba(255,202,40,.5);border-radius:10px;padding:3px 2px}
      .pd{display:inline-flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:2px;max-width:100%}.pd+.pd{margin-left:4px}.fly{animation:fly .6s cubic-bezier(.3,1.2,.5,1) both}@keyframes fly{0%{transform:translateY(160px) rotate(-200deg) scale(1.6);opacity:0}70%{opacity:1}100%{transform:none}}.pd .die{width:18px;height:18px;padding:2px;background:var(--c);border-radius:4px}.pd .die i{width:3px;height:3px;background:#fff}
      .die{position:relative;display:inline-grid;grid-template:repeat(3,1fr)/repeat(3,1fr);width:26px;height:26px;padding:3px;background:#fff;border-radius:6px;box-shadow:inset 0 -2px 0 rgba(0,0,0,.15);box-sizing:border-box;flex:none}
      .die i{width:5px;height:5px;border-radius:50%;background:#1a237e;align-self:center;justify-self:center}
      .d1 i{grid-area:2/2}.d2 i:nth-child(1){grid-area:1/1}.d2 i:nth-child(2){grid-area:3/3}
      .d3 i:nth-child(1){grid-area:1/1}.d3 i:nth-child(2){grid-area:2/2}.d3 i:nth-child(3){grid-area:3/3}
      .d4 i:nth-child(1){grid-area:1/1}.d4 i:nth-child(2){grid-area:1/3}.d4 i:nth-child(3){grid-area:3/1}.d4 i:nth-child(4){grid-area:3/3}
      .d5 i:nth-child(1){grid-area:1/1}.d5 i:nth-child(2){grid-area:1/3}.d5 i:nth-child(3){grid-area:2/2}.d5 i:nth-child(4){grid-area:3/1}.d5 i:nth-child(5){grid-area:3/3}
      .d6 i:nth-child(1){grid-area:1/1}.d6 i:nth-child(2){grid-area:2/1}.d6 i:nth-child(3){grid-area:3/1}.d6 i:nth-child(4){grid-area:1/3}.d6 i:nth-child(5){grid-area:2/3}.d6 i:nth-child(6){grid-area:3/3}
      .tray{margin-top:12px;min-height:62px;background:radial-gradient(ellipse,#8e2430,#5c1018);border:4px solid #6d4c41;border-radius:40px;box-shadow:0 4px 0 #3e2723,inset 0 0 14px rgba(0,0,0,.5);display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;padding:8px}
      .lg{margin:10px 4px 0;font-size:12px;line-height:1.4;text-shadow:0 1px 2px rgba(0,0,0,.6)}.tc{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:56px;padding:2px 6px;border-radius:4px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.08) 0 3px,transparent 3px 6px),linear-gradient(160deg,#c8e6c9,#81c784);border:2px solid #fff;outline:1px dashed #2e7d32;outline-offset:-5px;color:#1b5e20;box-shadow:0 2px 0 #2e7d32,0 3px 4px rgba(0,0,0,.35);line-height:1.1}.tc small{font-size:9px;font-weight:bold;opacity:.8}.tc b{font-size:15px}.tc.top{min-width:66px}.tc.top b{font-size:19px}.bl{flex-direction:row;align-items:flex-end;margin-top:4px}.tc{min-width:44px!important;padding:1px 4px}.tc.top{min-width:48px!important}.tc b{font-size:14px}.tc.top b{font-size:16px}
      .grp{display:flex;flex-direction:column;align-items:center;gap:3px;border:none;background:none;padding:4px;border-radius:12px;cursor:pointer;font-family:inherit;color:#fff}.grp:not(:disabled){background:rgba(255,255,255,.15);box-shadow:0 0 0 2px #ffeb3b}.grp:not(:disabled):hover{transform:translateY(-4px)}.grp small{font-size:11px;font-weight:bold}.grp:disabled{opacity:1;border:none!important;background:none!important}.gd{display:flex;gap:3px}
      .trayh{font-size:14px;font-weight:bold;text-shadow:0 1px 2px rgba(0,0,0,.6)}
      .rd .die{width:36px;height:36px;padding:5px;background:var(--c);box-shadow:0 3px 0 rgba(0,0,0,.35)}.rd .die i{width:8px;height:8px;background:var(--p,#fff)}
      .tumble{animation:tum .8s cubic-bezier(.3,1.3,.6,1) both}
      @keyframes tum{0%{transform:translate(-120px,-40px) rotate(-540deg) scale(.6);opacity:0}60%{opacity:1}80%{transform:translate(4px,0) rotate(15deg)}100%{transform:none}}
      .seats{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 0;justify-content:center}
      .seat{display:flex;align-items:center;gap:6px;border:2px solid rgba(255,255,255,.5);border-radius:10px;padding:4px 8px;font-size:13px;background:rgba(0,0,0,.3);color:#fff;line-height:1.25}
      .seat.on{border-color:#ffeb3b;box-shadow:0 0 0 2px #ffeb3b,0 0 10px 2px #ffeb3b}.seat.me{font-weight:bold}.pc{width:14px;height:14px;border-radius:4px;border:2px solid #fff;box-shadow:0 0 0 1px #9aa3c7}
      .rollb{display:block;width:100%;min-height:56px;border:none;border-radius:14px;background:#1565c0;color:#fff;font-size:20px;font-weight:bold;cursor:pointer;font-family:inherit;box-shadow:0 4px 0 #0d47a1;animation:bounce 1.2s infinite}
      .rollb:active{transform:translateY(3px);box-shadow:0 1px 0 #0d47a1}@keyframes bounce{50%{transform:translateY(-3px)}}
      .say{margin:6px 0;font-size:15px}
      .picks{display:flex;flex-wrap:wrap;gap:6px}
      .pk{display:flex;align-items:center;gap:6px;border:2px solid #1565c0;background:#fff;color:#1a237e;border-radius:12px;min-height:56px;padding:4px 10px;cursor:pointer;font-family:inherit;font-size:13px;text-align:left;font-weight:bold}
      .pk .die{width:32px;height:32px;box-shadow:0 0 0 1px #9aa3c7}.pk:disabled{opacity:.4}
      @media (min-width:760px){.isl{gap:18px 16px;padding:10px 16px}.is{min-height:180px}.tc{min-width:74px}.tc b{font-size:19px}.tc.top b{font-size:23px}.sign span{font-size:15px}}
      /* D안(GPT 12-15): 카지노 6곳 = 한 펠트 위의 얇은 금색 선 구역 */
      .tbl{background:radial-gradient(ellipse at 50% 35%,#2f7a52 0%,#1d5c3b 60%,#12402a 100%)!important;box-shadow:inset 0 0 0 6px #6d4c41,inset 0 0 0 9px #c9a227,inset 0 0 30px rgba(0,0,0,.45)!important;padding:14px 12px 14px!important}
      .isl{gap:8px!important;padding:6px 2px!important}
      .is{background:rgba(0,0,0,.08)!important;border:1.5px solid rgba(255,215,64,.65)!important;box-shadow:none!important;border-radius:10px!important;min-height:120px!important;padding:6px 4px!important}
      .is.hl{background:rgba(255,235,59,.12)!important;border-color:#ffeb3b!important;box-shadow:0 0 0 2px #ffeb3b,0 0 16px 4px rgba(255,235,59,.5)!important}
      .sign{margin:0 0 2px!important}.sign small{display:none!important}.sign .die{width:28px!important;height:28px!important;padding:4px!important;background:#f5ecd7!important;border-radius:6px!important;box-shadow:0 2px 0 #b9a77e,0 3px 4px rgba(0,0,0,.35)!important}.sign .die i{width:5px!important;height:5px!important;background:#3e2723!important}
      .pds{background:none!important;border:none!important;min-height:56px!important;padding:2px!important;gap:6px!important;flex-direction:row!important;flex-wrap:wrap;align-content:center}
      .pr{flex-wrap:wrap;gap:2px!important}.pr .die{width:20px!important;height:20px!important;padding:2px!important;border-radius:4px!important;box-shadow:0 2px 0 rgba(0,0,0,.45),0 3px 4px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.35)!important}.pr .die i{width:3px!important;height:3px!important}
      .bl{flex-direction:row!important;gap:3px!important;margin-top:2px!important}.tc{min-width:0!important;padding:1px 4px!important;border-radius:3px!important;transform:rotate(-1.5deg);box-shadow:0 1px 0 #2e7d32,0 3px 5px rgba(0,0,0,.4)!important}.tc+.tc{transform:rotate(1.5deg)}.tc small{font-size:8px!important}.tc b{font-size:13px!important}.tc.top b{font-size:15px!important}
      .lg{display:none}
      .tray{background:radial-gradient(ellipse,#7a1f2b,#4e0f17)!important;border:3px solid #c9a227!important;border-radius:18px!important;margin:10px auto 0!important;max-width:92%;min-height:78px!important}
      .rollb{width:auto!important;min-width:220px;margin:0 auto;animation:none!important;background:#c9a227!important;color:#3e2723!important;box-shadow:0 4px 0 #8d6e00!important;font-size:19px!important}
      .rd .die{border-radius:8px!important;box-shadow:0 4px 0 rgba(0,0,0,.45),0 6px 8px rgba(0,0,0,.35),inset 0 2px 0 rgba(255,255,255,.3)!important}
      .seats{background:#1b1410;margin:12px -12px -14px!important;padding:10px 8px!important;border-radius:0 0 14px 14px}.seat{background:#2a211c!important;border-color:#5d4a3c!important}.seat.on{border-color:#ffd54f!important;box-shadow:0 0 0 1px #ffd54f!important}
      @media (min-width:760px){.isl{gap:12px!important;padding:8px 20px!important}.is{min-height:170px!important}.sign .die{width:40px!important;height:40px!important;padding:6px!important}.sign .die i{width:7px!important;height:7px!important}.pr .die{width:30px!important;height:30px!important;padding:4px!important}.pr .die i{width:5px!important;height:5px!important}.pds{min-height:80px!important}.tc b{font-size:18px!important}.tc.top b{font-size:20px!important}.tc small{font-size:10px!important}.tray{max-width:70%}.rd .die{width:48px!important;height:48px!important}.rd .die i{width:9px!important;height:9px!important}}
      /* 지폐: 크기 같게, 금액마다 색(12-15 선생님) */
      .bl .tc,.bl .tc.top{width:34px!important;min-width:34px!important;height:30px;box-sizing:border-box;padding:1px 0!important;background:var(--m)!important;color:#263238!important;outline-color:rgba(0,0,0,.35)!important}
      .bl .tc b,.bl .tc.top b{font-size:13px!important}.bl .tc small{font-size:8px!important}
      .m10{--m:#cfd8dc}.m20{--m:#b3e5fc}.m30{--m:#c8e6c9}.m40{--m:#fff59d}.m50{--m:#ffcc80}.m60{--m:#f8bbd0}.m70{--m:#d1c4e9}.m80{--m:#80deea}.m90{--m:#ffab91}
      @media (min-width:760px){.bl .tc,.bl .tc.top{width:58px!important;min-width:58px!important;height:48px}.bl .tc b,.bl .tc.top b{font-size:20px!important}.bl .tc small{font-size:10px!important}}
      .mebar{display:block!important;text-align:center;line-height:1.6}.mebar .pc{display:inline-block;vertical-align:middle;margin:0 3px}`
  });
  function SND(){ try{ if(!localStorage.getItem('bgSnd')) return; const C = new (window.AudioContext||window.webkitAudioContext)();
    for(let i=0;i<6;i++){ const o=C.createOscillator(), v=C.createGain(); o.type='square'; o.frequency.value=180+Math.random()*120; o.connect(v); v.connect(C.destination);
      const t0=C.currentTime+i*0.09; v.gain.setValueAtTime(0.06,t0); v.gain.exponentialRampToValueAtTime(0.001,t0+0.06); o.start(t0); o.stop(t0+0.07); } }catch(e){} }
})();
