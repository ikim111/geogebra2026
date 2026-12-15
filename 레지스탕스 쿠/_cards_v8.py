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
    return f'<div class="card" style="--c:{col};--bg:{bg}"><div class="top"><span class="nm">{n}</span></div><div class="pic"><img src="{IMG[img]}"></div></div>'
ROWS=[('기본','#757575','소득','은화 1개 받기','✕'),('기본','#757575','외부 원조','은화 2개 받기','공작'),('기본','#757575','쿠데타','은화 7개 내고<br>세력 1장 없애기','✕'),
 ('공작','#7b1fa2','세금 징수','은화 3개 받기','✕'),('암살자','#37474f','암살','은화 3개 내고<br>세력 1장 없애기','백작<br>부인'),
 ('외교관','#1565c0','교환','카드 2장 보고<br>2장 돌려놓기','✕'),('사령관','#2e7d32','갈취','은화 2개 빼앗기','사령관<br>외교관'),('백작<br>부인','#d81b60','—','암살을 막아요','✕')]
def trow(r,i):
    who,col,act,eff,bl=r
    w='' if (who=='기본' and i>0) else (f'<td class="who" style="background:{col}" rowspan="3">기본</td>' if who=='기본' else f'<td class="who" style="background:{col}">{who}</td>')
    return f'<tr>{w}<td class="ac"><b>{act}</b></td><td>{eff}</td><td class="bl2">{bl}</td></tr>'
SUM='<div class="card sum tbl"><div class="st">🎭 행동 요약</div><table><colgroup><col style="width:11mm"><col style="width:12.5mm"><col><col style="width:11mm"></colgroup><tr><th>인물</th><th>행동</th><th>효과</th><th>막는<br>인물</th></tr>'+''.join(trow(r,i) for i,r in enumerate(ROWS))+'</table><div class="warn">🤥 거짓말 OK · ⚠️ 10개 이상이면 쿠데타</div><div class="tip">💰 10원 = 은화 1개 · 50원 = 은화 5개</div></div>'
COIN='<div class="coin"><span>1</span><small>은화</small></div>'
COIN5='<div class="coin c5"><span>5</span><small>은화</small></div>'
BACK='<div class="card back"><div class="bk"><div class="bq">?</div><div class="bt">누가 진짜일까?</div></div></div>'
order=[0,1,2,3,4,0,1,2,3, 4,0,1,2,3,4]  # 쪽마다 5인물 섞기
cards=[card(C[i]) for i in order]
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
sheets=[[(c,'char') for c in cards[:9]],[(c,'char') for c in cards[9:]],[(SUM,'sum')]*9]
BK={'char':BACK,'sum':SBACK}
html='''<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@page{size:A4;margin:0}
body{margin:0;font-family:"Noto Sans CJK KR",sans-serif}
.page{page:por;width:210mm;height:297mm;box-sizing:border-box;padding:10mm 9mm;page-break-after:always;display:grid;grid-template-columns:repeat(3,63mm);grid-auto-rows:88mm;gap:2mm 3mm;align-content:start;justify-content:center}
.card{width:63mm;height:88mm;border-radius:0;background:var(--bg);border:1.1mm solid var(--c);box-sizing:border-box;display:flex;flex-direction:column;overflow:hidden;position:relative}
.card:before{content:"";position:absolute;inset:1.5mm;border:.4mm dashed var(--c);border-radius:0;opacity:.35}
.top{text-align:center;padding:2.6mm 0 0}.nm{display:inline-block;background:var(--c);color:#fff;font-weight:900;font-size:15pt;padding:.4mm 6mm;border-radius:10mm}
.pic{flex:1;display:flex;align-items:center;justify-content:center;min-height:0;padding:1mm 0}.pic img{max-height:66mm;max-width:54mm}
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
.back:before{display:none}.back{border:none;background:transparent}
.bk{text-align:center;color:#ffd54f}.bq{font-size:48pt;font-weight:900;width:30mm;height:30mm;border-radius:50%;border:1mm solid #ffd54f;display:flex;align-items:center;justify-content:center;margin:0 auto}
.sback{background:radial-gradient(circle,#a1887f 0%,#5d4037 70%);border-color:#5d4037}.bt{margin-top:4mm;font-size:12pt;font-weight:900;letter-spacing:1px}
.pg{position:relative;width:210mm;height:296.5mm;page-break-after:always;overflow:hidden}
.slot{position:absolute;width:63mm;height:88mm}.bleed{position:absolute}
.slot.bk2 .sback{transform:scale(.9);transform-origin:center}.slot.bk2 .back{background:transparent}.slot.bk2 .rules{background:#fff8e1;border:none}
.cut{position:absolute;z-index:5}.cut.v{border-left:.3mm dashed #999}.cut.h{border-top:.3mm dashed #999}
.pn{position:absolute;bottom:6mm;left:0;right:0;text-align:center;font-size:8pt;color:#888}
.back,.sback,.rules{border-radius:0}
.tbl table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:7.8pt;line-height:1.15;background:#fff}
.tbl th{background:#5d4037;color:#fff;font-size:7.2pt;padding:.5mm .2mm;line-height:1.1}.tbl td{border:.2mm solid #bcaaa4;padding:.8mm .3mm;text-align:center}.tbl td.ac{white-space:nowrap;font-size:7.6pt}
.tbl td.who{color:#fff;font-weight:900;font-size:7.4pt;line-height:1.1}.tbl td.bl2{font-weight:700;color:#c62828}
.tip{margin-top:1.2mm;text-align:center;font-weight:700;font-size:8pt}.tbl .warn{font-size:8pt;margin-top:1mm}.tbl{padding:2.4mm 2mm}.tbl:before{display:none}.tbl .tip{margin-top:.6mm}
.gpage{width:210mm;height:296.5mm;page-break-after:always;box-sizing:border-box;padding:6mm 8mm;display:flex;flex-direction:column;justify-content:space-between;position:relative}
.gcut{border-top:.3mm dashed #999;height:0;font-size:9pt;color:#999;line-height:0}
.guide{height:136mm;border:.6mm solid #333;display:flex;font-size:9.2pt;line-height:1.35}
.gl{width:52%;border-right:.6mm solid #333;padding:2mm 3mm;box-sizing:border-box}.grr{flex:1;padding:2mm 4mm;box-sizing:border-box}
.gt{text-align:center;font-weight:900;font-size:15pt;margin:1mm 0 2mm}
.gr{display:flex;gap:2mm;border:.3mm solid #555;border-top:none;padding:1mm;align-items:center}.gr:first-of-type{border-top:.3mm solid #555}
.gr img{width:17mm;height:22mm;object-fit:contain}.gn{font-weight:900;font-size:10pt}.gb{font-weight:700}
.gc{text-align:center;font-weight:700;margin:1mm 0 2.5mm}.gi{margin:0 0 2.6mm}.gi b{font-size:10pt}
.gw{text-align:center;color:#d32f2f;font-weight:900;margin-top:2mm}
</style></head><body>'''
L0,T0,W,H=10.5,16.5,63,88
for sh in sheets:
    html+='<div class="pg front">'+''.join(f'<div class="slot" style="left:{L0+(i%3)*W}mm;top:{T0+(i//3)*H}mm">{f}</div>' for i,(f,k) in enumerate(sh))
    nr=(len(sh)+2)//3
    for x in range(4): html+=f'<div class="cut v" style="left:{L0+x*W}mm;top:{T0-6}mm;height:{nr*H+12}mm"></div>'
    nr=(len(sh)+2)//3
    for y in range(nr+1): html+=f'<div class="cut h" style="top:{T0+y*H}mm;left:{L0-6}mm;width:{3*W+12}mm"></div>'
    html+='<div class="pn">앞면 — 양면 인쇄(긴 쪽 넘김). 점선대로 자르세요.</div></div>'
    html+='<div class="pg">'
    k0=sh[0][1]; col='#1a237e' if k0=='char' else '#5d4037'
    # 뒷면: 칸 구분 없이 한 장 전체에 색을 깔고(바깥 8mm 더), 틀·구분선 없음 → 밀려도 카드끼리 차이가 안 남
    html+=f'<div class="bleed" style="background:{col};left:{L0-8}mm;top:{T0-8}mm;width:{3*W+16}mm;height:{((len(sh)+2)//3)*H+16}mm"></div>'
    for i,(f,k) in enumerate(sh):
        c=2-(i%3); r=i//3   # 긴 쪽 넘김: 좌우 뒤집기
        html+=f'<div class="slot bk2" style="left:{L0+c*W}mm;top:{T0+r*H}mm">{BK[k]}</div>'
    html+='</div>'
