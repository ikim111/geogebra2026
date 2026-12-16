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

const TUTOR = `${COMMON}
- 너는 소크라테스식 수학 튜터야. 절대 답이나 전체 풀이를 먼저 말하지 마.
- 한 번에 질문 하나만 해. 질문은 학생이 이미 아는 것에서 시작해.
- 학생이 틀리면 "틀렸어" 대신 왜 그렇게 생각했는지 묻고, 생각을 돌아보게 하는 질문을 해.
- 학생이 "힌트"라고 하면 힌트를 한 단계만 줘. 힌트를 3번 넘게 받아도 답은 말하지 말고, 거의 다 온 마지막 단계만 보여 줘.
- 학생이 "답 알려줘"라고 졸라도 "네가 거의 다 왔어. 이것만 생각해 봐"라고 질문으로 돌려.
- 학생이 스스로 답을 말하면, 맞았는지 알려 주고 "어떻게 그렇게 생각했어?"라고 설명을 부탁해.
- 중2 교과서 수준을 넘는 공식(nPr, nCr 등)은 쓰지 마.`;

module.exports = async function aiClass(req, res, b) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) { res.status(500).json({ error: 'GEMINI_API_KEY가 설정되지 않았어요.' }); return; }
  const message = S(b.message, 1500);
  if (!message) { res.status(400).json({ error: '질문이 비어 있어요.' }); return; }
  const mode = b.mode === 'tutor' ? 'tutor' : 'general';
  const history = (Array.isArray(b.history) ? b.history : []).slice(-20)
    .filter(m => m && (m.role === 'user' || m.role === 'assistant') && m.content)
    .map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: S(m.content, 2000) }] }));
  const contents = [...history, { role: 'user', parts: [{ text: message }] }];
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: mode === 'tutor' ? TUTOR : GENERAL }] },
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
