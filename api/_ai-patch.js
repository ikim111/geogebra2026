// ✂️ 바뀐 곳만 새로 쓰기(2026-12-29 시험용): AI가 준 <<<찾기 / === / >>>바꾸기 조각을 앞 판 HTML에 끼운다.
// 하나라도 못 끼우면 null → 부르는 쪽이 전체 다시 쓰기로 돌아간다.
function blocks(out) {   // AI가 조각 사이 >>>를 빠뜨릴 때가 있어(12-29 시험) <<< 줄마다 먼저 나누고, 모양이 이상하면 null
  const P = String(out || '').replace(/\r/g, '').split(/^[ \t]*<<<[ \t]*$/m).slice(1), a = [];
  for (const x of P) {
    const L = x.replace(/^\n/, '').split('\n'), m = L.findIndex(z => z.trim() === '==='); if (m < 0) return null;
    let e = L.findIndex((z, k) => k > m && z.trim() === '>>>'); if (e < 0) { e = L.length; while (e > m + 1 && (!L[e - 1].trim() || /^```/.test(L[e - 1].trim()))) e--; }
    const r = L.slice(m + 1, e); if (r.some(z => /^(<<<|===|>>>)$/.test(z.trim()))) return null;
    a.push([L.slice(0, m).join('\n'), r.join('\n')]);
  }
  return a;
}
function find(html, s) {   // 그대로 한 번만 나와야 함. 없으면 줄 앞뒤 빈칸만 무시하고 다시 찾기
  const i = html.indexOf(s);
  if (i >= 0) return html.indexOf(s, i + 1) >= 0 ? null : [i, i + s.length];
  const H = html.split('\n'), S = s.split('\n').map(x => x.trim()); while (S.length && !S[0]) S.shift(); while (S.length && !S[S.length - 1]) S.pop();
  if (!S.length) return null;
  const hit = []; for (let k = 0; k + S.length <= H.length; k++) if (S.every((x, j) => H[k + j].trim() === x)) hit.push(k);
  if (hit.length !== 1) return null;
  const a = H.slice(0, hit[0]).reduce((n, x) => n + x.length + 1, 0), b = a + H.slice(hit[0], hit[0] + S.length).join('\n').length;
  return [a, b];
}
function apply(html, out) {
  const B = blocks(out); if (!B || !B.length) return null;
  let h = String(html).replace(/\r/g, '');
  for (const [s, r] of B) { if (!s.trim()) return null; const p = find(h, s); if (!p) return null; h = h.slice(0, p[0]) + r + h.slice(p[1]); }
  if (!/<\/html>/i.test(h) || h === html) return null;
  for (const m of h.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)) { try { new Function(m[1]); } catch (e) { return null; } }   // 문법이 깨지면 되돌아감(실행은 안 함)
  return h;
}
module.exports = { blocks, apply };
