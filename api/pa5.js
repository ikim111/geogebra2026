// 2026-12-03 피타고라스 정리 증명 수행평가 점수 확인 (studentpa5.html ↔ tpa5-h3v8qk2.html)
// 스캔·점수는 Firebase(pa5/data/{학번})에 학생별 열쇠로 잠가(AES-GCM) 저장한다. 저장소 내용을 읽어도 열쇠 없이는 알아볼 수 없다.
// 열쇠 = HMAC(열쇠 원본, 'pa5|학번'). 열쇠 원본은 Vercel 환경변수 PA5_SECRET, 없으면 기존 비밀(OPENAI_API_KEY)에서 만든다 → 서버 밖으로 나가지 않는다.
// 학생: 사이트 로그인과 같은 반·번호·이름·비밀번호(4자리, 0000은 안 됨)를 서버가 확인하면 그 학생 열쇠 하나만 준다. 5번 틀리면 10분 막음.
// 선생님: 관리 비밀번호(배움노트와 같음)로 반 전체 열쇠를 받아 브라우저에서 잠가 올린다. 공개/닫기는 서버가 서명한 값만 믿는다(학생이 바꿔도 소용없음).
// AI는 쓰지 않는다.
// 2026-12-04 배움노트 3회(ns='bn3', rooms/__bn3)도 같은 방식으로 쓴다(bnview.html의 [3회] 탭, 교사 화면은 tpa5-h3v8qk2.html?ns=bn3).
const crypto = require('crypto');
const { blockForeign } = require('./_guard');

const DB = 'https://brojuntest-default-rtdb.asia-southeast1.firebasedatabase.app';
const API_KEY = 'AIzaSyBK7NlpKOr1ozAXF96vS8p7YyjiNaAJlfI';   // 학생 화면에도 들어 있는 공개용 웹 키
const BN_ADMIN_SALT = '9089f93260bf5b2ce0b06ea8f4164d27', BN_ADMIN_HASH = 'af4151bdef4c178346335af0930eaa1e30500a2637b3741aeefd589684345ae8';
const adminOk = k => { k = String(k || '').trim(); if (!k) return false;
  const env = (process.env.BN_ADMIN_KEY || '').trim(); if (env) return k === env;
  return crypto.pbkdf2Sync(k, Buffer.from(BN_ADMIN_SALT, 'hex'), 300000, 32, 'sha256').toString('hex') === BN_ADMIN_HASH; };

function master() {
  const s = (process.env.PA5_SECRET || '').trim();
  if (s) return 'pa5s|' + s;
  const o = (process.env.OPENAI_API_KEY || '').trim();
  return o ? 'pa5o|' + o : '';
}
const NS = ['pa5', 'bn3', 'fin'];   // 2026-12-10 1~4반도 받음(반 1~8)   // 2026-12-09 fin = 2학기 수행평가 최종 점수(studentfin ↔ tfin)
const keyOf = (id, ns) => crypto.createHmac('sha256', master()).update((ns === 'pa5' ? 'pa5' : ns) + '|key|' + id).digest('base64');
const sign = (obj, ns) => crypto.createHmac('sha256', master()).update((ns === 'pa5' ? 'pa5' : ns) + '|ctl|' + JSON.stringify(obj)).digest('hex');
const sanitize = s => String(s || '').trim().replace(/[.#$\[\]\/\s]+/g, '_') || 'x';
const idOf = (c, n) => '2' + String(parseInt(c, 10)).padStart(2, '0') + String(parseInt(n, 10)).padStart(2, '0');   // 5반 1번 → 20501

// Firebase 익명 로그인 토큰(서버 안에서만, 50분 재사용)
let tok = null, tokAt = 0;
async function token() {
  if (tok && Date.now() - tokAt < 50 * 60 * 1000) return tok;
  const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + API_KEY,
    { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }) });
  const j = await r.json(); if (!j.idToken) throw new Error('auth');
  tok = j.idToken; tokAt = Date.now(); return tok;
}
async function dbGet(path) { const r = await fetch(DB + '/' + path + '.json?auth=' + await token()); if (!r.ok) throw new Error('db ' + r.status); return r.json(); }
async function dbPut(path, v) { const r = await fetch(DB + '/' + path + '.json?auth=' + await token(), { method: 'PUT', body: JSON.stringify(v) }); if (!r.ok) throw new Error('db ' + r.status); }

