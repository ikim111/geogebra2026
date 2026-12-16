/* 📑 세특 자료 엑셀 — 공통 계산 (2026-12-16, 선생님 요청: 생기부 쓰기 전 반별 성적·사이트 활동 정리)
   교사 화면 tsk-w5n8r3.html이 쓴다. 학생 이름·글은 선생님 브라우저 안에서만 다루고 AI(API)에 보내지 않는다.
   SK.build(cls, raw, scores) → 시트 배열 [{name, aoa, cols}]
     raw[suffix] = rooms/{반}{suffix}/students 값,  raw.__bgame = rooms/{반}__bgame/students 값
     scores = [{label, rows:{번호:{열이름:값}}, cols:[열이름]}]  (끌어다 놓은 점수 파일) */
(function(root){
const ACTS = [{"n":1,"t":"이등변삼각형의 성질","s":"__isoc","k":[[null,1,"[과제 1] AB=AC인 이등변삼각형 ABC와 이등변삼각형이 아닌 삼각형"],[null,2,"[과제 2] 삼각형에서 한 꼭짓점과 그 대변의 중점을 이은 선을 중선이라"],[null,3,"[과제 3] 위 그림은 [과제 1]의 각의 이등분선과 [과제 2]의 중선"]]},{"n":2,"t":"수직이등분선의 성질","s":"__perp","k":[[null,1,"[과제 1] 선분 AB의 수직이등분선 위의 점 D를 움직이며 DA, DB"],[null,2,"[과제 2] 점 P는 두 점 A, B로부터 같은 거리에 떨어져 있는 점입"],[null,3,"[과제 3] 주어진 직사각형에서 이등변삼각형을 만들고, 어떻게 만들었는지"],[null,4,"[과제 4] 주어진 원에서 이등변삼각형을 만들고, 어떻게 만들었는지 설명"]]},{"n":3,"t":"각이등분선의 성질","s":"__angbis","k":[[null,1,"[과제 1] 점 P는 각 AOB의 이등분선 위의 한 점입니다. 점 P를 "],[null,2,"[과제 2] 점 P는 두 반직선 OA, OB와 같은 거리에 떨어져 있는 "],[null,3,"[과제 3] 다음 순서대로 작도해봅시다.① 각 O의 이등분선을 그리고 그"]]},{"n":4,"t":"삼각형의 외심","s":"__circum","k":[[null,1,"[과제 1] 점 O를 움직여서 삼각형 ABC의 세 꼭짓점 A, B, C에"],[null,2,"[과제 2] 거리가 같은 점 O가 중심이고 점 A를 지나는 원을 그리면,"],[null,3,"[과제 3] 중심이 O이고 삼각형의 세 꼭짓점을 지나는 원을 그려봅시다."],[null,4,"[용어 정리] 외심과 외접원"],[null,5,"[과제 5] 빈칸에 들어갈 말을 채워봅시다."],[null,6,"[과제 6] [과제 5]를 이용하여 삼각형의 외심을 어떻게 그릴 수 있을"],[null,7,"[과제 7] 다음 순서대로 작도해봅시다.① 변 AB의 수직이등분선을 그린"],[null,8,"[과제 8] [과제 7]에서 찾은 교점이 삼각형의 세 꼭짓점에서 같은 거"],[null,9,"[과제 9] [과제 7]과 같은 방법으로 이 직각삼각형의 외심과 외접원을"],[null,10,"[과제 10] [과제 7]과 같은 방법으로 이 둔각삼각형의 외심과 외접원"],[null,11,"[과제 11] 모든 삼각형은 외심과 외접원이 있을까요? [과제 8], ["]]},{"n":5,"t":"삼각형의 내심","s":"__incenter","k":[[null,1,"[과제 1] 점 I를 움직여서 삼각형 ABC의 세 변 AB, BC, CA"],[null,2,"[과제 2] 거리가 같은 점 I가 중심이고 점 D를 지나는 원을 그리면,"],[null,3,"[과제 3] 중심이 I이고 삼각형의 세 변에 접하는 원을 그려봅시다."],[null,4,"[용어 정리] 내심과 내접원"],[null,5,"[과제 5] 빈칸에 들어갈 말을 채워봅시다."],[null,6,"[과제 6] [과제 5]를 이용하여 삼각형의 내심을 어떻게 그릴 수 있을"],[null,7,"[과제 7] 다음 순서대로 작도해봅시다. ① ∠A의 이등분선을 그린다. "],[null,8,"[과제 8] [과제 7]에서 그린 원은 삼각형의 세 변과 모두 접한다고 "],[null,9,"[과제 9] [과제 7]과 같은 방법으로 이 직각삼각형의 내심과 내접원을"],[null,10,"[과제 10] [과제 7]과 같은 방법으로 이 둔각삼각형의 내심과 내접원"],[null,11,"[과제 11] 모든 삼각형은 내심과 내접원이 있을까요? [과제 8], ["]]},{"n":6,"t":"생각 넓히기","s":"__extend","k":[[null,1,"[1] 이등변삼각형의 외심과 내심 위치 알아보기[활동1] 이등변삼각형 A"],[null,2,"[1] 이등변삼각형의 외심과 내심 위치 알아보기[활동2] 이등변삼각형 A"],[null,3,"[1] 이등변삼각형의 외심과 내심 위치 알아보기[활동3] 점 A를 움직여"],[null,4,"[2] 정삼각형의 외심과 내심 위치 알아보기[활동1] 정삼각형 ABC의 "],[null,5,"[2] 정삼각형의 외심과 내심 위치 알아보기[활동2] 정삼각형 ABC의 "],[null,6,"[2] 정삼각형의 외심과 내심 위치 알아보기[활동3] 점 A를 움직여봅시"],[null,7,"[3] 외심과 내심의 성질을 이용하여 삼각형의 각 사이의 관계 찾기[활동"],[null,8,"[3] 외심과 내심의 성질을 이용하여 삼각형의 각 사이의 관계 찾기[활동"]]},{"n":11,"t":"평행사변형의 성질","s":"__quad11","k":[["p1",1,"[과제 1] 평행사변형 ABCD의 점 A, B, C, D를 움직여보며 길"],["p2",2,"[과제 2] 평행사변형 ABCD의 점 A, B, C, D를 움직여보며 평"]]},{"n":12,"t":"평행사변형의 성질 의사소통","s":"__quad12s","k":[[null,1,"[과제 1] 영은의 방법 — 평행사변형의 두 대각선을 그으면 넓이가 4등"],[null,2,"[과제 2] 재호의 방법 — 같은 간격으로 평행선을 3개 그으면 넓이가 "],[null,3,"[과제 3] 아래 평행사변형에 선분 2개 또는 3개를 그어 넓이를 4등분"],[null,4,"[과제 4] 과제 3과는 다른 방법으로 평행사변형의 넓이를 4등분해보고,"]]},{"n":13,"t":"평행사변형이 되는 조건 찾기","s":"__quad12","k":[[null,1,""],[null,2,""]]},{"n":14,"t":"평행사변형의 조건 의사소통","s":"__quad14c","k":[[null,3,"수현의 방법 — 수현이 만든 사각형은 항상 평행사변형이 될까?"],[null,4,"정우의 방법 — 정우가 만든 사각형은 항상 평행사변형이 될까?"],[null,5,"평행사변형의 세 꼭짓점이 주어진 경우"],[null,6,"평행사변형의 한 꼭짓점과 두 대각선의 교점 O가 주어진 경우"]]},{"n":15,"t":"여러 가지 사각형의 성질","s":"__quad14","k":[["p1",1,"[과제 1] 점 A, B, C, D를 움직여보며 직사각형의 대각선의 특징"],["p2",2,"[과제 2] 점 A, B, C, D를 움직여보며 마름모의 대각선의 특징을"],["p3",3,"[과제 3] 점 A, B, C, D를 움직여보며 정사각형의 대각선의 특징"],["p4",4,"[과제 4] 점 A, B, C, D를 움직여보며 등변사다리꼴의 특징을 적"]]},{"n":16,"t":"여러 가지 사각형 그려보기","s":"__quad16","k":[[null,1,"[과제 1] 대각선을 이용하여 직사각형을 그려보자."],[null,2,"[과제 2] 대각선을 이용하여 마름모를 그려보자."],[null,3,"[과제 3] 대각선을 이용하여 정사각형을 그려보자."],[null,4,"[도전과제] 등변사다리꼴을 그려보자."],[null,5,"[생각을 나누는 의사소통] 한 변이 직선 CD 위에 놓인 오각형 ABCD"]]},{"n":17,"t":"여러 가지 사각형의 성질 정리하기","s":"__quad17","k":[["t1",1,"[문제 1] 여러 가지 사각형의 성질 표 ○/× 채우기"]]},{"n":31,"t":"도형의 닮음 생각열기 - 복사기가 고장나면?","s":"__sim31","k":[["a1",1,"1. 나만의 도형 만들기"],["a2",2,"2. 정상 프린터 — 유지되는 것과 달라지는 것"],["a3",3,"3. 고장난 프린터"],["a4",4,"4. 또 다른 고장난 프린터"],["a5",5,"5. 닮은 도형이란 무엇일까?"],["a6",6,"6. 카드 정렬"],["a7",7,"7. 그림 그리기 — 닮음을 만드는 컴퓨터"],["a8",8,"8. 정리하기"]]},{"n":32,"t":"삼각형의 닮음 조건 생각열기 - 닮음 조건 찾기","s":"__sim32c","k":[["a1",1,"1. 닮음 조건 찾기 — 최소 조건 7가지"],["a2",2,"2. SSS 닮음 작도 — 세 변을 2배로"],["a3",3,"3. SSS — 겹쳐 보고 합동 조건 고르기"],["a4",4,"4. SAS 닮음 작도 — 두 변 2배 + 끼인각"],["a5",5,"5. SAS — 겹쳐 보고 합동 조건 고르기"],["a6",6,"6. AA 닮음 작도 — 두 각 그대로"],["a7",7,"7. AA — 겹쳐 보고 합동 조건 고르기"]]},{"n":34,"t":"삼각형과 평행선 생각열기 - 확대 골프 게임","s":"__sim34","k":[["a1",1,"1. 연습 홀 — 비율 조절하기"],["a2",2,"2. 홀 1 — 축소(1보다 작은 비율)"],["a3",3,"3. 홀 2 — 중심 찾기"],["a4",4,"4. 홀 3 — 연못 건너기(중심·비율 모두)"],["a5",5,"5. 홀 4 — 삼각형 공"],["a6",6,"6. 홀 5 — 두 공을 줄여서"],["a7",7,"7. 홀 6 — 중심 두 개, 홀 두 개"],["a8",8,"8. 홀 7 — 평행하지 않은 홀"],["a9",9,"9. 정리하기"]]},{"n":39,"t":"삼각형과 평행선 의사소통 - 사각형의 네 변의 중점을 연결하면?","s":"__sim39","k":[["a1",1,"1. 중점 연결 사각형 — 어떤 사각형일까?"],["a2",2,"2. 왜 항상 평행사변형일까? (이유)"],["a3",3,"3. 평행사변형의 중점 연결"],["a4",4,"4. 직사각형의 중점 연결"],["a5",5,"5. 마름모의 중점 연결"],["a6",6,"6. 정사각형의 중점 연결"],["a7",7,"7. 규칙 설명하기 (대각선과 □EFGH)"]]},{"n":35,"t":"삼각형의 무게중심 생각열기 - 삼각형의 균형점 찾기","s":"__sim35","k":[["a1",1,"1. 실에 매달기 — 꼭짓점을 들면 실은 어디를 지날까?"],["a2",2,"2. 세 실의 관계 — 어떻게 만날까?"],["a3",3,"3. 균형점 찾기 — 핀 위에 올리기(삼각형 3개)"],["a4",4,"4. 정체 파헤치기 ① — G를 지나는 선은 변의 어디로?"],["a5",5,"5. 자 위에 올리기 — 왜 중점일까?"],["a6",6,"6. 정체 파헤치기 ② — G는 중선을 어떻게 나눌까?"],["a7",7,"7. 항상 그럴까? — 모양 바꾸기"],["a8",8,"8. 정리하기"]]},{"n":40,"t":"삼각형의 무게중심 의사소통 - 지워진 꼭짓점 찾기, 외심·내심·무게중심","s":"__sim40","k":[["a1",1,"1. 지워진 꼭짓점 C 찾기 (작도)"],["a2",2,"2. C를 찾은 방법 설명하기"],["a3",3,"3. 외심 작도 (세 변의 수직이등분선)"],["a4",4,"4. 내심 작도 (세 내각의 이등분선)"],["a5",5,"5. 무게중심 작도 (세 중선)"],["a6",6,"6. 세 점의 뜻 (어떤 선들의 교점?)"],["a7",7,"7. 정삼각형에서 세 선 그리기 (관계)"],["a8",8,"8. 정삼각형의 세 점이 일치하는 이유"],["a9",9,"9. 세 점의 위치 탐구 (예각·직각·둔각)"],["a10",10,"10. 다른 삼각형에서도 일치할까?"]]},{"n":41,"t":"삼각형의 무게중심 의사소통 - 무게중심 팽이 대회","s":"__top41","k":[]},{"n":36,"t":"피타고라스 정리 생각열기 - 기울어진 정사각형의 넓이","s":"__sim36","k":[["a1",1,"1. 점판에 정사각형 찾기"],["a2",2,"2. 기울어진 정사각형의 넓이 규칙"],["a3",3,"3. 직각삼각형과 세 정사각형"],["a4",4,"4. ∠C가 90°보다 작으면?"],["a5",5,"5. ∠C가 90°보다 크면?"]]},{"n":21,"t":"확률의 뜻 생각열기 - 동전을 계속 던지면 어떻게 될까?","s":"__prob21","k":[["a1",1,"활동 1. 동전을 10번 던지면 앞면은 반드시 5번 나올까?"],["a2",2,"활동 2. 학급 전체로 합쳐 보면 어떻게 될까?"],["a3",3,"활동 3. 더 많이 던진다면 어떻게 될까?"],["a4",4,"활동 4. 예상한 결과를 확인해 보자"]]},{"n":22,"t":"확률의 뜻 의사소통 - 공정한 상금 분배와 타자 영입","s":"__prob22","k":[["a1",1,"상금 분배 ① 상금을 어떻게 나눌까? (내 생각)"],["a2",2,"상금 분배 ② 반 친구들은 어떻게 나눴을까?"],["a3",3,"상금 분배 ③ 남은 경기를 이어서 해 보자"],["a4",4,"상금 분배 ③-2 실험 결과로 생각하기"],["a5",5,"상금 분배 ④ 경우의 수로 따져 보자"],["a6",6,"상금 분배 ⑤ 다시 생각해 보기"],["a7",7,"타자 영입 ① 시즌 전체 타율 예상하기"],["a8",8,"타자 영입 ② 실제 기록으로 계산하기"],["a9",9,"타자 영입 ③ 왜 예상과 다를까?"]]},{"n":23,"t":"확률의 기본 성질 의사소통 - 말 속에서 확률 찾기","s":"__prob23","k":[["a1",1,"먼저 연습. 분수 바르게 입력하기"],["a2",2,"활동 1. 확률이 0인 사건과 1인 사건"],["a3",3,"활동 2. 말 속의 가능성을 확률로 나타내기"],["a4",4,"활동 3. 친구들은 어디에 놓았을까?"],["a5",5,"활동 4. 내가 찾은 확률 표현"]]},{"n":7,"t":"외심 내심 그리기 수행평가 연습","s":"__oc_practice7","k":[[null,1,"[1페이지] 삼각형의 외심·외접원 그리기"],[null,2,"[2페이지] 삼각형의 내심·내접원 그리기"]]},{"n":8,"t":"문제해결력 수행평가","s":"__assess_pa1","k":[]},{"n":24,"t":"수행평가 - 확률 탐구 글쓰기 ① 질문·계획·자료 탐구","s":"__prob32","k":[["s1",1,"step1 탐구 질문 만들기"],["s2",2,"step2 탐구 계획하기"],["s3",3,"step3 자료 찾기"],["s4",4,"step4 자료 분석·확률 계산하기"],["s5",5,"step5 개요 작성"]]},{"n":25,"t":"수행평가 - 확률 탐구 글쓰기 ② 보고서 제출","s":"__prob33","k":[["r1",1,"보고서 작성"]]}];
const clip = (s, n) => { s = String(s==null?'':s).replace(/\r/g,'').trim(); return n && s.length > n ? s.slice(0, n) + '…' : s; };
const numOfKey = k => { const m = String(k).match(/^(\d+)_/); return m ? +m[1] : null; };
const nameOfKey = k => String(k).replace(/^\d+_/, '').replace(/_/g, ' ');
function textOf(v){
  if(v == null) return '';
  if(typeof v === 'string' || typeof v === 'number') return String(v);
  if(Array.isArray(v)) return v.map(textOf).filter(Boolean).join(' / ');
  if(typeof v === 'object') return Object.keys(v).map(k => textOf(v[k])).filter(Boolean).join(' / ');
  return String(v);
}
/* AI 피드백: data.aiFb, data.aiFb_xxx 배열 → 받은 횟수, 통과, 마지막 좋은 점 */
function aiInfo(stu){
  const d = (stu && stu.data) || {}; let used = 0, sets = 0, passed = 0; const goods = [];
  Object.keys(d).forEach(k => {
    if(k !== 'aiFb' && k.indexOf('aiFb_') !== 0) return;
    const L = (Array.isArray(d[k]) ? d[k] : Object.values(d[k] || {})).filter(e => e && !e.skip);
    if(!L.length) return; sets++; used += L.length;
    const last = L[L.length - 1];
    if(!(last.fix || []).length || last.reported) passed++;
    const g = textOf(last.good); if(g) goods.push(g);
  });
  return { used, sets, passed, good: goods.join(' / ') };
}
/* 한 활동의 학생 한 명 → [{task, value, done}] */
function tasksOf(act, stu){
  const out = [], P = (stu && stu.progress) || {};
  const used = new Set();
  act.k.forEach(([key, id, title]) => {
    let p = null;
    if(key != null && P[key] != null){ p = P[key]; used.add(String(key)); }
    else if(P[id] != null){ p = P[id]; used.add(String(id)); }
    else if(Array.isArray(P) && P[id] != null){ p = P[id]; used.add(String(id)); }
    if(!p) { out.push({ task: title, value: '', done: false }); return; }
    const v = p.value != null ? textOf(p.value) : (p.answers ? textOf(p.answers) : '');
    out.push({ task: title, value: v, done: !!p.done });
  });
  Object.keys(P).forEach(k => {           // 정의에 없는 칸(예: 13번 p2)도 빠뜨리지 않는다
    if(used.has(k)) return; const p = P[k]; if(!p || typeof p !== 'object') return;
    const v = p.value != null ? textOf(p.value) : (p.answers ? textOf(p.answers) : '');
    if(v || p.done) out.push({ task: '(' + k + ')', value: v, done: !!p.done });
  });
  return out;
}
/* 활동마다 덧붙일 것 */
function extraOf(act, stu){
  const x = [];
  if(!stu) return x;
  if(act.s === '__top41' && stu.reflect) x.push({ task: '팽이 대회 돌아보기', value: textOf(stu.reflect), done: true });
  if(act.s === '__prob33'){
    const d = stu.data || {};
    if(d.title) x.push({ task: '보고서 제목', value: d.title, done: true });
    if(d.intro) x.push({ task: '서론', value: d.intro, done: true });
    if(d.body)  x.push({ task: '본론', value: d.body, done: true });
    if(d.concl) x.push({ task: '결론', value: d.concl, done: true });
    const ai = stu.aiGrade || null, tg = stu.teacherGrade || {};
    if(ai && ai.scores){
      const names = { question:'탐구 질문', data:'자료', analysis:'자료 분석', logic:'논리' };
      const parts = Object.keys(names).map(k => names[k] + ' ' + (tg[k] != null ? tg[k] : (ai.scores[k] != null ? ai.scores[k] : '-')));
      x.push({ task: '채점(선생님 고친 점수 먼저)', value: parts.join(', '), done: true });
      if(ai.fb){ const g = Object.keys(ai.fb).map(k => ai.fb[k] && ai.fb[k].good ? (names[k]||k) + ': ' + textOf(ai.fb[k].good) : '').filter(Boolean); if(g.length) x.push({ task: 'AI가 찾은 잘한 점', value: g.join('\n'), done: true }); }
    }
    if(stu.aiReview) x.push({ task: '보고서 피드백(AI)', value: textOf(stu.aiReview.good || stu.aiReview), done: true });
  }
  return x;
}
function build(cls, raw, scores){
  scores = scores || [];
  const people = {};                       // 번호 → {name}
  const touch = (key, stu) => { const n = (stu && +stu.number) || numOfKey(key); if(!n) return null; const p = people[n] || (people[n] = { name: '' }); if(!p.name) p.name = (stu && stu.name) || nameOfKey(key); return n; };
  const perAct = {};                       // suffix → 번호 → stu
  ACTS.forEach(a => { const S = raw[a.s] || {}; const m = perAct[a.s] = {}; Object.keys(S).forEach(k => { const n = touch(k, S[k]); if(n) m[n] = S[k]; }); });
  const BGS = raw.__bgame || {}; const bg = {};
  Object.keys(BGS).forEach(k => { const n = touch(k, null); if(n) bg[n] = BGS[k]; });
  scores.forEach(sc => Object.keys(sc.rows).forEach(n => { const p = people[n] || (people[n] = { name: '' }); if(!p.name && sc.rows[n].__name) p.name = sc.rows[n].__name; }));
  const nums = Object.keys(people).map(Number).sort((a, b) => a - b);
  const actsUsed = ACTS.filter(a => Object.keys(perAct[a.s]).length);

  /* 1. 한눈에 */
  const h1 = ['반', '번호', '이름'];
  scores.forEach(sc => sc.cols.forEach(c => h1.push(sc.label + ' ' + c)));
  actsUsed.forEach(a => h1.push(a.t + ' (완료/과제)'));
  h1.push('사이트 활동 참여 수', 'AI 피드백 받은 횟수', 'AI 통과 칸 수');
  const s1 = [h1];
  nums.forEach(n => {
    const r = [cls, n, people[n].name];
    scores.forEach(sc => sc.cols.forEach(c => { const v = sc.rows[n] ? sc.rows[n][c] : ''; r.push(v == null ? '' : v); }));
    let joined = 0, aiU = 0, aiP = 0;
    actsUsed.forEach(a => {
      const stu = perAct[a.s][n];
      if(!stu){ r.push(''); return; }
      joined++;
      const T = tasksOf(a, stu); const done = T.filter(t => t.done).length;
      r.push((T.length ? done + '/' + T.length : '참여') + (stu.submitted ? ' 제출' : ''));
      const ai = aiInfo(stu); aiU += ai.used; aiP += ai.passed;
    });
    r.push(joined, aiU, aiP); s1.push(r);
  });

  /* 2. 학생 한 줄 (활동별 칸에 과제별 답) */
  const h2 = ['반', '번호', '이름'].concat(actsUsed.map(a => a.t));
  if(Object.keys(bg).length) h2.push('보드게임 소감');
  const s2 = [h2];
  nums.forEach(n => {
    const r = [cls, n, people[n].name];
    actsUsed.forEach(a => {
      const stu = perAct[a.s][n]; if(!stu){ r.push(''); return; }
      const lines = tasksOf(a, stu).concat(extraOf(a, stu)).filter(t => t.value).map(t => '[' + clip(t.task, 18) + '] ' + clip(t.value, 400));
      const ai = aiInfo(stu); if(ai.good) lines.push('[AI가 본 잘한 점] ' + clip(ai.good, 300));
      r.push(clip(lines.join('\n'), 32000));
    });
    if(h2[h2.length - 1] === '보드게임 소감'){
      const B = bg[n] || {}; r.push(Object.keys(B).map(g => { const v = B[g] || {}; const nm = (root.BG && root.BG[g] && root.BG[g].name) || g; return '[' + nm + '] ' + [v.a1, v.a2].filter(Boolean).join(' / '); }).join('\n'));
    }
    s2.push(r);
  });

  /* 3. 자세히 (한 줄 = 학생·활동·과제 하나) */
  const s3 = [['반', '번호', '이름', '활동', '과제', '완료', '학생 답']];
  nums.forEach(n => {
    actsUsed.forEach(a => {
      const stu = perAct[a.s][n]; if(!stu) return;
      tasksOf(a, stu).concat(extraOf(a, stu)).forEach(t => { if(t.value || t.done) s3.push([cls, n, people[n].name, a.t, t.task, t.done ? 'O' : '', clip(t.value, 32000)]); });
      const ai = aiInfo(stu); if(ai.used) s3.push([cls, n, people[n].name, a.t, 'AI 피드백', ai.passed + '/' + ai.sets + ' 통과', (ai.used + '번 받음') + (ai.good ? '\n잘한 점: ' + ai.good : '')]);
    });
    const B = bg[n]; if(B) Object.keys(B).forEach(g => { const v = B[g] || {}; const nm = (root.BG && root.BG[g] && root.BG[g].name) || g; s3.push([cls, n, people[n].name, '보드게임 소감', nm, 'O', [v.a1, v.a2].filter(Boolean).join('\n')]); });
  });

  /* 4. 활동 목록 */
  const s4 = [['활동', '과제 수', '이 반 참여 학생 수']].concat(ACTS.map(a => [a.t, a.k.length, Object.keys(perAct[a.s]).length]));
  return [
    { name: '한눈에', aoa: s1, widths: [5, 5, 9] },
    { name: '활동 답(학생 한 줄)', aoa: s2, widths: [5, 5, 9].concat(h2.slice(3).map(() => 45)), wrap: true },
    { name: '자세히', aoa: s3, widths: [5, 5, 9, 30, 30, 8, 80], wrap: true },
    { name: '활동 목록', aoa: s4, widths: [50, 8, 14] }
  ];
}
/* 점수 파일(엑셀 시트 → 2차원 배열) 읽기: '번호' 머리줄을 찾아 번호별 숫자 칸만 가져온다.
   반 칸(또는 학번 20503 꼴)이 있으면 그 반만. 문항별 칸(머리가 숫자뿐)은 뺀다. */
function parseScore(aoa, cls, label){
  let hr = -1;
  for(let i = 0; i < Math.min(aoa.length, 15); i++){ if((aoa[i] || []).some(c => /^\s*(반\s*\/\s*번호|번호|번\s*호|학번)\s*$/.test(String(c||'')))){ hr = i; break; } }
  if(hr < 0) return null;
  const H = aoa[hr].map(c => String(c == null ? '' : c).replace(/\s+/g, ' ').trim());
  const iCN = H.findIndex(h => /^반 ?\/ ?번호$/.test(h)), iNo = H.findIndex(h => /^(번호|번 호)$/.test(h)), iId = H.findIndex(h => h === '학번'), iCls = H.findIndex(h => /^반$/.test(h)), iName = H.findIndex(h => /^(이름|성명)$/.test(h));
  const rows = {}, keep = new Set();
  for(let i = hr + 1; i < aoa.length; i++){
    const R = aoa[i] || []; let n = null, c = null;
    if(iNo >= 0) n = parseInt(R[iNo], 10);
    for(const j of [iCN, iNo]){ if(j < 0) continue; const m = String(R[j] == null ? '' : R[j]).trim().match(/^(\d{1,2})\s*[\/-]\s*(\d{1,2})$/); if(m){ c = +m[1]; n = +m[2]; break; } }   // 정오표: '반/번호' 칸에 5/12
    if(iCls >= 0) c = parseInt(R[iCls], 10);
    if(iId >= 0){ const id = String(R[iId] || '').replace(/\D/g, ''); if(id.length >= 5){ c = +id.slice(-4, -2); n = +id.slice(-2); } }
    if(!n) continue; if(c && String(c) !== String(cls)) continue;
    const o = rows[n] = { __name: iName >= 0 ? String(R[iName] || '').trim() : (iCN >= 0 && iNo >= 0 && isNaN(+R[iNo]) ? String(R[iNo] || '').trim() : '') };
    H.forEach((h, j) => {
      if(!h || j === iCN || j === iNo || j === iId || j === iCls || j === iName || /^\d+(-\d+)?$/.test(h)) return;
      const v = R[j]; if(v === '' || v == null) return;
      const num = typeof v === 'number' ? v : (/^-?\d+(\.\d+)?$/.test(String(v).trim()) ? +v : null);
      if(num == null) return; o[h] = num; keep.add(h);
    });
  }
  const cols = H.filter(h => keep.has(h));
  return Object.keys(rows).length ? { label, rows, cols: [...new Set(cols)] } : null;
}
root.SK = { ACTS, build, parseScore, tasksOf, aiInfo };
})(typeof window !== 'undefined' ? window : globalThis);