# 모둠 안내(선생님 왼쪽 사진 모양, A4 반 장 = A5 가로, 한 쪽에 2모둠 몫) — 오타 고침·이름 통일·귀여운 그림
GUIDE_CH=[('공작','#7b1fa2','ch0.png','<b>세금 징수</b> - 은화 3개를 받습니다.','이 행동은 막을 수 없습니다.'),
 ('사령관','#2e7d32','ch3.png','<b>갈취</b> - 다른 플레이어를 지목해 은화 2개를 빼앗습니다.','이 행동은 사령관, 외교관으로 막을 수 있습니다.'),
 ('암살자','#37474f','ch1.png','<b>암살</b> - 은화 3개를 내고, 플레이어 한 명을 지목해 세력 하나를 잃게 합니다.','이 행동은 백작부인으로 막을 수 있습니다.'),
 ('백작부인','#d81b60','ch2.png','암살을 막을 수 있습니다.','이 행동은 막을 수 없습니다.'),
 ('외교관','#1565c0','ch4.png','<b>교환</b> - 궁정 덱에서 카드 2장을 가져온 뒤, 카드 2장을 돌려놓습니다.','이 행동은 막을 수 없습니다.')]
def guide():
    L=''.join(f'<div class="gr"><img src="{IMG[i]}"><div><div class="gn" style="color:{c}">{n}</div><div>{a}</div><div class="gb">{b}</div></div></div>' for n,c,i,a,b in GUIDE_CH)
    R='''<div class="gt">행동 요약</div><p class="gc">자신의 차례가 되면 아래의<br>행동 중 하나를 <b>반드시</b> 해야 합니다.</p>
<div class="gi"><b>● 소득</b><br>은화 1개를 받습니다.<br>이 행동은 막을 수 없고 도전할 수 없습니다.</div>
<div class="gi"><b>● 외부 원조</b><br>은화 2개를 받습니다.<br>이 행동은 공작이 막을 수 있습니다.</div>
<div class="gi"><b>● 쿠데타</b><br>은화 7개를 내고 플레이어 한 명을 지목합니다.<br>지목된 플레이어는 세력 하나를 잃습니다.</div>
<div class="gi"><b>● 캐릭터 행동</b><br>캐릭터 행동 중 하나를 골라 선언합니다.<br>이때는 진실이든 거짓이든 말할 수 있습니다.</div>
<p class="gw">차례를 시작할 때 은화가 10개 이상이면<br>반드시 쿠데타를 해야 합니다.</p>'''
    return f'<div class="guide"><div class="gl"><div class="gt">캐릭터 행동 요약</div>{L}</div><div class="grr">{R}</div></div>'
html+='<div class="gpage">'+guide()+'<div class="gcut">✂</div>'+guide()+'</div>'
html+='</body></html>'
open(D+'coup_v2.html','w',encoding='utf-8').write(html)
