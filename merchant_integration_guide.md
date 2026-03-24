# Garena Pay — Merchant Integration Guide

Welcome to the **Garena Pay** Integration Guide. This system allows your website (the merchant) to securely accept payments via bKash or Nagad. Users are redirected to our portal, verify their transaction, and are automatically sent back to your site.

---

## 1. Initiating a Payment

To start a payment, redirect the user to our gateway URL with the required parameters.

**GateWay URL:**  
`https://paygarena.vercel.app/payment` (Production)  
`http://localhost:3000/payment` (Local Testing)

### URL Parameters
| Parameter | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `tk` | Number | Yes | The amount to be paid in BDT (e.g., `500`). |
| `callback` | String | Yes | Your encoded URL where the user returns after payment. |
| `session` | String | Yes | A **unique** random string (UUID) to prevent link reuse. |
| `method` | String | No | Pre-select a method: `bkash` or `nagad`. |

### Implementation Example (JavaScript)
```javascript
const amount = 500;
const callbackUrl = encodeURIComponent("https://your-site.com/callback");
const sessionToken = "ORDER_" + Math.random().toString(36).substring(2);

// Redirect the user to Garena Pay
window.location.href = `https://paygarena.vercel.app/payment?tk=${amount}&callback=${callbackUrl}&session=${sessionToken}`;
```

---

## 2. The Verification Flow

Once the user arrives at our gateway:
1. They select their preferred payment method (if not pre-selected).
2. They are instructed to send the exact amount via **Send Money**.
3. They enter the **Transaction ID** obtained from their SMS or App.
4. **Error Handling**: If the ID is invalid, a custom popup appears on the same page. The user is **not** redirected away during failure, allowing them to try again immediately.

---

## 3. Returning to Merchant (Callback)

After a successful payment or manual cancellation, the user is redirected back to your `callback` URL.

### ✅ Payment Successful
Once verified, a success screen is shown for **5 seconds**, then the user is automatically redirected.
*   **Redirect URL**: `{callback}?status=success&txId=XXXXXXXX&tk=500&method=bkash`
*   **Action**: Your backend should verify the `txId` and fulfill the order.

### 🚫 Payment Cancelled
If the user clicks the close button or exits before completing the process.
*   **Redirect URL**: `{callback}?status=cancelled`
*   **Action**: You may prompt the user to try again or mark the order as abandoned.

---

## 4. Security & Best Practices

1.  **Session Uniqueness**: Always generate a new `session` string for every request. Our system blocks reused session tokens to prevent replay attacks.
2.  **URL Encoding**: Always use `encodeURIComponent()` for your callback URL to ensure parameters are passed correctly.
3.  **Final Verification**: Always check the payment status in your database/dashboard before delivering digital goods.

---
*Support: mdrahirahman9999@gmail.com*
