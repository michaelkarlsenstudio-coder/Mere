// POST /api/checkout
// Body: { items: [{ id: string, qty: number }] }
// Returns: { url } -> redirect the browser to Stripe Checkout.
const Stripe = require('stripe');
const { CATALOG } = require('./_catalog');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    res.status(500).json({ error: 'Stripe is not configured (missing STRIPE_SECRET_KEY).' });
    return;
  }
  const stripe = Stripe(key);

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const items = Array.isArray(body.items) ? body.items : [];
    if (!items.length) {
      res.status(400).json({ error: 'Your cart is empty.' });
      return;
    }

    const line_items = [];
    const unitPrices = []; // every individual unit, for BOGO math

    for (const it of items) {
      const p = CATALOG[it && it.id];
      if (!p) continue;
      const qty = Math.max(1, Math.min(20, parseInt(it.qty, 10) || 1));
      line_items.push({
        quantity: qty,
        price_data: {
          currency: 'eur',
          unit_amount: p.amount,
          product_data: { name: p.name, images: p.image ? [p.image] : [] }
        }
      });
      for (let i = 0; i < qty; i++) unitPrices.push(p.amount);
    }

    if (!line_items.length) {
      res.status(400).json({ error: 'No valid items in cart.' });
      return;
    }

    // Buy 1 Get 1 Free: the cheapest floor(n/2) units are free.
    unitPrices.sort((a, b) => a - b);
    const freeCount = Math.floor(unitPrices.length / 2);
    let discount = 0;
    for (let i = 0; i < freeCount; i++) discount += unitPrices[i];

    const discounts = [];
    if (discount > 0) {
      const coupon = await stripe.coupons.create({
        amount_off: discount,
        currency: 'eur',
        duration: 'once',
        name: 'Buy 1 Get 1 Free'
      });
      discounts.push({ coupon: coupon.id });
    }

    const proto = req.headers['x-forwarded-proto'] || 'https';
    const origin = `${proto}://${req.headers.host}`;

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items,
      discounts,
      allow_promotion_codes: false,
      phone_number_collection: { enabled: true },
      shipping_address_collection: {
        allowed_countries: ['NL','BE','DE','FR','GB','US','NO','SE','DK','ES','IT','IE','AT','CH','AU','CA','FI','PT','PL']
      },
      success_url: `${origin}/success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/`
    });

    res.status(200).json({ url: session.url, id: session.id });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Checkout error' });
  }
};
