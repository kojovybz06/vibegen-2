export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { prompt, count } = req.body;
  const apiKey = process.env.REPLICATE_API_KEY;

  if (!apiKey) return res.status(500).json({ error: 'REPLICATE_API_KEY not set.' });
  if (!prompt) return res.status(400).json({ error: 'Prompt is required.' });

  try {
    const num = Math.min(parseInt(count) || 1, 4);
    const predictions = [];

    for (let i = 0; i < num; i++) {
      const createRes = await fetch('https://api.replicate.com/v1/models/stability-ai/sdxl/predictions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          input: { prompt, num_outputs: 1, num_inference_steps: 30 }
        })
      });

      if (!createRes.ok) {
        const err = await createRes.json();
        return res.status(createRes.status).json({ error: err.detail || 'Failed to create prediction' });
      }

      const pred = await createRes.json();
      predictions.push(pred.id);
    }

    return res.status(200).json({ ids: predictions });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
