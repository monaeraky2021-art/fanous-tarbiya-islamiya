export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const { question, systemPrompt } = req.body || {};

  if (!question || typeof question !== 'string') {
    res.status(400).json({ error: 'Missing question' });
    return;
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: 'API key not configured on server' });
    return;
  }

  try {
    const anthropicResponse = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 500,
        system: systemPrompt || 'أنت مساعد تعليمي مفيد.',
        messages: [{ role: 'user', content: question }],
      }),
    });

    const data = await anthropicResponse.json();

    if (!anthropicResponse.ok) {
      res.status(anthropicResponse.status).json({ error: data.error?.message || 'Anthropic API error' });
      return;
    }

    const textBlock = (data.content || []).find((b) => b.type === 'text');
    const answer = textBlock ? textBlock.text : 'معلش، حصل خطأ في الرد.';

    res.status(200).json({ answer });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Server error' });
  }
}
