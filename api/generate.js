export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "POST 요청만 허용됩니다." });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "서버 환경변수 GEMINI_API_KEY가 설정되지 않았습니다.",
      });
    }

    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const systemPrompt = body?.systemPrompt?.trim();
    const userPrompt = body?.userPrompt?.trim();

    if (!systemPrompt || !userPrompt) {
      return res.status(400).json({
        error: "systemPrompt와 userPrompt가 필요합니다.",
      });
    }

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `${systemPrompt}\n\n${userPrompt}`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            topP: 0.95,
            topK: 40,
            maxOutputTokens: 2048,
          },
        }),
      }
    );

    const data = await geminiResponse.json();

    if (!geminiResponse.ok) {
      const message =
        data?.error?.message || "Gemini API 요청에 실패했습니다.";
      return res.status(geminiResponse.status).json({ error: message });
    }

    const resultText =
      data?.candidates?.[0]?.content?.parts?.map((part) => part.text).join("\n") ||
      "";

    if (!resultText) {
      return res.status(500).json({
        error: "AI 응답에서 텍스트를 추출하지 못했습니다.",
      });
    }

    return res.status(200).json({ result: resultText });
  } catch (error) {
    return res.status(500).json({
      error: error.message || "서버 내부 오류가 발생했습니다.",
    });
  }
}