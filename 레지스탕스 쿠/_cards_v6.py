# 쿠 카드 v2: GPT 귀여운 그림 + 선생님 카드의 인물·행동 글. A4에 63×88mm 9장. 3장씩 15장 + 요약 카드 + 종이 은화(모둠당 50개)
import base64
def b64(f): return 'data:image/png;base64,'+base64.b64encode(open(f,'rb').read()).decode()
D='/tmp/coupcard/build/'
C=[('공작','#7b1fa2','#f3e5f5','ch0.png','세금 징수','은화 3개를 받아요.','🛡 외부 원조를 막아요'),
   ('암살자','#37474f','#eceff1','ch1.png','암살','은화 3개를 내고, 한 명의 세력 하나를 없애요.','백작부인에게 막혀요'),
   ('백작부인','#d81b60','#fce4ec','ch2.png','암살 막기','자기 차례에 하는 행동은 없어요.','🛡 암살을 막아요'),
   ('사령관','#2e7d32','#e8f5e9','ch3.png','갈취','한 명에게서 은화 2개를 빼앗아요.','🛡 갈취를 막아요'),
   ('외교관','#1565c0','#e3f2fd','ch4.png','교환','궁정 덱에서 2장을 가져온 뒤, 2장을 돌려놓아요.','🛡 갈취를 막아요')]
IMG={c[3]:b64(D+c[3]) for c in C}
def card(c):
    n,col,bg,img,act,ds,bl=c
    return f'<div class="card" style="--c:{col};--bg:{bg}"><div class="top"><span class="nm">{n}</span></div><div class="pic"><img src="{IMG[img]}"></div><div class="txt"><div class="act">{act}</div><div class="ds">{ds}</div><div class="bl">{bl}</div></div></div>'
