// 🔀 2026-12-14 확률 탐구 글쓰기 서버 함수 5개(report-best·evidence·grade·review·rubric)를 하나로 합침.
//   Vercel 무료(Hobby) 요금제는 배포 하나에 서버 함수 12개까지라서(15개 → 11개).
//   예전 주소 /api/report-○○ 는 vercel.json rewrites가 /api/report?fn=○○ 로 넘기므로 화면 코드는 그대로다.
const FNS = {
  best: () => require('./_report-best'),
  evidence: () => require('./_report-evidence'),
  grade: () => require('./_report-grade'),
  review: () => require('./_report-review'),
  rubric: () => require('./_report-rubric'),
};
module.exports = async (req, res) => {
  const fn = String((req.query && req.query.fn) || '');
  if (!FNS[fn]) { res.status(404).json({ error: 'unknown fn' }); return; }
  return FNS[fn]()(req, res);
};
