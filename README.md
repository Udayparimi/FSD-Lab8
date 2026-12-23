# HotelPay · Lab 8 · Receipt delivery

**Can a receptionist record a payment without depending on an email provider?** This version adds optional test notifications to the guest and payment workflow. The ledger works with email disabled.

<a href="docs/review/desktop.webp"><img width="75%" src="docs/review/desktop.webp" alt="Guest ledger with paid and pending sample transactions"></a> <a href="docs/review/mobile.webp"><img width="22%" src="docs/review/mobile.webp" alt="Guest ledger with paid and pending sample transactions on a phone"></a>

*Fictional payment records in a local browser demo · [Desktop](docs/review/desktop.webp) · [Mobile](docs/review/mobile.webp)*

## How it works

Express serves the static UI and routes JSON requests to MongoDB. Registration and payment handlers can invoke Nodemailer for an explicitly configured test inbox.

**Collected revenue** includes Paid rows only. **Pending** is the outstanding balance. **Billed** is the sum of the two. This project records payments and does not process money.

**Related coursework** · [React with Vite](https://github.com/Udayparimi/FSD-Lab08/tree/codex/local-hotel-demo) · [Next.js App Router](https://github.com/Udayparimi/FSD-Lab9-10/tree/codex/local-hotel-demo). Each version includes its own backend. Occupancy is a placeholder wherever shown. The ledger has no room inventory feed.

## Run locally

Use Node.js 24, npm and a local MongoDB 8 instance on loopback. Start with a **fresh, dedicated database**. The commands use a POSIX shell from the repository root. On PowerShell, set the same variables in the API process environment. The example URI contains no credentials.

```sh
cd backend
npm ci
export MONGO_URI=mongodb://127.0.0.1:27017/review_fsd_lab8
export ENABLE_EMAIL=false
npm start
```

Open `http://127.0.0.1:5000/payments.html`. Express serves the existing HTML and JavaScript directly. A separate frontend dev server is unnecessary.

## Try it and verify

1. Open Payments. Record ₹600 as Paid and ₹350 as Pending for two fictional guests.
2. Check ₹950 billed and ₹600 collected. Select Pending. The matching balance should be ₹350 and collected revenue should be zero.
3. Clear filters. Search for a missing guest to check the empty state, then restore the full ledger.

### Optional email exercise

Email is disabled by default. For an isolated test only, set `ENABLE_EMAIL=true` and `TEST_MAIL_TO` to the one permitted demo inbox. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER` and `SMTP_PASS` on the backend using a test provider. Match the provider’s TLS settings. Keep credentials out of Git and the browser. Use synthetic guest addresses only. Leave delivery off during normal demonstrations.

## Access and recovery

Use synthetic data on loopback. Development access is unauthenticated. The private HTTPS configuration supports a single trusted operator. Keep the database private. Follow the [operations guide](OPERATIONS.md) for HTTPS, secret separation, encrypted archives, restore drills and an optional backup timer. Run `python ops/test_backup.py` after installing the recovery dependencies. No live service or backup schedule is enabled by this repository.

**Next step** · Add delivery-state tests with a local mail sink before considering an outbound service.

### Media and license

The screenshots show this project running locally. The bundled utilities include Tailwind CSS 3.4.19 under MIT with its notice in the CSS and original line icons. Dependencies retain their own licenses. No standalone project license is included. Ask the author before redistribution.