SUM='''<div class="card sum"><div class="st">🎭 행동 요약</div>
<div class="sh">누구나 할 수 있는 행동</div>
<div class="row"><b>소득</b> 은화 1개 받기 <i>막기·도전 ✕</i></div>
<div class="row"><b>외부 원조</b> 은화 2개 받기 <i>공작이 막음</i></div>
<div class="row"><b>쿠데타</b> 은화 7개 내고, 한 명의 세력 하나 없애기 <i>막기 ✕</i></div>
<div class="sh">인물 행동 (거짓말 가능!)</div>
<div class="row"><b style="color:#7b1fa2">공작</b> 세금 징수: 은화 3개</div>
<div class="row"><b style="color:#37474f">암살자</b> 은화 3개 내고 세력 하나 없애기</div>
<div class="row"><b style="color:#2e7d32">사령관</b> 갈취: 은화 2개 빼앗기</div>
<div class="row"><b style="color:#1565c0">외교관</b> 교환: 2장 가져와 2장 돌려놓기</div>
<div class="row"><b style="color:#d81b60">백작부인</b> 암살 막기</div>
<div class="row" style="text-align:center;margin-top:1.2mm">💰 <b style="min-width:0">10원</b> = 은화 1개, <b style="min-width:0">50원</b> = 은화 5개</div><div class="warn">⚠️ 차례 시작에 은화가 10개 이상이면<br>반드시 쿠데타!</div></div>'''
COIN='<div class="coin"><span>1</span><small>은화</small></div>'
COIN5='<div class="coin c5"><span>5</span><small>은화</small></div>'
BACK='<div class="card back"><div class="bk"><div class="bq">?</div><div class="bt">누가 진짜일까?</div></div></div>'
cards=[card(c) for c in C for _ in range(3)]
SBACK='''<div class="card sum rules"><div class="st">🙋 도전! · 🛡 막기</div>
<div class="sh">"도전!" 누가 인물 행동을 말하면</div>
<div class="row">의심되면 아무나 <b style="min-width:0">"도전!"</b>을 외쳐요.</div>
<div class="row"><b style="min-width:0;color:#2e7d32">진짜였다 (도전 실패)</b><br>→ 카드를 보여 주고 섞어 넣은 뒤 새 카드 1장. 도전한 사람이 세력 1장 잃음</div>
<div class="row"><b style="min-width:0;color:#c62828">거짓말이었다 (도전 성공)</b><br>→ 거짓말한 사람이 세력 1장 잃고, 행동은 없던 일</div>
<div class="sh">🛡 막기</div>
<div class="row">막는 인물이라고 말하면 막을 수 있어요. 막기도 거짓말일 수 있고, 도전받을 수 있어요.</div>
<div class="warn">세력 카드 2장을 모두 잃으면 탈락!<br>마지막까지 남은 한 명이 승리</div></div>'''
pairs=['<div class="pair">'+c+BACK+'</div>' for c in cards]+['<div class="pair">'+SUM+SBACK+'</div>']*9
fold=[pairs[i:i+4] for i in range(0,len(pairs),4)]
pages=[]
html='''<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@page{size:A4 landscape;margin:0}@page por{size:A4;margin:0}
body{margin:0;font-family:"Noto Sans CJK KR",sans-serif}
.page{page:por;width:210mm;height:297mm;box-sizing:border-box;padding:10mm 9mm;page-break-after:always;display:grid;grid-template-columns:repeat(3,63mm);grid-auto-rows:88mm;gap:2mm 3mm;align-content:start;justify-content:center}
.card{width:63mm;height:88mm;border-radius:4mm;background:var(--bg);border:1.1mm solid var(--c);box-sizing:border-box;display:flex;flex-direction:column;overflow:hidden;position:relative}
.card:before{content:"";position:absolute;inset:1.5mm;border:.4mm dashed var(--c);border-radius:3mm;opacity:.35}
.top{text-align:center;padding:2.6mm 0 0}.nm{display:inline-block;background:var(--c);color:#fff;font-weight:900;font-size:15pt;padding:.4mm 6mm;border-radius:10mm}
.pic{flex:1;display:flex;align-items:center;justify-content:center;min-height:0;padding:1mm 0}.pic img{max-height:43mm;max-width:50mm}
.txt{background:#fff;margin:0 2.6mm 2.6mm;border-radius:2.5mm;padding:1.6mm 2.5mm;text-align:center;min-height:20mm;box-sizing:border-box;position:relative}
.act{font-weight:900;color:var(--c);font-size:11pt}.ds{font-size:9.5pt;line-height:1.3;margin-top:.4mm;color:#222}.bl{font-size:9pt;color:#555;margin-top:.8mm;font-weight:700}
.sum{--c:#5d4037;--bg:#fff8e1;padding:2.6mm 3mm;font-size:8.6pt;line-height:1.25}
.st{text-align:center;font-weight:900;font-size:11pt;color:#5d4037;margin-bottom:1mm}
.sh{font-weight:900;color:#fff;background:#8d6e63;border-radius:2mm;padding:.2mm 2mm;margin:1mm 0 .5mm;font-size:8.6pt}
.row{margin:.35mm 0}.row b{display:inline-block;min-width:13mm}.row i{font-style:normal;color:#c62828;font-size:8pt}
.warn{margin-top:1.6mm;background:#ffebee;color:#c62828;border-radius:2mm;padding:1mm;text-align:center;font-weight:700}
.cpage{width:210mm;height:297mm;box-sizing:border-box;padding:8mm 15mm;display:grid;grid-template-columns:repeat(6,30mm);grid-auto-rows:20mm;gap:0;justify-content:center;align-content:start;page-break-after:always}
.coin{width:30mm;height:20mm;background:#eceff1;border:.25mm dashed #607d8b;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:2mm;color:#37474f;position:relative}.coin:before{content:'';position:absolute;inset:1.6mm;border:.5mm solid #90a4ae;border-radius:2mm}
.coin span{font-size:18pt;font-weight:900;line-height:1;width:10mm;height:10mm;border-radius:50%;background:#cfd8dc;display:flex;align-items:center;justify-content:center}.coin small{font-size:9pt;font-weight:900}.c5{background:#fff3c4;color:#8d6e00}.c5:before{border-color:#f9a825}.c5 span{background:#ffd54f}
.note{grid-column:1/-1;font-size:9pt;color:#555;height:8mm}
.fpage{width:297mm;height:210mm;box-sizing:border-box;padding:8mm 10mm;display:grid;grid-template-columns:repeat(2,126mm);grid-template-rows:6mm 88mm 88mm;gap:3mm 12mm;justify-content:center;align-content:start;page-break-after:always}
.fnote{grid-column:1/-1;font-size:9pt;color:#555}
.pair{display:flex;width:126mm;height:88mm;position:relative}
.pair:after{content:"";position:absolute;left:63mm;top:-2mm;bottom:-2mm;border-left:.3mm dashed #888}
.back{--c:#1a237e;--bg:#283593;border-color:#1a237e;align-items:center;justify-content:center;background:radial-gradient(circle,#3949ab 0%,#1a237e 70%)}
.back:before{border-color:#ffd54f;opacity:.7}
.bk{text-align:center;color:#ffd54f}.bq{font-size:48pt;font-weight:900;width:30mm;height:30mm;border-radius:50%;border:1mm solid #ffd54f;display:flex;align-items:center;justify-content:center;margin:0 auto}
.sback{background:radial-gradient(circle,#a1887f 0%,#5d4037 70%);border-color:#5d4037}.bt{margin-top:4mm;font-size:12pt;font-weight:900;letter-spacing:1px}
</style></head><body>'''
for f in fold: html+='<div class="fpage"><div class="fnote">✂ 바깥 테두리대로 잘라, 가운데 점선을 접어 풀로 붙이세요 (단면 인쇄).</div>'+''.join(f)+'</div>'
for p in pages: html+='<div class="page">'+''.join(p)+'</div>'
# 은화는 실제 동전(10원·50원)으로 대신함(선생님 결정 12-15)
html+='</body></html>'
open(D+'coup_v2.html','w',encoding='utf-8').write(html)
