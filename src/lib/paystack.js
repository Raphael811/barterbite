// Paystack Inline integration. Set REACT_APP_PAYSTACK_PUBLIC_KEY in .env.local to enable card payments.
const SCRIPT_SRC = 'https://js.paystack.co/v1/inline.js';

export const paystackPublicKey = process.env.REACT_APP_PAYSTACK_PUBLIC_KEY || '';
export const isPaystackConfigured = Boolean(paystackPublicKey);
// Without a key there is no real card charge. In local development we still let
// the checkout run with a clearly labelled test payment so the flow is usable;
// a production build without a key refuses to take orders.
export const isTestPaymentMode = !isPaystackConfigured && process.env.NODE_ENV !== 'production';

let loader = null;

export const loadPaystack = () => {
  if (window.PaystackPop) return Promise.resolve(window.PaystackPop);
  if (loader) return loader;

  loader = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => {
      if (window.PaystackPop) resolve(window.PaystackPop);
      else reject(new Error('Paystack loaded but did not initialise.'));
    };
    script.onerror = () => reject(new Error('Could not load Paystack. Check your connection.'));
    document.body.appendChild(script);
  });

  return loader;
};

export const makeReference = () =>
  `bb_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

// Resolves with the payment reference, rejects with { cancelled: true } if the buyer closes the popup.
export const payWithPaystack = async ({ email, amountKobo, reference, metadata }) => {
  if (!isPaystackConfigured) {
    throw new Error('Card payments are not configured yet.');
  }

  const PaystackPop = await loadPaystack();

  return new Promise((resolve, reject) => {
    const handler = PaystackPop.setup({
      key: paystackPublicKey,
      email,
      amount: Math.max(100, Math.round(amountKobo)),
      ref: reference,
      metadata,
      callback: (response) => resolve(response.reference),
      onClose: () => reject(Object.assign(new Error('Payment cancelled.'), { cancelled: true })),
    });

    handler.openIframe();
  });
};
