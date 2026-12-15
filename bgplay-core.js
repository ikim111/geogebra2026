/* 🎲 학교판 보드게임 공통 엔진 (2026-12-15) — 학생 bgplay.html · 교사 tbgp-x7k2m9.html
   실제 상품 게임을 그대로 옮기지 않고, 비슷한 놀이 방식의 학교판 게임을 새 이름·새 규칙 세부로 만든다.
   저장 위치(Firebase RTDB)
   - 교사 통제: rooms/{반}__bgplay/control/{게임} = { st:'wait'|'run'|'pause'|'end', at, limit(분), startAt }
   - 모둠 판:   rooms/{반}__bgplay/{게임}/groups/{모둠번호} = { players:{키:{no,name,at}}, order:[키…], phase:'lobby'|'play'|'done', turn, s:{게임 상태}, log:[…], winner }
   - 처음으로:  지우지 않고 rooms/{반}__bgplay/{게임}/archive/{시각}/{모둠}으로 옮긴다.
   학생 이름·번호는 모둠 판에만 둔다(control에 넣지 않음). AI 안 씀. */
window.BGP = (function(){
  const GAMES = {};
  const MAX_GROUP = 8;
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const keyOf = p => SV.sanitize(p.number)+'_'+SV.sanitize(p.name);
  const base = cls => 'rooms/'+SV.sanitize(cls)+'__bgplay';
  function register(id, def){ GAMES[id] = def; }
  // 모둠 판을 안전하게 바꾸기(동시에 누르는 것 막기): fn(판)이 새 판을 돌려주면 저장, undefined면 취소
  function tx(ref, fn){ return ref.transaction(cur => { if(!cur) return cur; const nx = fn(JSON.parse(JSON.stringify(cur))); return nx === undefined ? undefined : nx; }); }
  function addLog(g, msg){ g.log = (g.log || []).concat([msg]).slice(-6); }
  function nextTurn(g){ g.turn = (g.turn + 1) % g.order.length; g.turns = (g.turns||0) + 1; }
  return { GAMES, MAX_GROUP, esc, keyOf, base, register, tx, addLog, nextTurn };
})();
