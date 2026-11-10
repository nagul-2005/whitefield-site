# Form Endpoint & Lead Generation Setup

Whitefield Trading Co. L.L.C. lead quotation form is designed to operate completely serverlessly without requiring a dynamic Node/PHP server.

---

## 1. How Submission Works

The quotation form (`contact.html`) handles lead submissions in two robust tiers:

1. **Direct POST via Fetch**:
   - The form asynchronously submits JSON payload to `FORM_ENDPOINT` (configured in [`assets/js/config.js`](../assets/js/config.js)).
   - Compatible with services like [Formspree](https://formspree.io), [Formkeep](https://formkeep.com), [Getform](https://getform.io), or a custom Google Cloud Function / AWS Lambda webhook.
   - On successful transmission (`response.ok`), the user sees a green confirmation notice with accessible status feedback.

2. **Graceful Zero-Loss Fallback**:
   - If `FORM_ENDPOINT` remains the placeholder (`https://formspree.io/f/placeholder`), or if a network failure / CORS timeout occurs during the fetch request, the form **never drops the inquiry**.
   - Instead, it immediately surfaces pre-filled, one-click fallback channels:
     - **Send via WhatsApp**: Opens WhatsApp with full pre-filled message detailing the inquirer's name, phone, email, product/SKU, quantity, and notes.
     - **Send via Email**: Opens a pre-filled `mailto:` message addressed directly to `shemeer@whitefieldtrading.com` with formatted subject and body.

---

## 2. Setting Up a Live Formspree Endpoint

To receive form submissions directly into your corporate inbox (`shemeer@whitefieldtrading.com`):

1. **Create an account / new form on Formspree**:
   - Go to [https://formspree.io](https://formspree.io)
   - Click **New Form** and set the target notification email to `shemeer@whitefieldtrading.com`.
   - Formspree will issue an endpoint URL of the form:
     ```text
     https://formspree.io/f/xknpqwzy
     ```

2. **Update the endpoint in `assets/js/config.js`**:
   Open [`assets/js/config.js`](../assets/js/config.js) and update the `FORM_ENDPOINT` variable:

   ```javascript
   // Replace placeholder with your live Formspree endpoint URL:
   export const FORM_ENDPOINT = 'https://formspree.io/f/xknpqwzy';
   ```

3. **Verify Spam Protection**:
   - The form includes a hidden honeypot field (`name="_gotcha"`).
   - Formspree automatically honors the `_gotcha` field and discards bot submissions without charging your quota.

---

## 3. Product Linking Integration

When clients click **"Request a quote"** on any individual product page (`product.html?sku=W10002`):
- They are redirected to `contact.html?sku=W10002`.
- [`assets/js/contact.js`](../assets/js/contact.js) automatically inspects `data/products.json`, pre-fills the Product field with the brand, product name, and SKU, sets default Quantity to `1`, and adds an inquiry prompt to the message box.
