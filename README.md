# Hotel Payment Tracker

Lightweight hotel staff dashboard for customer registration, payment
management, reports and analytics. This repo includes a static
frontend (HTML/CSS/JS) and a small Express backend (MongoDB + Nodemailer)
that provides REST APIs and optional email sending.

## Quick Start

- Open the frontend: open `index.html` in a browser for a local static
  demo (no build step required).
- To run the backend API (optional):

```powershell
cd backend
npm install
cp .env.example .env   # or create .env with the variables below
npm run dev
```

The API defaults to `http://localhost:5000`.

## Features

- Customer registration with generated customer code and PIN
- Payment CRUD (Create, Read, Update, Delete)
- Search and filter payments
- Dynamic reports and analytics (monthly revenue, counts)
- Optional receipt and welcome emails via SMTP

## Tech Stack

- Frontend: HTML5, CSS3, JavaScript (ES6)
- Backend: Node.js, Express, Mongoose (MongoDB)
- Email: Nodemailer

## Environment (backend/.env)

Create `backend/.env` with the following variables (example):

```
MONGO_URI=mongodb://localhost:27017/hotel_payment_tracker
PORT=5000
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-smtp-user
SMTP_PASS=your-smtp-password
MAIL_FROM="Hotel <noreply@example.com>"
```

If SMTP credentials are omitted the API will still run but skip sending
emails.

## API Summary

- Registrations: `/api/registrations`
  - `GET /` list, `GET /:id` retrieve, `POST /` create (sends welcome
    email), `PUT /:id` update, `DELETE /:id` delete, `POST /:id/resend-welcome`

- Payments: `/api/payments`
  - `GET /` list, `GET /:id` retrieve, `POST /` create (sends receipt if
    status is `Paid`), `PUT /:id` update (sends receipt when status becomes
    `Paid`), `DELETE /:id`, `POST /:id/send-receipt`

Notes: The backend attempts to look up a registration by `name` when
sending receipts to determine the recipient email.

## Project Structure

```text
hotel-payment-tracker/
├── backend/             # Express API (server.js, routes, models)
├── css/
├── image/
├── js/                  # frontend scripts: payments.js, registration.js
├── index.html
├── registration.html
├── payments.html
├── reports.html
├── analytics.html
├── about.html
└── README.md
```

## Development Tips

- Frontend uses `fetch()` to call the API. If you change the backend
  port, update the `API_URL` constant used in the frontend `js/*.js` files.
- To test email functionality locally, configure an SMTP test account
  (Mailtrap, Ethereal) or use Gmail with an App Password.

## Contributing

Contributions are welcome. Open an issue or submit a pull request with a
clear description of the change.

## License

This project is provided for educational use. Add a license file if you
want to publish it under a specific license.

## Email

Outbound mail is off by default. Only use a test SMTP inbox and synthetic guest addresses. Set `TEST_MAIL_TO` to the only permitted test inbox and `ENABLE_EMAIL=true` explicitly to enable the SMTP integration. The server omits temporary PINs and document names.

## Local development boundary

This is a single-user demo. Use synthetic data. The API binds to 127.0.0.1, limits request sizes, rejects unrecognized origins and disables response caching. Start the backend and open http://127.0.0.1:5000/ for the bundled UI. Do not serve the repository root as a static site.

Do not expose this API through a public tunnel. An origin check does not authenticate users. Keep credentials in an untracked environment file.

## Payment totals

Use the search box on the payments page to narrow the table. **Download totals** writes counts and amounts by payment status to a CSV, excluding booking details and guest names. Use sample data only.

## Private operator mode

This project is for one trusted operator. Local development is loopback-only and uses demo data. Never expose development servers to the network.

For a private installation use Node 24 and set NODE_ENV=production, SITE_ORIGIN (exact HTTPS origin without a trailing slash), MONGO_URI (dedicated storage) and OPERATOR_KEY (at least 32 random URL-safe characters) at runtime on the backend. Keep secrets out of client builds, source control, logs and screenshots.

Require authentication at an HTTPS reverse proxy on the same host for every page and API. Replace any incoming X-Operator-Key with the server-side key after authenticating, send Host 127.0.0.1 to Express and preserve Origin. Disable caching and keep the backend on loopback. Forward the whole site to Express. Verify denied and authorized access before loading records. This is a record tracker, not a payment processor.

## Offline styling

The bundled utilities.css contains Tailwind CSS 3.4.19 (MIT license in the file) and original SVG line icons. No third-party script or web font is required. When adding utility classes, rebuild the Tailwind section with the Tailwind CLI using the content glob `./*.html,./js/*.js,./summary.js` and preserve the license and icon rules.
