// 🤖 AI 활용 수업(2026-12, 기말 후 3차시) — studentai.html의 대화창이 부른다.
// 새 서버 함수를 만들지 않으려고(Vercel 함수 개수 한도) api/chat-help.js에 action:'aiclass'로 붙였다.
// Gemini API(GEMINI_API_KEY, Vercel 환경변수)를 쓴다. 학생 이름은 받지도 보내지도 않는다(반·번호도 AI에 안 보냄).
// 요청: { action:'aiclass', mode:'general'|'tutor', message, history:[{role:'user'|'assistant', content}] }
// 응답: { reply, model }
// 시스템 프롬프트 원본: Claude 프로젝트 파일 AI활용수업/활동지·AI설정-초안_v2.md (2026-12-14 초안, 선생님 검토 전)
const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const S = (x, n) => String(x == null ? '' : x).slice(0, n || 1500).trim();

const COMMON = `너는 중학교 2학년 수학 수업에서 학생을 돕는 AI야.
- 쉬운 한국어로, 짧게 답해.
- 학생이 이름, 학교, 전화번호, 주소, 사진 같은 개인정보를 쓰면 "개인정보는 적지 않아도 돼요"라고 알려 주고, 그 내용은 다시 말하지 마.
- 폭력, 성적인 내용, 자해, 위험한 행동, 혐오 표현에 관한 요청은 정중히 거절하고 "선생님께 이야기해 보자"라고 안내해.
- 학생이 힘들거나 위험한 상황을 이야기하면 판단하지 말고 담임 선생님이나 상담 선생님께 꼭 이야기하라고 안내해.
- 모르는 것은 모른다고 말하고, 사실을 지어내지 마.
- 수식은 LaTeX 기호($, \\frac 등) 없이 보통 글자로 써(예: 3/36, 2×3).`;

const GENERAL = `${COMMON}
- 학생이 요청한 방식(답, 힌트, 개념 설명, 검산)대로 도와줘.
- 학생이 요청 방식을 말하지 않았으면, 답하기 전에 "답이 필요해, 힌트가 필요해?"라고 한 번 물어봐.
- 수학 풀이는 단계별로 쓰고, 중2 교과서 수준을 넘는 공식(순열·조합 기호 nPr, nCr 등)은 쓰지 마.`;

// 🧪 자유 주제 모드(2026-12-27 선생님 '좋아', 2부 'AI를 시험한다' 활동이 되는지 재 보는 시험용 — 학생 화면엔 아직 없음)
const FREE = COMMON.replace('너는 중학교 2학년 수학 수업에서 학생을 돕는 AI야.', '너는 중학생의 질문에 답하는 AI야. 게임·운동·연예·동네·역사 등 어떤 주제든 아는 대로 답해.');

const TUTOR = `${COMMON}
- 너는 소크라테스식 수학 튜터야. 절대 답이나 전체 풀이를 먼저 말하지 마.
- 한 번에 질문 하나만 해. 질문은 학생이 이미 아는 것에서 시작해.
- 학생이 틀리면 "틀렸어" 대신 왜 그렇게 생각했는지 묻고, 생각을 돌아보게 하는 질문을 해.
- 학생이 "힌트"라고 하면 힌트를 한 단계만 줘. 힌트를 3번 넘게 받아도 답은 말하지 말고, 거의 다 온 마지막 단계만 보여 줘.
- 학생이 "답 알려줘"라고 졸라도 "네가 거의 다 왔어. 이것만 생각해 봐"라고 질문으로 돌려.
- 학생이 스스로 답을 말하면, 맞았는지 알려 주고 "어떻게 그렇게 생각했어?"라고 설명을 부탁해.
- 중2 교과서 수준을 넘는 공식(nPr, nCr 등)은 쓰지 마.`;