async function control(ns) {
  const c = await dbGet('rooms/__' + ns + '/control').catch(() => null);
  if (!c || !c.v) return { open: false, notice: '' };
  // 2026-12-10 고침: Firebase가 돌려줄 때 키 순서가 바뀌어(at·notice·open) 서명이 안 맞아 늘 '닫힘'이었다 → 저장할 때 순서(open·notice·at)로 되돌려 확인
  const v = { open: !!c.v.open, notice: c.v.notice || '', at: c.v.at };
  if (c.sig !== sign(v, ns)) return { open: false, notice: '' };
  return v;
}
async function pinHash(c, number, name, pin) {
  const pk = sanitize(number).slice(0, 30) + '_' + sanitize(name).slice(0, 30);
  return crypto.createHash('sha256').update('ggb|' + sanitize(c) + '|' + pk + '|' + pin).digest('hex');
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(405).json({ error: 'POST 요청만 지원합니다.' }); return; }
  if (blockForeign(req, res)) return;
  if (!master()) { res.status(500).json({ error: '열쇠 원본이 설정되지 않았어요.' }); return; }
  const b = req.body || {};
  const ns = NS.includes(b.ns) ? b.ns : 'pa5';
  try {
    // ── 학생: 본인 확인 → 내 열쇠
    if (b.action === 'student') {
      const c = String(b.classNo || '').trim(), n = String(b.number || '').trim(), name = String(b.name || '').trim(), pin = String(b.pin || '').trim();
      if (!/^[1-8]$/.test(c) || !/^\d{1,2}$/.test(n) || !name) { res.status(400).json({ error: '반·번호·이름을 확인해 주세요.' }); return; }
      const ctl = await control(ns);
      if (!ctl.open) { res.status(403).json({ error: '지금은 점수 확인 기간이 아니에요.', closed: true }); return; }
      const id = idOf(c, n);
      const fail = await dbGet('rooms/__' + ns + '/fail/' + id).catch(() => null) || {};
      if (fail.until && fail.until > Date.now()) { res.status(429).json({ error: '비밀번호를 여러 번 틀렸어요. 10분 뒤에 다시 해 보세요.' }); return; }
      if (pin === '0000') { res.status(403).json({ error: '비밀번호가 0000이에요. 먼저 학생 목차에서 새 비밀번호를 만들어 주세요.', needPin: true }); return; }
      const pk = sanitize(n).slice(0, 30) + '_' + sanitize(name).slice(0, 30);
      const rec = await dbGet('rooms/' + sanitize(c) + '__pins/' + pk).catch(() => null);
      if (!rec || !rec.h) { res.status(403).json({ error: '아직 비밀번호를 만들지 않았어요. 먼저 학생 목차에서 비밀번호를 만들어 주세요.', needPin: true }); return; }
      if (!/^\d{4}$/.test(pin) || rec.h !== await pinHash(c, n, name, pin)) {
        const k = (fail.n || 0) + 1;
        await dbPut('rooms/__' + ns + '/fail/' + id, k >= 5 ? { n: 0, until: Date.now() + 10 * 60 * 1000 } : { n: k }).catch(() => {});
        await new Promise(r => setTimeout(r, 600));
        res.status(403).json({ error: k >= 5 ? '5번 틀려서 10분 동안 막았어요.' : '비밀번호가 맞지 않아요. (' + k + '/5)' }); return;
      }
      if (fail.n) dbPut('rooms/__' + ns + '/fail/' + id, null).catch(() => {});
      const v = await dbGet('rooms/__' + ns + '/views/' + id).catch(() => 0);
      dbPut('rooms/__' + ns + '/views/' + id, (+v || 0) + 1).catch(() => {});
      res.status(200).json({ id, key: keyOf(id, ns), notice: ctl.notice || '' }); return;
    }
    // ── 선생님
    if (!adminOk(b.admin)) { await new Promise(r => setTimeout(r, 1000)); res.status(403).json({ error: '관리 비밀번호가 맞지 않아요.' }); return; }
    if (b.action === 'keys') {
      const ids = Array.isArray(b.ids) ? b.ids.filter(x => /^20[1-8]\d{2}$/.test(String(x))).slice(0, 200) : [];
      const keys = {}; ids.forEach(id => { keys[id] = keyOf(String(id), ns); });
      res.status(200).json({ keys, control: await control(ns) }); return;
    }
    if (b.action === 'control') {
      const v = { open: !!b.open, notice: String(b.notice || '').slice(0, 1000), at: Date.now() };
      await dbPut('rooms/__' + ns + '/control', { v, sig: sign(v, ns) });
      res.status(200).json({ control: v }); return;
    }
    if (b.action === 'status') { res.status(200).json({ control: await control(ns) }); return; }
    res.status(400).json({ error: '알 수 없는 요청이에요.' });
  } catch (e) {
    res.status(500).json({ error: '서버 오류: ' + String(e && e.message || e).slice(0, 120) });
  }
};
