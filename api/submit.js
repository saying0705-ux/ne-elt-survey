// 설문 제출을 받아 구글 Apps Script(비공개 시트 저장)로 전달합니다.
// 구글 주소(GAS_URL)와 비밀키(GAS_TOKEN)는 Vercel 환경변수에만 있고 화면에는 드러나지 않습니다.
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method' });
  const url = process.env.GAS_URL, token = process.env.GAS_TOKEN;
  if (!url || !token) return res.status(500).json({ ok: false, error: 'config' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return res.status(400).json({ ok: false, error: 'bad' });

  const payload = JSON.stringify(Object.assign({}, body, { token }));
  if (payload.length > 60000) return res.status(413).json({ ok: false, error: 'too large' });

  try {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, redirect: 'follow' });
    const text = await r.text();
    let out;
    try { out = JSON.parse(text); } catch (e) { out = { ok: false, error: 'upstream' }; }
    return res.status(out.ok ? 200 : 400).json(out);
  } catch (e) {
    return res.status(502).json({ ok: false, error: 'upstream' });
  }
};
