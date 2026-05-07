export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { prompt, duration, aspect_ratio } = req.body;
  const apiKey = process.env.REPLICATE_API_KEY;

  if (!apiKey) return res.status(500).json({ error: 'REPLICATE_API_KEY not set in environment variables.' });
  if (!prompt) return res.status(400).json({ error: 'Prompt is required.' });

  try {
    // Create prediction using minimax video model
    const createRes = await fetch('https://api.replicate.com/v1/models/minimax/video-01/predictions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        input: {
          prompt,
          duration: Math.min(parseInt(duration) || 6, 10),
          aspect_ratio: aspect_ratio || 'landscape'
        }
      })
    });

    if (!createRes.ok) {
      const err = await createRes.json();
      return res.status(createRes.status).json({ error: err.detail || 'Failed to create prediction' });
    }

    const prediction = await createRes.json();
    return res.status(200).json({ id: prediction.id, status: prediction.status });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
