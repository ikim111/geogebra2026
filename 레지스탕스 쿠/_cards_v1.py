# 귀여운 컨셉 쿠 카드 시안: 선생님 카드의 인물·행동 글은 그대로, 디자인만 새로(그림은 직접 그린 SVG)
FACE='#ffe0c7'
def chibi(hat, body, extra='', eyes='normal', blush=True, hair='#5d4037'):
    e = ('<ellipse cx="82" cy="112" rx="6" ry="8" fill="#3e2723"/><ellipse cx="118" cy="112" rx="6" ry="8" fill="#3e2723"/>'
         '<circle cx="84" cy="109" r="2.2" fill="#fff"/><circle cx="120" cy="109" r="2.2" fill="#fff"/>')
    b = '<ellipse cx="70" cy="128" rx="9" ry="5" fill="#ff8a80" opacity=".55"/><ellipse cx="130" cy="128" rx="9" ry="5" fill="#ff8a80" opacity=".55"/>' if blush else ''
    return f'''<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="100" cy="192" rx="62" ry="7" fill="#000" opacity=".08"/>
      <path d="M48 196 Q50 150 100 148 Q150 150 152 196 Z" fill="{body}"/>
      {extra}
      <path d="M52 100 Q50 52 100 50 Q150 52 148 100 L148 118 Q140 92 100 90 Q60 92 52 118 Z" fill="{hair}"/>
      <circle cx="100" cy="112" r="44" fill="{FACE}"/>
      <path d="M58 100 Q62 66 100 64 Q138 66 142 100 Q120 84 100 86 Q80 84 58 100 Z" fill="{hair}"/>
      {e}{b}
      <path d="M92 134 Q100 141 108 134" stroke="#3e2723" stroke-width="3" fill="none" stroke-linecap="round"/>
      {hat}</svg>'''
CROWN='<path d="M66 62 L72 30 L88 50 L100 24 L112 50 L128 30 L134 62 Z" fill="#ffca28" stroke="#f9a825" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="46" r="5" fill="#e53935"/><circle cx="78" cy="52" r="4" fill="#42a5f5"/><circle cx="122" cy="52" r="4" fill="#42a5f5"/>'
TIARA='<path d="M70 70 Q100 40 130 70 Q115 60 100 62 Q85 60 70 70 Z" fill="#ffd54f" stroke="#f9a825" stroke-width="2.5"/><circle cx="100" cy="52" r="6" fill="#f06292"/>'
CAP='<path d="M56 78 Q60 40 100 38 Q140 40 144 78 Z" fill="#2e7d32"/><rect x="50" y="72" width="100" height="12" rx="6" fill="#1b5e20"/><path d="M92 50 l8 -8 l8 8 l-8 8 z" fill="#ffca28"/>'
NINJA='<path d="M54 104 Q54 60 100 60 Q146 60 146 104 L146 98 Q100 92 54 98 Z" fill="#37474f"/><rect x="54" y="96" width="92" height="12" rx="6" fill="#e53935"/><path d="M146 100 q18 -4 24 8 q-14 -2 -22 2 z" fill="#e53935"/>'
SCARF='<path d="M70 150 L100 172 L130 150 L124 196 L76 196 Z" fill="#fff" opacity=".9"/><rect x="128" y="158" width="26" height="32" rx="4" fill="#fff8e1" stroke="#8d6e63" stroke-width="2.5" transform="rotate(12 141 174)"/><path d="M134 168 h16 M134 176 h12" stroke="#8d6e63" stroke-width="2" transform="rotate(12 141 174)"/>'
CAPE='<path d="M44 196 Q46 150 70 150 L100 168 L130 150 Q154 150 156 196 Z" fill="#7b1fa2"/><path d="M84 150 L100 168 L116 150 Z" fill="#fff"/>'
DRESS='<path d="M48 196 Q56 150 100 150 Q144 150 152 196 Z" fill="#f48fb1"/><path d="M80 152 Q100 170 120 152" stroke="#fff" stroke-width="4" fill="none"/>'
MEDAL='<circle cx="80" cy="172" r="6" fill="#ffca28"/><circle cx="96" cy="172" r="6" fill="#e53935"/>'
NINJABODY='<path d="M72 152 L128 192" stroke="#e53935" stroke-width="7"/>'
C = [
 ('duke','공작','#7b1fa2','#f3e5f5', chibi(CROWN,'#7b1fa2',CAPE,hair='#6d4c41'), '세금 징수','은화 3개를 받아요.','🛡 외부 원조를 막아요'),
 ('assassin','암살자','#37474f','#eceff1', chibi(NINJA,'#455a64',NINJABODY,hair='#263238'), '암살','은화 3개를 내고, 한 명의 세력 하나를 없애요.','백작부인에게 막혀요'),
 ('countess','백작부인','#d81b60','#fce4ec', chibi(TIARA,'#f48fb1',DRESS,hair='#ff8f00'), '—','자기 차례 행동은 없어요.','🛡 암살을 막아요'),
 ('captain','사령관','#2e7d32','#e8f5e9', chibi(CAP,'#388e3c',MEDAL,hair='#4e342e'), '갈취','한 명에게서 은화 2개를 빼앗아요.','🛡 갈취를 막아요'),
 ('diplomat','외교관','#1565c0','#e3f2fd', chibi('','#1565c0',SCARF,hair='#3e2723'), '교환','궁정 덱에서 2장을 보고, 2장을 돌려놓아요.','🛡 갈취를 막아요'),
]
def card(c):
    k,n,col,bg,svg,act,desc,block=c
    return f'''<div class="card" style="--c:{col};--bg:{bg}">
      <div class="top"><span class="nm">{n}</span></div>
      <div class="pic">{svg}</div>
      <div class="txt"><div class="act">{act if act!='—' else '행동 없음'}</div><div class="ds">{desc}</div><div class="bl">{block}</div></div>
    </div>'''
html = '''<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@page{size:A4;margin:8mm}
body{margin:0;font-family:"Noto Sans CJK KR","Apple SD Gothic Neo",sans-serif;background:#fff}
.sheet{display:grid;grid-template-columns:repeat(3,63mm);gap:3mm;padding:6mm;width:max-content}
.card{width:63mm;height:88mm;border-radius:5mm;background:var(--bg);border:1.2mm solid var(--c);box-sizing:border-box;display:flex;flex-direction:column;overflow:hidden;position:relative}
.card:before{content:"";position:absolute;inset:1.6mm;border:0.5mm dashed var(--c);border-radius:3.5mm;opacity:.35}
.top{text-align:center;padding:3mm 0 0}
.nm{display:inline-block;background:var(--c);color:#fff;font-weight:900;font-size:15pt;padding:.6mm 6mm;border-radius:10mm;letter-spacing:1px}
.pic{flex:1;display:flex;align-items:center;justify-content:center;padding:0 6mm}
.pic svg{width:44mm;height:44mm}
.txt{background:#fff;margin:0 3mm 3mm;border-radius:3mm;padding:2mm 3mm;text-align:center;min-height:21mm;box-sizing:border-box}
.act{font-weight:900;color:var(--c);font-size:11pt}
.ds{font-size:8.5pt;color:#333;line-height:1.35;margin-top:.5mm}
.bl{font-size:8pt;color:#666;margin-top:1mm}
</style></head><body><div class="sheet">'''+''.join(card(c) for c in C)+'''</div></body></html>'''
open('/tmp/coupcard/build/sian.html','w',encoding='utf-8').write(html)
