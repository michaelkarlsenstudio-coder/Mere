// GET /api/track?id=cs_test_...   (the Stripe Checkout Session ID)
// Returns order + payment status (real, from Stripe) and a fulfilment timeline.
const Stripe = require('stripe');

module.exports = async (req, res) => {
  const key = process.env.STRIPE_SECRET_KEY;
  const id = (req.query && req.query.id) || (req.body && req.body.id);

  if (!id) { res.status(400).json({ error: 'Missing order ID.' }); return; }
  if (!key) { res.status(500).json({ error: 'Stripe is not configured.' }); return; }

  const stripe = Stripe(key);
  try {
    const session = await stripe.checkout.sessions.retrieve(String(id), { expand: ['line_items'] });
    const created = session.created * 1000;
    const now = Date.now();

    const items = ((session.line_items && session.line_items.data) || []).map(li => ({
      name: li.description,
      qty: li.quantity,
      amount: li.amount_total
    }));

    // Fulfilment timeline simulated from the order time.
    // (Payment status below is real. Wire a carrier/fulfilment API for live tracking.)
    const H = 36e5;
    const stages = [
      { label: 'Order placed',      at: created },
      { label: 'Processing',        at: created + 2 * H },
      { label: 'Shipped',           at: created + 24 * H },
      { label: 'Out for delivery',  at: created + 72 * H },
      { label: 'Delivered',         at: created + 96 * H }
    ];

    const paid = session.payment_status === 'paid';
    let currentIndex = -1;
    if (paid) {
      for (let i = 0; i < stages.length; i++) if (now >= stages[i].at) currentIndex = i;
      if (currentIndex < 0) currentIndex = 0; // paid but very fresh -> at least "placed"
    }

    res.status(200).json({
      orderNumber: String(id).slice(-8).toUpperCase(),
      trackingNumber: 'MERE' + String(id).slice(-10).toUpperCase().replace(/[^A-Z0-9]/g, ''),
      paymentStatus: session.payment_status,
      email: (session.customer_details && session.customer_details.email) || null,
      amountTotal: session.amount_total,
      currency: (session.currency || 'eur').toUpperCase(),
      created,
      items,
      currentIndex,
      stages: stages.map((s, i) => ({ label: s.label, at: s.at, done: currentIndex >= i, current: currentIndex === i }))
    });
  } catch (e) {
    res.status(404).json({ error: 'Order not found. Check the ID and try again.' });
  }
};
