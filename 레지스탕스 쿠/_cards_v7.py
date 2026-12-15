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
# 방탈출 카드와 같은 양면 인쇄 방식(2026-12-15 선생님 지적): 앞면 1쪽 → 뒷면 1쪽, 긴 쪽 넘김이라 좌우 뒤집기.
# 뒷면은 칸보다 바깥까지 색을 깔아(블리드) 조금 밀려도 흰 종이가 안 보이게, 자르는 점선은 앞면에만.
slots=[(c,'char') for c in cards]+[(SUM,'sum')]*12
sheets=[slots[i:i+9] for i in range(0,len(slots),9)]
BK={'char':BACK,'sum':SBACK}
html='''<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@page{size:A4;margin:0}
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
.pg{position:relative;width:210mm;height:296.5mm;page-break-after:always;overflow:hidden}
.slot{position:absolute;width:63mm;height:88mm}.bleed{position:absolute}
.slot.bk2 .card{transform:scale(.93);transform-origin:center}
.cut{position:absolute;z-index:5}.cut.v{border-left:.3mm dashed #999}.cut.h{border-top:.3mm dashed #999}
.pn{position:absolute;bottom:6mm;left:0;right:0;text-align:center;font-size:8pt;color:#888}
.back,.sback,.rules{border-radius:4mm}
</style></head><body>'''
L0,T0,W,H=10.5,16.5,63,88
for sh in sheets:
    html+='<div class="pg front">'+''.join(f'<div class="slot" style="left:{L0+(i%3)*W}mm;top:{T0+(i//3)*H}mm">{f}</div>' for i,(f,k) in enumerate(sh))
    for x in range(4): html+=f'<div class="cut v" style="left:{L0+x*W}mm;top:{T0-6}mm;height:{3*H+12}mm"></div>'
    for y in range(4): html+=f'<div class="cut h" style="top:{T0+y*H}mm;left:{L0-6}mm;width:{3*W+12}mm"></div>'
    html+='<div class="pn">앞면 — 양면 인쇄(긴 쪽 넘김). 점선대로 자르세요.</div></div>'
    html+='<div class="pg">'
    rows=(len(sh)+2)//3
    for i,(f,k) in enumerate(sh):
        c=2-(i%3); r=i//3   # 긴 쪽 넘김: 좌우 뒤집기
        col='#1a237e' if k=='char' else '#5d4037'
        html+=f'<div class="bleed" style="background:{col};left:{L0+c*W-(5 if c==0 else 0)}mm;top:{T0+r*H-(6 if r==0 else 0)}mm;width:{W+(5 if c in (0,2) else 0)}mm;height:{H+(6 if r in (0,rows-1) else 0)}mm"></div>'
        html+=f'<div class="slot bk2" style="left:{L0+c*W}mm;top:{T0+r*H}mm">{BK[k]}</div>'
    html+='</div>'
html+='</body></html>'
open(D+'coup_v2.html','w',encoding='utf-8').write(html)
