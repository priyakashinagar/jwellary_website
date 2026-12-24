const SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";
let loading;

export function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(true);
  loading ??= new Promise(resolve => {
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.onload = () => resolve(true);
    s.onerror = () => { loading = null; resolve(false); };
    document.body.appendChild(s);
  });
  return loading;
}

// Opens Razorpay Checkout. Resolves with the payment response, rejects on failure or dismissal.
export function openRazorpay({ key, amount, currency = "INR", razorpayOrderId, orderNumber, customer, settings }) {
  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay({
      key,
      amount,
      currency,
      order_id: razorpayOrderId,
      name: settings?.siteName || "GAHNA",
      description: `Order ${orderNumber}`,
      image: settings?.logo || `${window.location.origin}/favicon.svg`,
      prefill: { name: customer?.name, email: customer?.email, contact: customer?.phone },
      notes: { orderNumber },
      theme: { color: "#5a0915" },
      handler: resolve,
      modal: { ondismiss: () => reject(Object.assign(new Error("Payment was cancelled"), { reason: "dismissed" })) }
    });
    rzp.on("payment.failed", res => reject(Object.assign(new Error(res.error?.description || "Payment failed"), { reason: "failed", error: res.error })));
    rzp.open();
  });
}
