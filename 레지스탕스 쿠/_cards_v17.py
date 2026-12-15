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
ICON={'공작': '👑', '암살자': '🗡️', '백작부인': '🪭', '사령관': '⭐', '외교관': '📜'}
def card(c):
    n,col,bg,img,act,ds,bl=c
    return f'<div class="card fc" style="--c:{col};--bg:{bg}"><div class="inr"><div class="ic l">{ICON[n]}</div><div class="ic r">{ICON[n]}</div><div class="glow"></div><div class="pic"><img src="{IMG[img]}"></div><div class="rib"><span>{n}</span></div></div></div>'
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
BACK='<div class="card back"><div class="bk"><div class="bq"><span class="cr">👑</span></div></div></div>'
order=[0,0,0,1,1,1,2,2,2, 3,3,3,4,4,4]  # 한 줄에 한 인물 3장(선생님 요청 12-15)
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
sheets=[[(c,'char') for c in cards[:9]],[(c,'char') for c in cards[9:]]]
BK={'char':BACK,'sum':SBACK}
html='''<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@page{size:A4;margin:0}
@font-face{font-family:Jua;src:url(file:///tmp/coupcard/fonts/Jua.ttf)}@font-face{font-family:Gowun;src:url(file:///tmp/coupcard/fonts/Gowun.ttf)}
body,body *{font-family:Jua,sans-serif!important;font-weight:400!important}body{word-break:keep-all}.nm,.st,.sh,.gt,.gn,.act,.bt,.bq,.pt,.ph,b,th,.who,.warn,.gw{font-family:Jua,sans-serif;font-weight:400!important}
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
.bk{text-align:center;color:#6d4c41}.bq{font-size:50pt;width:32mm;height:32mm;border-radius:50%;border:1.2mm solid #c9a227;background:radial-gradient(circle,#fffdf5,#f3e3b8 75%);box-shadow:0 0 0 1.2mm #fdf6e3,0 0 0 1.8mm #c9a227,0 0 0 4mm #fdf6e3;color:#6d4c41;display:flex;align-items:center;justify-content:center;margin:0 auto}
.sback{background:radial-gradient(circle,#a1887f 0%,#5d4037 70%);border-color:#5d4037}.bt{margin-top:4mm;font-size:14pt;letter-spacing:1px;background:#fdf6e3;padding:0 2mm}
.pg{position:relative;width:210mm;height:296.5mm;page-break-after:always;overflow:hidden}
.slot{position:absolute;width:63mm;height:88mm}.bleed{position:absolute}.cr{font-size:46pt;line-height:1;filter:drop-shadow(0 .6mm .4mm rgba(93,64,55,.35))}.crown{font-size:22pt;margin-bottom:-4.5mm;position:relative;z-index:2;filter:drop-shadow(0 .4mm 0 #fdf6e3)}.pat{background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60'><g fill='none' stroke='%23a1887f' stroke-width='2' opacity='.4'><path d='M8 22 L12 12 L17 18 L22 10 L27 18 L32 12 L36 22 Z'/><path d='M44 40 l6 6 m0 -6 l-6 6'/><circle cx='22' cy='45' r='4'/><path d='M50 8 l2 4 4 .5 -3 3 .8 4 -3.8 -2 -3.8 2 .8 -4 -3 -3 4 -.5z'/></g></svg>");background-size:15mm 15mm}
.slot.bk2 .sback{transform:scale(.9);transform-origin:center}.slot.bk2 .back{background:transparent}.slot.bk2 .rules{background:#fff8e1;border:none}
.cut{position:absolute;z-index:5}.cut.v{border-left:.3mm dashed #999}.cut.h{border-top:.3mm dashed #999}
.pn{position:absolute;bottom:6mm;left:0;right:0;text-align:center;font-size:8pt;color:#888}
.back,.sback,.rules{border-radius:0}
.tbl table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:7.8pt;line-height:1.15;background:#fff}
.tbl th{background:#5d4037;color:#fff;font-size:7.2pt;padding:.5mm .2mm;line-height:1.1}.tbl td{border:.2mm solid #bcaaa4;padding:.8mm .3mm;text-align:center}.tbl td.ac{white-space:nowrap;font-size:7.6pt}
.tbl td.who{color:#fff;font-weight:900;font-size:7.4pt;line-height:1.1}.tbl td.bl2{font-weight:700;color:#c62828}
.tip{margin-top:1.2mm;text-align:center;font-weight:700;font-size:8pt}.tbl .warn{font-size:8pt;margin-top:1mm}.tbl{padding:2.4mm 2mm}.tbl:before{display:none}.tbl .tip{margin-top:.6mm}
.pbox{position:absolute}.pp{box-sizing:border-box;width:196mm;height:70mm;padding:4mm 5mm;display:flex;align-items:center}.pp,.pp *{font-family:Jua,sans-serif!important;font-weight:400!important}
.pt{text-align:center;font-size:20pt;color:#5d4037}
.pp table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:11pt;line-height:1.1}
.pp th{background:#5d4037;color:#fff;font-size:11pt;padding:1mm .3mm}.pp td{border:.3mm solid #bcaaa4;padding:1.05mm .4mm;text-align:center}.pp td.xx{color:#9e9e9e}
.pp td.who{color:#fff;font-size:11.5pt}.pp td.ac{font-size:11.5pt}.pp td.bl2{color:#222}
.ph{background:#8d6e63;color:#fff;border-radius:2mm;padding:.6mm 2mm;font-size:10pt;margin-top:.6mm}
.pr{font-size:9pt;line-height:1.35}.pw{background:#ffebee;color:#c62828;border-radius:2mm;padding:1.2mm;text-align:center;font-family:Jua;font-size:10pt;line-height:1.35}
.pc{text-align:center;font-family:Jua;font-size:10pt}
.fc{border:none;background:var(--c);padding:2.6mm}
.fc:before{display:none}
.inr{position:relative;flex:1;border-radius:2.6mm;border:.7mm solid #e6b94a;box-shadow:inset 0 0 0 .6mm rgba(255,255,255,.7);background:radial-gradient(circle at 50% 42%,#fff 0%,var(--bg) 55%,color-mix(in srgb,var(--bg) 70%,var(--c)) 100%);overflow:hidden;display:flex;flex-direction:column}
.inr:after{content:"";position:absolute;inset:0;background:repeating-conic-gradient(from 0deg at 50% 42%,rgba(255,255,255,.35) 0 6deg,transparent 6deg 18deg);pointer-events:none}
.glow{position:absolute;left:50%;top:42%;width:44mm;height:44mm;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.95) 0%,rgba(255,255,255,0) 70%)}
.fc .pic{position:relative;z-index:1;padding:4mm 0 0}.fc .pic img{max-height:60mm;max-width:52mm;filter:drop-shadow(0 .8mm .8mm rgba(0,0,0,.25))}
.ic{position:absolute;top:1.6mm;z-index:2;width:7.5mm;height:7.5mm;border-radius:50%;background:var(--c);border:.5mm solid #e6b94a;display:flex;align-items:center;justify-content:center;font-size:9pt}.ic.l{left:1.6mm}.ic.r{right:1.6mm}
.rib{position:relative;z-index:2;margin:0 -1mm 2.5mm;text-align:center}
.rib span{display:inline-block;min-width:34mm;background:linear-gradient(#fff3,#0000 60%),var(--c);color:#fff;font-family:Jua;font-size:17pt;letter-spacing:1.5px;padding:.6mm 7mm .2mm;border:.6mm solid #e6b94a;clip-path:polygon(0 0,100% 0,94% 50%,100% 100%,0 100%,6% 50%);text-shadow:0 .4mm 0 rgba(0,0,0,.3)}
.gp2 .gbox,.gp2 .gbox *{font-family:Jua,sans-serif!important;font-weight:400!important}.gpage{width:210mm;height:296.5mm;page-break-after:always;box-sizing:border-box;padding:6mm 8mm;display:flex;flex-direction:column;justify-content:space-between;position:relative}
.gcut{border-top:.3mm dashed #999;height:0;font-size:9pt;color:#999;line-height:0}
.gbox{position:absolute;width:196mm;height:140mm;padding:3mm;box-sizing:border-box}.guide{height:134mm;border:.8mm solid #5d4037;border-radius:5mm;background:#fff8e1;display:flex;font-size:10.8pt;line-height:1.4;overflow:hidden}
.gl{width:52%;border-right:.6mm dashed #bcaaa4;padding:2mm 3mm;box-sizing:border-box}.grr{flex:1;padding:2mm 4mm;box-sizing:border-box}
.gt{text-align:center;font-size:15pt;margin:1mm 0 2mm;background:#5d4037;color:#fff;border-radius:3mm;padding:.8mm 0}
.gr{display:flex;gap:2mm;background:#fff;border-radius:3mm;padding:1mm 1.5mm;align-items:center;margin-bottom:1mm}
.gr img{width:16mm;height:20mm;object-fit:contain}.gl{font-size:10pt;line-height:1.3}.gn{font-size:12pt}.gb{font-weight:700}
.gc{text-align:center;font-weight:700;margin:1mm 0 2.5mm}.gi{margin:0 0 2.4mm;background:#fff;border-radius:3mm;padding:1.2mm 2.5mm}.gi b{font-size:11pt;color:#5d4037}
.gw{text-align:center;color:#c62828;background:#ffebee;border-radius:3mm;padding:1.5mm;margin-top:2mm;font-size:10.5pt}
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
    k0=sh[0][1]; col='#fdf6e3' if k0=='char' else '#5d4037'
    # 뒷면: 칸 구분 없이 한 장 전체에 색을 깔고(바깥 8mm 더), 틀·구분선 없음 → 밀려도 카드끼리 차이가 안 남
    pat=' pat' if k0=='char' else ''
    html+=f'<div class="bleed{pat}" style="background-color:{col};left:{L0-8}mm;top:{T0-8}mm;width:{3*W+16}mm;height:{((len(sh)+2)//3)*H+16}mm"></div>'
    for i,(f,k) in enumerate(sh):
        c=2-(i%3); r=i//3   # 긴 쪽 넘김: 좌우 뒤집기
        html+=f'<div class="slot bk2" style="left:{L0+c*W}mm;top:{T0+r*H}mm">{BK[k]}</div>'
    html+='</div>'
# 모둠 안내(선생님 왼쪽 사진 모양, A4 반 장 = A5 가로, 한 쪽에 2모둠 몫) — 오타 고침·이름 통일·귀여운 그림
# 모둠 안내: 원래 자료 문장 그대로, 이름·오타만 맞춤(대사으로→외교관으로, 백작 부인→백작부인, 플레이를→플레이어를, 궁정 댁→궁정 덱) — 선생님 12-15
GUIDE_CH=[('공작','#7b1fa2','ch0.png','<b>세금징수</b> - 은화 3개를 받습니다.','이 행동은 저지할 수 없습니다.'),
 ('사령관','#2e7d32','ch3.png','<b>갈취</b> - 다른 플레이어를 지목해<br>은화 2개를 빼앗습니다.','이 행동은 사령관, 외교관으로 저지할 수 있습니다.'),
 ('암살자','#37474f','ch1.png','<b>암살</b> - 은화 3개를 지불합니다.<br>플레이어 한 명을 지목해 세력 하나를 잃게 합니다.','이 행동은 백작부인으로 저지할 수 있습니다.'),
 ('백작부인','#d81b60','ch2.png','암살을 저지할 수 있습니다.','이 행동은 저지할 수 없습니다.'),
 ('외교관','#1565c0','ch4.png','<b>교환</b> - 궁정 덱에서 카드 2장을 가져온 후,<br>카드 2장을 돌려놓습니다.','이 행동은 저지할 수 없습니다.')]
def guide():
    L=''.join(f'<div class="gr"><img src="{IMG[i]}"><div><div class="gn" style="color:{c}">{n}</div><div>{a}</div><div class="gb">{b}</div></div></div>' for n,c,i,a,b in GUIDE_CH)
    R='''<div class="gt">행동 요약</div><p class="gc">자신의 차례가 되면 아래의<br>행동 중 하나를 <b>반드시</b> 해야 합니다.</p>
