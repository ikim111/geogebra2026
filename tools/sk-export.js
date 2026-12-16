#!/usr/bin/env node
/* 📑 세특 자료 엑셀 — 선생님 컴퓨터에서 돌리는 판 (2026-12-16)
   사이트(Firebase) 활동 답 + 점수 파일을 반별 엑셀로 만들어 저장한다. 학생 이름·글은 이 컴퓨터 안에서만 다룬다.
   화면에는 반별 학생 수·파일 이름 같은 숫자만 찍고, 학생 이름·답·점수는 절대 찍지 않는다.
   쓰는 법: node tools/sk-export.js --out "<저장 폴더>" [--classes 1-12] [--date 2026-12-16] [--ver v1]
            [--score "기말=<파일>" --score "중간=<파일>" --score "수행=<파일>" ...]
   점수 파일 이름에 205·0605·5반 같은 반 표시가 있으면 그 반에만, 없으면 '반'·'학번' 칸으로 가른다.
   필요: npm i xlsx (같은 폴더나 위 폴더 node_modules) */
const fs = require('fs'), path = require('path');
const XLSX = require('xlsx');
global.BG = {};
try{ const src = fs.readFileSync(path.join(__dirname, '..', 'bg-data.js'), 'utf8'); const w = {}; new Function('window', src)(w); global.BG = w.BG || {}; }catch(e){}
require(path.join(__dirname, '..', 'sk-core.js'));
const SK = globalThis.SK;
const API_KEY = 'AIzaSyBK7NlpKOr1ozAXF96vS8p7YyjiNaAJlfI';
const DB = 'https://brojuntest-default-rtdb.asia-southeast1.firebasedatabase.app';

const args = process.argv.slice(2), opt = { score: [] };
for(let i = 0; i < args.length; i++){ const a = args[i]; if(a === '--score') opt.score.push(args[++i]); else if(a.startsWith('--')) opt[a.slice(2)] = args[++i]; }
if(!opt.out){ console.error('--out 저장 폴더를 넣어 주세요'); process.exit(1); }
const [c1, c2] = String(opt.classes || '1-12').split('-').map(Number);
const CLASSES = []; for(let c = c1; c <= (c2 || c1); c++) CLASSES.push(String(c));
const d = new Date(), ymd = opt.date || (d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'));
const ver = opt.ver || 'v1';

function guessCls(name){
  const m = name.match(/(?:^|[^\d])2(0[1-9]|1[0-2])(?!\d)/) || name.match(/(?:^|[^\d])(\d{1,2})반/);
  return m ? String(+m[1]) : null;
}
const files = opt.score.map(s => {
  const i = s.indexOf('='), label = s.slice(0, i), file = s.slice(i + 1);
  const wb = XLSX.read(fs.readFileSync(file), { type: 'buffer' });
  const sheets = wb.SheetNames.map(n => XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, defval: '', raw: true }));
  return { label, name: path.basename(file), cls: guessCls(path.basename(file)), sheets };
});
const parsedFor = (f, c) => { for(const aoa of f.sheets){ const r = SK.parseScore(aoa, c, f.label); if(r) return r; } return null; };

async function token(){
  const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + API_KEY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }) });
  const j = await r.json(); if(!j.idToken) throw new Error('익명 로그인 실패'); return j.idToken;
}
async function get(p, tk){
  const r = await fetch(DB + '/' + encodeURI(p) + '.json?auth=' + tk);
  if(!r.ok) return {}; return (await r.json()) || {};
}
(async () => {
  fs.mkdirSync(opt.out, { recursive: true });
  const tk = await token();
  const report = [];
  for(const c of CLASSES){
    const raw = {};
    for(const s of SK.ACTS.map(a => a.s).concat(['__bgame'])) raw[s] = await get('rooms/' + c + s + '/students', tk);
    const used = files.filter(f => !f.cls || f.cls === c);
    const scores = used.map(f => parsedFor(f, c)).filter(Boolean);
    const sheets = SK.build(c, raw, scores);
    const n = sheets[0].aoa.length - 1, acts = sheets[3].aoa.slice(1).filter(r => r[2] > 0).length;
    const wb = XLSX.utils.book_new();
    sheets.forEach(sh => {
      const ws = XLSX.utils.aoa_to_sheet(sh.aoa);
      ws['!cols'] = (sh.aoa[0] || []).map((_, j) => ({ wch: (sh.widths && sh.widths[j]) || 16 }));
      ws['!autofilter'] = { ref: XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: Math.max(0, sh.aoa.length - 1), c: Math.max(0, (sh.aoa[0] || []).length - 1) } }) };
      XLSX.utils.book_append_sheet(wb, ws, sh.name);
    });
    const out = path.join(opt.out, `${ymd}_세특자료_${c}반_${ver}.xlsx`);
    if(fs.existsSync(out)){ report.push(`${c}반: 같은 이름 파일이 이미 있어 건너뜀 (${path.basename(out)})`); continue; }
    XLSX.writeFile(wb, out);
    report.push(`${c}반: 학생 ${n}명, 사이트 활동 ${acts}개, 점수 파일 ${scores.length}/${used.length}개 읽힘 → ${path.basename(out)}`
      + (scores.length < used.length ? ' (못 읽은 파일: ' + used.filter(f => !parsedFor(f, c)).map(f => f.name).join(', ') + ')' : '')
      + (scores.length ? ' [가져온 칸: ' + scores.map(s => s.label + ':' + s.cols.join('/')).join(' ; ') + ']' : ''));
  }
  console.log(report.join('\n'));
})().catch(e => { console.error('오류: ' + e.message); process.exit(1); });
