/* 📋 2학기 수업 되돌아보기 설문 공통 (2026-12-14) — 학생 화면 studentsv.html · 교사 화면 tsv-q7m3k9.html이 함께 쓴다.
   저장 위치(Firebase RTDB)
   - 문항판: rooms/__survey/sets/{a|b|c} = { off:true(이 묶음은 안 함), data:{고친 문항판}, edAt }  — data가 없으면 survey-q.js 기본 판
       a = 앞반(1~4반) · b = 중간반(5~8반) · c = 뒷반(9~12반). 묶음마다 문항·결과가 따로다(선생님 결정 12/14).
   - 학생 답: rooms/{반}__survey/students/{번호_이름} = { no, name, ver, st(처음 연 때), a:{문항id:답}, none:{문항id:true}, submitted, sub(낸 때), sec(걸린 초) }
       답: 하나 고르기 = 보기 번호(0부터) / 여럿 고르기 = "0,2" 꼴 글자 / 서술 = 글
   - 선생님 예상: rooms/__survey/expect/{a|b|c}/{문항id} = 위 두 칸(그렇다 쪽) 비율 %
   학생 글은 AI에 보내지 않는다(프로젝트 규칙). */
window.SV = (function(){
  const GROUPS = { a:{name:'앞반', cls:[1,2,3,4]}, b:{name:'중간반', cls:[5,6,7,8]}, c:{name:'뒷반', cls:[9,10,11,12]} };
  const groupOf = c => { c = +c; return c <= 4 ? 'a' : c <= 8 ? 'b' : 'c'; };
  const sanitize = s => (String(s||'')).trim().replace(/[.#$\[\]\/\s]+/g,'_') || 'x';
  const SPECIAL = ['해당 경험 없음','답하고 싶지 않다','AI 피드백을 써 본 적 없음'];
  const AG = ['전혀 그렇지 않다','그렇지 않다','보통이다','그렇다','매우 그렇다'];
  const isQ = it => it && (it.k === 'one' || it.k === 'many' || it.k === 'text');
  // 문항 번호: 문항판 순서대로 1, 2, 3… (조건 문항도 번호를 가진다)
  function numbers(items){ const m = {}; let n = 0; items.forEach(it=>{ if(isQ(it)) m[it.id] = ++n; }); return m; }
  // 조건 문항(예: 42·43번은 41번 2·4·5번째 보기를 고른 학생만)
  function visible(it, ans){
    if(!it.if) return true;
    const v = ans[it.if.q];
    return typeof v === 'number' && (it.if.in || []).includes(v);
  }
  const manyList = v => (typeof v === 'string' && v !== '') ? v.split(',').map(Number) : [];
  // 위 두 칸(그렇다 쪽) 비율 계산용: 특수 보기(해당 없음 등)를 뺀 보기 중 마지막 두 개
  function scaleInfo(it){
    if(!it || it.k !== 'one' || !it.o) return null;
    const idx = it.o.map((o,i)=> i).filter(i=> !SPECIAL.includes(it.o[i]));
    if(idx.length < 4) return null;
    return { top: idx.slice(-2), valid: idx };
  }
  // 대충 쓴 것 같은 답 → 빼지 않고 '확인 필요' 표시만(선생님 결정 12/14)
  function flags(rec, items){
    const out = [], a = (rec && rec.a) || {};
    const has = id => items.some(it=> it.id === id);
    if(has('q46') && a.q46 === 1) out.push("46번 '아니요'");
    const ag = items.filter(it=> it.k === 'one' && it.o && AG.every((x,i)=> it.o[i] === x) && typeof a[it.id] === 'number' && a[it.id] < 5);
    if(ag.length >= 8 && ag.every(it=> a[it.id] === a[ag[0].id])) out.push('동의 문항 '+ag.length+'개 모두 같은 칸');
    if(has('q31') && has('q34') && a.q31 === 3 && a.q34 === 3) out.push('31·34번 둘 다 매우 동의');
    if(rec && rec.submitted && rec.sec && rec.sec < 300) out.push(Math.max(1, Math.round(rec.sec/60))+'분 만에 끝냄');
    return out;
  }
  function answerText(it, v, none){
    if(none) return '(쓸 내용 없음)';
    if(v === undefined || v === null || v === '') return '';
    if(it.k === 'one') return (it.o && it.o[v] !== undefined) ? it.o[v] : String(v);
    if(it.k === 'many') return manyList(v).map(i=> it.o ? it.o[i] : i).join(' / ');
    return String(v);
  }
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c=> ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const FIREBASE_CONFIG = { apiKey:'AIzaSyBK7NlpKOr1ozAXF96vS8p7YyjiNaAJlfI', authDomain:'brojuntest.firebaseapp.com', databaseURL:'https://brojuntest-default-rtdb.asia-southeast1.firebasedatabase.app', projectId:'brojuntest', storageBucket:'brojuntest.firebasestorage.app', messagingSenderId:'426333242398', appId:'1:426333242398:web:b3ae216d5269ce13065a0f' };
  async function db(){
    if(!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
    if(!firebase.auth().currentUser) await firebase.auth().signInAnonymously();
    return firebase.database();
  }
  // 기본 판에서 grp가 붙은 문항은 그 묶음에서만 보인다(12-17: 5부 '내가 본 형준쌤'은 중간반만)
  function defaultSet(g){ const D = window.SURVEY_DEFAULT; return Object.assign({}, D, { items: D.items.filter(it=> !it.grp || it.grp.includes(g)) }); }
  return { defaultSet, GROUPS, groupOf, sanitize, SPECIAL, isQ, numbers, visible, manyList, scaleInfo, flags, answerText, esc, db, MIN_TEXT:20 };
})();