<div class="gi"><b>● 소득</b><br>은화 1개를 받습니다.<br>이 행동은 저지할 수 없고 도전할 수 없습니다.</div>
<div class="gi"><b>● 외부원조</b><br>은화 2개를 받습니다.<br>이 행동은 공작이 저지할 수 있습니다.</div>
<div class="gi"><b>● 쿠데타</b><br>은화 7개를 지불하고 플레이어 한 명을 지목합니다.<br>지목된 플레이어는 세력 하나를 잃습니다.</div>
<div class="gi"><b>● 캐릭터 행동</b><br>캐릭터 행동 중 하나를 선택해 선언합니다.<br>이때는 진실이든 거짓이든 말할 수 있습니다.</div>
<p class="gw">만약 차례를 시작할 때, 은화가 10개<br>이상인 경우 반드시 쿠데타를 해야 합니다.</p>'''
    return f'<div class="guide"><div class="gl"><div class="gt">캐릭터 행동 요약</div>{L}</div><div class="grr">{R}</div></div>'

# 개인 행동 요약표: 원래 자료(레지스탕스 쿠 보드게임.pdf 4쪽) 문장 그대로, 이름만 카드 기준으로 맞춤
# (수입→소득, 해외원조→외부원조, 쿠→쿠데타, 코인→은화, 강탈→갈취, 공작부인→백작부인) — 선생님 12-15
PROWS=[('기본행동','#757575','소득','은화 1개를 가져옴','X'),('기본행동','#757575','외부원조','은화 2개를 가져옴','X'),('기본행동','#757575','쿠데타','상대의 인물카드를 제거함 (은화 7개 소모)','X'),
 ('공작','#7b1fa2','세금징수','은화 3개를 가져옴','외부원조를 막음'),('암살자','#37474f','암살','상대의 인물카드를 제거함 (은화 3개 소모)','X'),
 ('외교관','#1565c0','교환','인물카드 2장 교환','갈취를 막음'),('사령관','#2e7d32','갈취','상대에게 은화 2개를 갈취','갈취를 막음'),('백작부인','#d81b60','X','X','암살을 막음')]
def prow(r,i):
    who,col,act,eff,bl=r
    w='' if (who=='기본행동' and i>0) else (f'<td class="who" style="background:{col}" rowspan="3">기본행동</td>' if who=='기본행동' else f'<td class="who" style="background:{col}">{who}</td>')
    x=lambda v,c='': f'<td class="{c}">{v}</td>' if v!='X' else '<td class="xx">✕</td>'
    return f'<tr>{w}{x(act,"ac")}{x(eff)}{x(bl,"bl2")}</tr>'
def personal():
    t='<table><colgroup><col style="width:26mm"><col style="width:28mm"><col><col style="width:40mm"></colgroup><tr><th>인물</th><th>행동</th><th>효과</th><th>방해</th></tr>'+''.join(prow(r,i) for i,r in enumerate(PROWS))+'</table>'
    return f'<div class="pp">{t}</div>'
PH=70; PX=7; PY=8.5; PW=196
html+='<div class="pg">'+''.join(f'<div class="pbox" style="left:{PX}mm;top:{PY+y*PH}mm;width:{PW}mm;height:{PH}mm">{personal()}</div>' for y in range(4))
html+=''.join(f'<div class="cut h" style="top:{PY+y*PH}mm;left:0;width:210mm"></div>' for y in range(5))
html+=''.join(f'<div class="cut v" style="left:{x}mm;top:0;height:296.5mm"></div>' for x in (PX,PX+PW))+'</div>'
html+='<div class="pg gp2">'+''.join(f'<div class="gbox" style="left:7mm;top:{8.5+y*140}mm">'+guide()+'</div>' for y in range(2))+''.join(f'<div class="cut h" style="top:{8.5+y*140}mm;left:0;width:210mm"></div>' for y in range(3))+''.join(f'<div class="cut v" style="left:{x}mm;top:0;height:296.5mm"></div>' for x in (7,203))+'</div>'
html+='</body></html>'
open(D+'coup_v2.html','w',encoding='utf-8').write(html)
