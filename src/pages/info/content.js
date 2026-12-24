// Long-form copy for the information pages. Numbers that admins can change (return window,
// free-shipping limit…) are passed in from settings so the text never goes stale.
import { inr } from "@/utils/format";

export const policies = {
  privacy: {
    title: "Privacy Policy",
    intro: "Your trust is our most precious possession. This policy explains what we collect, why, and how we protect it.",
    sections: () => [
      ["Information we collect", "When you create an account or place an order we collect your name, email, mobile number, delivery and billing addresses, and order history. Payment card, UPI and bank details are entered directly with Razorpay and never reach or get stored on our servers."],
      ["How we use it", "To process and deliver orders, send order and delivery updates, provide customer support, prevent fraud, and — only if you opt in — send offers and new-collection previews. You can unsubscribe at any time from any email."],
      ["Cookies", "We use essential cookies to keep you signed in and remember your bag, and anonymous analytics to improve the website. We do not use cookies to sell your data."],
      ["Sharing", "We share only what is necessary with trusted partners: our payment gateway (Razorpay), insured logistics partners for delivery, and email/SMS providers for notifications. We never sell your personal information."],
      ["Security", "All data is transmitted over HTTPS. Passwords are stored as one-way hashes and access to customer data is restricted by role."],
      ["Your rights", "You can view and update your details from My Account, and request a copy or deletion of your data by writing to us. Some order records must be kept for tax and legal purposes."]
    ]
  },
  terms: {
    title: "Terms & Conditions",
    intro: "By using this website and placing an order you agree to the terms below.",
    sections: () => [
      ["Products & pricing", "We make every effort to display products accurately. Jewellery is handcrafted, so minor variations in weight, colour and finish are natural. Prices are in Indian Rupees; GST is shown separately at checkout. We reserve the right to correct pricing errors before dispatch — you'll be offered a full refund if you choose not to proceed."],
      ["Orders", "An order is confirmed when payment is received (or, for Cash on Delivery, when our team confirms it). We may cancel an order in case of suspected fraud, stock unavailability or pricing errors, with a full refund."],
      ["Payments", "Online payments are processed securely by Razorpay. Cash on Delivery is available on eligible orders and PIN codes."],
      ["Certification", "Gold jewellery is BIS hallmarked and diamonds are certified by IGI or an equivalent laboratory. Certificates are shipped with the order."],
      ["Intellectual property", "All designs, photographs and content on this website belong to GAHNA and may not be reproduced without written permission."],
      ["Governing law", "These terms are governed by the laws of India, and courts in Jaipur, Rajasthan have exclusive jurisdiction."]
    ]
  },
  shipping: {
    title: "Shipping Policy",
    intro: "Every GAHNA order is shipped fully insured, in tamper-proof packaging.",
    sections: s => [
      ["Shipping charges", s.freeShippingAbove ? `Shipping is free on orders above ${inr(s.freeShippingAbove)}. Orders below that carry a flat insured-shipping charge of ${inr(s.shippingCharge)}.` : "Shipping is free on all orders."],
      ["Dispatch time", "In-stock pieces are dispatched within 1–2 working days. Made-to-order and personalised pieces ship within the time shown on the product page."],
      ["Delivery time", "Delivery usually takes 2–6 working days depending on your PIN code. You can check the estimate for your PIN code on any product page."],
      ["Tracking", "Once dispatched you'll receive the tracking number by email and SMS. You can also track your order from My Account or the Track Order page."],
      ["Receiving your order", "For your security, high-value parcels require OTP or ID verification at delivery. Please do not accept a parcel if the seal is broken — refuse it and contact us immediately."]
    ]
  },
  returns: {
    title: "Return & Refund Policy",
    intro: "We want you to love every piece. If something isn't right, we'll make it right.",
    sections: s => [
      ["Return window", `You can request a return within ${s.returnWindowDays || 15} days of delivery from My Account → My Orders. Items must be unworn, in original condition, with all tags, certificates and packaging.`],
      ["Non-returnable items", "Personalised or engraved pieces, made-to-order jewellery, nose pins and earrings (for hygiene reasons, unless defective) cannot be returned."],
      ["Pickup & inspection", "We arrange a free insured pickup. Once the piece reaches us it is inspected within 2 working days."],
      ["Refunds", "Approved refunds are made to the original payment method within 5–7 working days. Cash on Delivery orders are refunded to your bank account."],
      ["Cancellations", "Orders can be cancelled from My Account until they are packed. Paid orders are refunded in full."],
      ["Lifetime exchange", "Gold and diamond jewellery can be exchanged at any GAHNA boutique for the prevailing value, less making charges."]
    ]
  }
};

