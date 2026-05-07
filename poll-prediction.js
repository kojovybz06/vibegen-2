export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { id } = req.query;
  const apiKey = process.env.REPLICATE_API_KEY;

  if (!apiKey) return res.status(500).json({ error: 'REPLICATE_API_KEY not set.' });
  if (!id) return res.status(400).json({ error: 'Prediction ID required.' });

  try {
    const pollRes = await fetch(`https://api.replicate.com/v1/predictions/${id}`, {
      headers: { 'Authorization': `Bearer ${apiKey}` }
    });

    if (!pollRes.ok) {
      const err = await pollRes.json();
      return res.status(pollRes.status).json({ error: err.detail || 'Failed to poll prediction' });
    }

    const data = await pollRes.json();
    return res.status(200).json({
      id: data.id,
      status: data.status,
      output: data.output,
      error: data.error
    });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
