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
  // 조편성(12-18 선생님 요청): 자리 배치(__seat20)의 모둠이 기본, 선생님이 [조편성 수정]에서 바꾸면 rooms/{반}__bgplay/teams/{번호} = 모둠번호(0 = 빠짐)가 먼저.
  const arr = v => Array.isArray(v) ? v : (v ? Object.values(v) : []);
  function seatGroups(seat){ const out = {}; seat = seat || {};
    arr(seat.teams).forEach(t=>{ if(!t) return; const g = seat.seats && seat.seats[t.m] && seat.seats[t.m].g; if(!g) return; [t.m].concat(arr(t.e)).forEach(n=>{ if(n!=null && n!=='') out[+n] = +g; }); });
    return out; }
  function assigned(no, teams, seatG){ if(teams && teams[no] != null) return +teams[no]; return (seatG && seatG[no]) || null; }
  // 규칙 영상(12-22 선생님: 학생도 설명 탭에서 보게) — 게임 정의의 video(유튜브 주소)
  function videoHtml(G){ const id = ((G.video||'').match(/(?:v=|youtu\.be\/)([\w-]{11})/)||[])[1]; if(!id) return '';
    return '<div style="position:relative;width:100%;max-width:720px;margin:0 auto;aspect-ratio:16/9;border-radius:10px;overflow:hidden;background:#000"><iframe src="https://www.youtube-nocookie.com/embed/'+id+'?rel=0" title="규칙 영상" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe></div>'
      + '<p style="margin:8px 0 0"><a href="'+esc(G.video)+'" target="_blank" rel="noopener">▶ 영상 새 창에서 보기 ↗</a></p>'; }
  return { videoHtml, seatGroups, assigned, GAMES, MAX_GROUP, esc, keyOf, base, register, tx, addLog, nextTurn };
})();