export const faqs = [
  ["Orders & Payment", [
    ["Which payment methods do you accept?", "UPI, all major debit and credit cards, net banking and popular wallets through Razorpay, plus Cash on Delivery on eligible orders."],
    ["Is it safe to pay online?", "Yes. Payments are processed by Razorpay over encrypted connections. We never see or store your card details."],
    ["Can I modify my order after placing it?", "If your order hasn't been packed yet, contact us and we'll help. You can also cancel it from My Account and place a new one."]
  ]],
  ["Shipping & Delivery", [
    ["How long will delivery take?", "Most orders arrive in 2–6 working days. Enter your PIN code on a product page to see the estimate."],
    ["Is my order insured?", "Every order is fully insured until it reaches you."],
    ["How do I track my order?", "Use the Track Order page with your order number, or open My Account → My Orders."]
  ]],
  ["Returns & Exchange", [
    ["What is your return policy?", "Unworn pieces can be returned within the return window shown in our Return Policy. Pickup is free."],
    ["When will I get my refund?", "Within 5–7 working days of the return being approved, to your original payment method."],
    ["Do you offer lifetime exchange?", "Yes — gold and diamond jewellery can be exchanged at any GAHNA boutique."]
  ]],
  ["Product & Certification", [
    ["Is your gold hallmarked?", "All our gold jewellery is BIS hallmarked with a unique HUID."],
    ["Are diamonds certified?", "Diamonds are certified by IGI or an equivalent laboratory; the certificate ships with your order."],
    ["How do I find my ring size?", "See the size guide in our Jewellery Care Guide, or visit a boutique for a free sizing."]
  ]]
];

export const careGuide = [
  ["Everyday care", ["Put jewellery on last, after perfume, lotion and hairspray.", "Take it off before swimming, bathing, workouts or housework.", "Wipe with a soft lint-free cloth after wearing to remove oils."]],
  ["Gold", ["Clean with lukewarm water, a drop of mild soap and a soft brush; rinse and pat dry.", "Store pieces separately so harder stones don't scratch the gold.", "Avoid chlorine — it can weaken gold alloys over time."]],
  ["Diamonds", ["Soak in warm soapy water for 20 minutes and brush gently behind the stone.", "Check prongs every few months; bring it to us for a free inspection.", "Store in a fabric-lined box away from other jewellery."]],
  ["Silver", ["Keep in the anti-tarnish pouch provided — air and humidity cause tarnish.", "Polish with a silver cloth; avoid toothpaste or harsh chemicals.", "Wear it often — natural skin oils help prevent tarnish."]],
  ["Pearls", ["Pearls should be the last thing you put on and the first you take off.", "Wipe with a damp soft cloth; never use ultrasonic cleaners.", "Store flat so the silk thread doesn't stretch; restring every few years."]],
  ["Plated & fashion jewellery", ["Keep away from water, sweat and perfume to preserve the plating.", "Store in an airtight pouch.", "Wipe gently with a dry cloth after use."]]
];

// Indian ring sizes with inner diameter / circumference
export const ringSizes = [
  [8, 15.3, 48.0], [10, 15.9, 50.0], [12, 16.5, 51.9], [14, 17.2, 54.0], [16, 17.8, 55.9], [18, 18.5, 58.1], [20, 19.1, 60.0], [22, 19.7, 61.9]
];