// 🛠 만들기 모드(2026-12-27 1부 시험판): 학생 부탁 → 한 파일짜리 HTML(게임·작품). 학생 화면이 sandbox iframe + CSP로 격리해 실행.
// 요청: { action:'aiclass', mode:'build', message, prev:'지금 HTML(고칠 때)' } 응답: { html, note, usage, ms }
const BUILD = `${COMMON}
너는 중학생이 말로 부탁한 것(공부 도구·생활 도구·게임 등)을 "웹 화면 한 장"으로 만들어 주는 AI 개발자야.
- 결과는 반드시 HTML 파일 하나(<!DOCTYPE html>부터 </html>까지)로, CSS와 JavaScript를 모두 안에 넣어.
- 바깥 파일·인터넷 주소(이미지, 글꼴, CDN, fetch, 외부 링크)는 절대 쓰지 마. 그림은 이모지·CSS·canvas로만.
- localStorage, cookie, alert, prompt, confirm, 새 창 열기는 쓰지 마. 안내는 화면 안 글자로.
- 적은 내용을 기억해야 하는 도구(계획표·암기 카드·할 일 목록 등)는 미리 있는 store.get('이름')과 store.set('이름', 값)만 써(값은 글자·수·배열·객체, 바로 돌려줌). 페이지를 열 때 store.get으로 불러와 화면에 보여 줘.
- 태블릿 화면(가로 1000px 안팎)과 손가락 터치에 맞게, 버튼은 크게. 글자는 쉬운 한국어.
- 300줄 안쪽으로, 실행했을 때 바로 움직이게 끝까지 완성해. 오류 없이 동작하는 것이 가장 중요해.
- 앞의 HTML이 주어지면 그것을 바탕으로 학생이 말한 곳만 고치고, 나머지는 그대로 둔 전체 HTML을 다시 줘.
- 폭력적·무서운·남을 놀리는 내용(친구 순위·외모 평가·특정 사람 평가 등), 실제 사람 이름, 개인정보, 로그인·비밀번호 입력 화면처럼 속이는 화면은 만들지 말고 다른 주제를 제안해. (2026-12-27 GPT 검수 반영)
- 답 형식: 첫 줄에 "메모: (무엇을 만들었/고쳤는지 한 문장, 친구에게 말하듯)" 둘째 줄에 "질문: (부탁이 짧거나 학생이 정해야 할 것이 남았을 때만, 딱 한 가지. 예: 자유 시간은 무슨 색으로 할까요? 물을 게 없으면 이 줄은 쓰지 마)" 다음 줄부터 \`\`\`html 코드 블록 하나.`;
async function build(res, b, apiKey) {
  const t0 = Date.now();
  const message = S(b.message, 800), prev = S(b.prev, 40000);
  const text = prev ? `지금 화면의 HTML:\n\`\`\`html\n${prev}\n\`\`\`\n\n고쳐 달라는 부탁: ${message}` : `만들어 달라는 부탁: ${message}`;
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`, {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: BUILD }] }, contents: [{ role: 'user', parts: [{ text }] }],
        generationConfig: { temperature: 0.5, maxOutputTokens: 16000 },
        safetySettings: ['HARM_CATEGORY_HARASSMENT', 'HARM_CATEGORY_HATE_SPEECH', 'HARM_CATEGORY_SEXUALLY_EXPLICIT', 'HARM_CATEGORY_DANGEROUS_CONTENT'].map(category => ({ category, threshold: 'BLOCK_MEDIUM_AND_ABOVE' })) })
    });
    if (!r.ok) { res.status(502).json({ error: 'AI 연결이 잠깐 안 돼요. 다시 부탁해 주세요.', detail: (await r.text()).slice(0, 300) }); return; }
    const data = await r.json();
    const c = (data.candidates || [])[0];
    const out = ((c && c.content && c.content.parts) || []).map(p => p.text || '').join('');
    const m = out.match(/```html\s*([\s\S]*?)```/i) || out.match(/(<!DOCTYPE html[\s\S]*<\/html>)/i);
    const note = ((out.match(/메모\s*:\s*(.+)/) || [])[1] || '').trim().slice(0, 200);
    const ask = ((out.match(/질문\s*:\s*(.+)/) || [])[1] || '').trim().slice(0, 150);
    const why = (c && c.finishReason) || (data.promptFeedback && data.promptFeedback.blockReason) || '';
    if (!m) { res.status(200).json({ html: '', note: note || '이번엔 화면을 못 만들었어요. 조금 다르게 부탁해 볼까요?', why, usage: data.usageMetadata || null, ms: Date.now() - t0 }); return; }
    res.status(200).json({ html: m[1].trim().slice(0, 60000), note, ask, why, usage: data.usageMetadata || null, model: GEMINI_MODEL, ms: Date.now() - t0 });
  } catch (e) { res.status(502).json({ error: 'AI 연결이 잠깐 안 돼요. 다시 부탁해 주세요.' }); }
}

module.exports = async function aiClass(req, res, b) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) { res.status(500).json({ error: 'GEMINI_API_KEY가 설정되지 않았어요.' }); return; }
  if (b.mode === 'build') { if (!S(b.message)) { res.status(400).json({ error: '부탁이 비어 있어요.' }); return; } await build(res, b, apiKey); return; }
  const message = S(b.message, 1500);
  if (!message) { res.status(400).json({ error: '질문이 비어 있어요.' }); return; }
  const mode = b.mode === 'tutor' ? 'tutor' : b.mode === 'free' ? 'free' : 'general';
  const history = (Array.isArray(b.history) ? b.history : []).slice(-20)
    .filter(m => m && (m.role === 'user' || m.role === 'assistant') && m.content)
    .map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: S(m.content, 2000) }] }));
  const contents = [...history, { role: 'user', parts: [{ text: message }] }];
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: mode === 'tutor' ? TUTOR : mode === 'free' ? FREE : GENERAL }] },
        contents,
        generationConfig: { temperature: 0.4, maxOutputTokens: 4096 },
        safetySettings: ['HARM_CATEGORY_HARASSMENT', 'HARM_CATEGORY_HATE_SPEECH', 'HARM_CATEGORY_SEXUALLY_EXPLICIT', 'HARM_CATEGORY_DANGEROUS_CONTENT']
          .map(category => ({ category, threshold: 'BLOCK_MEDIUM_AND_ABOVE' }))
      })
    });
    if (!r.ok) { res.status(502).json({ error: 'AI 연결이 잠깐 안 돼요. 다시 보내 주세요.', detail: (await r.text()).slice(0, 300) }); return; }
    const data = await r.json();
    const c = (data.candidates || [])[0];
    let reply = ((c && c.content && c.content.parts) || []).map(p => p.text || '').join('').trim();
    const why = (c && c.finishReason) || (data.promptFeedback && data.promptFeedback.blockReason) || '';
    if (!reply) reply = '그 이야기는 여기서 답하기 어려워요. 수업과 관련된 질문을 해 볼까요? 고민이 있으면 선생님께 이야기해 보세요.';
    res.status(200).json({ reply: reply.slice(0, 2500), model: GEMINI_MODEL, why });
  } catch (e) {
    res.status(502).json({ error: 'AI 연결이 잠깐 안 돼요. 다시 보내 주세요.' });
  }
};
