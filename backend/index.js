const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

// Mock tracking endpoint
app.get('/api/track', (req, res) => {
  const code = req.query.code || '';
  // Mock response
  const statuses = [
    { time: '2026-06-20 08:00', location: 'Jakarta', status: 'Picked up' },
    { time: '2026-06-22 14:30', location: 'Surabaya', status: 'In transit' },
    { time: '2026-06-25 09:10', location: 'Batam', status: 'Out for delivery' }
  ];
  res.json({ trackingCode: code, history: statuses });
});

// Shipping cost calculator (simple formula)
app.post('/api/calculate', (req, res) => {
  const { weightKg = 0, length = 0, width = 0, height = 0, origin = '', destination = '' } = req.body;
  const volumetric = (length * width * height) / 5000; // dm -> kg conversion common in shipping
  const chargeableWeight = Math.max(weightKg, volumetric);
  const baseRate = 20000; // base rate in IDR
  const distanceFactor = 1 + (origin === destination ? 0 : 0.2);
  const cost = Math.round(baseRate * chargeableWeight * distanceFactor);
  res.json({ origin, destination, weightKg, volumetric: Number(volumetric.toFixed(2)), chargeableWeight: Number(chargeableWeight.toFixed(2)), cost });
});

// Price search (mock)
app.get('/api/search', (req, res) => {
  const q = (req.query.q || '').toLowerCase();
  const items = [
    { id: 1, route: 'Jakarta - Batam', price: 150000 },
    { id: 2, route: 'Jakarta - Natuna', price: 250000 },
    { id: 3, route: 'Medan - Lingga', price: 180000 }
  ];
  const results = items.filter(i => i.route.toLowerCase().includes(q));
  res.json({ q, results });
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`YME mock API running on port ${port}`));
