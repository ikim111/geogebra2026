// 🛠 AI 수업 도구 실행 칸(2026-12-27): aimake.html(만들기)·aitool.html(내보낸 주소)이 함께 씀.
// sandbox="allow-scripts"(같은 출처 아님) iframe의 srcdoc에 넣을 HTML을 만든다. CSP로 바깥 접속을 막고,
// store.get/set 다리 + 입력칸 값 자동 저장(__in)으로 '적은 내용'이 남게 한다. 저장은 부모가 받아서 함(postMessage aimakeSave).
(function(){
  const CSP = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:">`;
  const JS = `window.__d=__DATA__;function __sv(){parent.postMessage({aimakeSave:window.__d},'*');}
window.store={get:function(k){return window.__d[k]===undefined?null:JSON.parse(JSON.stringify(window.__d[k]));},set:function(k,v){window.__d[k]=v;__sv();return v;}};
window.onerror=function(m,s,l){parent.postMessage({aimakeErr:String(m).slice(0,160)+(l?' ('+l+'번째 줄)':'')},'*');};
window.alert=window.confirm=window.prompt=function(){};
(function(){function F(){return Array.prototype.filter.call(document.querySelectorAll('input,textarea,select'),function(e){return !/^(button|submit|reset|file|hidden)$/.test(e.type);});}
function grab(){var a=F().map(function(e){return (e.type==='checkbox'||e.type==='radio')?e.checked:e.value;});window.__d.__in=a;__sv();}
document.addEventListener('input',grab,true);document.addEventListener('change',grab,true);
document.addEventListener('DOMContentLoaded',function(){setTimeout(function(){var s=window.__d.__in,f=F();if(!s||s.length!==f.length)return;
f.forEach(function(e,i){if(s[i]==null)return;if(e.type==='checkbox'||e.type==='radio')e.checked=s[i];else e.value=s[i];
e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));});},0);});})();`;
  window.AISandbox = {
    wrap(h, data){
      h = String(h||'');
      const G = CSP + '<script>' + JS.replace('__DATA__', JSON.stringify(data||{}).replace(/</g,'\\u003c')) + '<\/script>';
      return /<head[^>]*>/i.test(h) ? h.replace(/<head[^>]*>/i, m => m + G) : G + h;
    }
  };
})();
