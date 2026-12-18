/* 🗑 2026-10-29 휴지통 — 학생 기록을 지우기 전에 rooms/__trash/items 에 통째로 보관한다(2026-12-08 선생님 결정: 기한 없이 보관, 자동으로 지우지 않음).
   (2반 7번 1부 기록을 지운 뒤 되살릴 방법이 없었던 일을 계기로 만듦)
   보관 형식: {ts, why, cls, who:[학생 키…], page, entries:[{p:'rooms/…/students/키', v:값}], restoredAt?}
   - 교사 대시보드: trashSave(studentsRef, keys|null, why, extra)  — keys가 null이면 그 반 학생 전체(반 초기화), extra는 함께 지울 반 칸 이름들
   - trash.js를 못 불러온 화면은 지우지 않는다(각 화면에서 Promise.reject).
   - 학생 관리(mgmt): trashSaveEntries(entries, why, cls, who)
   - 되살리기·목록은 mgmt 학생 관리 창의 '휴지통' 칸에서 한다. 보관에 실패하면 지우지 않는다. */
(function(){
  const ref = () => firebase.database().ref('rooms/__trash/items');
  async function saveEntries(entries, why, cls, who){
    entries = (entries || []).filter(e=> e && e.p && e.v != null);
    if(!entries.length) return 0;
    const pr = await ref().push({ ts: Date.now(), why: String(why||''), cls: String(cls||''), who: (who||[]).slice(0, 60), page: location.pathname.split('/').pop(), entries });
    /* 2026-12-18 선생님 UI 기준: 지운 뒤 몇 초간 [되돌리기] (확인창은 그대로 두고 더함) — 지우기가 끝날 즈음 띄운다 */
    if(window.UIM && pr && pr.key){ const item = { id: pr.key, entries };
      setTimeout(()=> window.UIM.toast('🗑 ' + (who && who.length ? who.length + '명 기록을 ' : '') + '지웠어요 (휴지통에 보관)', '↶ 되돌리기', async ()=>{
        const r = await window.trashRestore(item, false);
        return { msg: r.busy.length ? '되돌렸어요 ' + r.put + '칸 · 그사이 새로 생긴 ' + r.busy.length + '칸은 그대로 뒀어요' : '되돌렸어요 ✓' };
      }, 6000), 800); }
    return entries.length;
  }
  window.trashSaveEntries = saveEntries;
  window.trashSave = async function(studentsRef, keys, why, extra){
    const room = studentsRef.parent.key, cls = String(room).split('__')[0];
    let entries = [], who = [];
    /* 반 초기화 때 함께 지우는 반 공유 칸(share, a1summary 등)도 같이 보관 (2026-11-01) */
    for(const name of (extra || [])){ const v = (await studentsRef.parent.child(name).once('value')).val(); if(v != null) entries.push({ p: 'rooms/'+room+'/'+name, v }); }
    if(keys == null){
      const v = (await studentsRef.once('value')).val() || {};
      Object.keys(v).forEach(k=>{ entries.push({ p: 'rooms/'+room+'/students/'+k, v: v[k] }); who.push(k); });
    } else {
      for(const k of keys){ const v = (await studentsRef.child(k).once('value')).val(); if(v != null){ entries.push({ p: 'rooms/'+room+'/students/'+k, v }); who.push(k); } }
    }
    return saveEntries(entries, why, cls, who);
  };
  /* 목록(전부) — 2026-12-08부터 오래된 것도 지우지 않는다(외심내심 기록 유실 뒤 선생님 결정) */
  window.trashList = async function(){
    const v = (await ref().once('value')).val() || {};
    return Object.keys(v).map(id=> Object.assign({ id }, v[id])).sort((a,b)=> b.ts - a.ts);
  };
  /* 되살리기 — 지금 비어 있는 자리만 채운다(그 사이 새로 쓴 기록은 덮어쓰지 않음). overwrite면 덮어쓴다 */
  window.trashRestore = async function(item, overwrite){
    const db = firebase.database(); let put = 0; const busy = [];
    for(const e of (item.entries || [])){
      const cur = (await db.ref(e.p).once('value')).val();
      if(cur != null && !overwrite){ busy.push(e.p.split('/').pop()); continue; }
      await db.ref(e.p).set(e.v); put++;
    }
    if(!busy.length) await ref().child(item.id).update({ restoredAt: Date.now() });
    return { put, busy };
  };
})();
