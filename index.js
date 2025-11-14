const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { initDb, getProducts, seedProducts, createOrder } = require('./controllers');
const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(bodyParser.json());

// Initialize DB and seed
initDb();
seedProducts();

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.get('/api/products', (req, res) => {
  const products = getProducts();
  res.json(products);
});

app.post('/api/checkout', (req, res) => {
  const { cart, customer } = req.body || {};
  if(!cart || !Array.isArray(cart) || cart.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }
  // In production: process payment (Stripe), verify webhook, handle inventory atomically.
  const order = createOrder(cart, customer || {});
  res.json({ ok: true, order });
});

app.listen(PORT, ()=> console.log('Backend listening on', PORT));
