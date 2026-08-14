# Hotel Payment Tracker - Lab 4

## Overview

Hotel Payment Tracker is a Hotel Staff Management Dashboard developed as part of the Web Application Development Lab. This lab extends the previous project by introducing comprehensive Payment Management with full CRUD operations, Dynamic Reports and Analytics dashboards powered by Local Storage data, and automatic updates when payment records change.

---

## Features

- Home Dashboard
- Customer Registration
- Payment Management with CRUD Operations
  - Create new payments
  - Read and display payments
  - Update existing payments
  - Delete payments
- Payment Search and Filter
- Dynamic Revenue Reports
- Dynamic Analytics Dashboard
- Monthly Revenue Tracking by Payment Date
- About Page
- Responsive Navigation Bar
- Form Validation
- Auto-generated Customer ID
- Auto-generated Temporary PIN
- Show/Hide PIN
- Local Storage API
- Responsive Design
- Real-time Dashboard Updates

---

## Registration Module

The Registration page allows hotel staff to register new customers.

### Form Controls Used

- Textbox
- Email Input
- Password (Temporary PIN)
- Date Picker
- File Upload
- Radio Buttons
- Dropdown Menu
- Textarea
- Button

### Functionalities

- Customer Registration
- Field Validation
- Auto-generated Customer ID
- Auto-generated Temporary PIN
- Temporary PIN Visibility Toggle
- Store Customer Data using Local Storage
- Display Registered Customers

---

## Payment Management Module

The Payment Management module allows staff to manage payment records with complete CRUD functionality.

### Form Controls Used

- Textbox (Customer Name)
- Number Input (Room, Amount)
- Date Picker (Payment Date)
- Dropdown Menu (Status)
- Button

### Functionalities

- Create Payments (Add new payment records)
- Read Payments (Display all payments with search and filter)
- Update Payments (Edit existing payment records)
- Delete Payments (Remove payment records)
- Search by Customer Name
- Filter by Payment Status (All, Paid, Pending)
- Dynamic Summary Cards (Total Revenue, Paid Count, Pending Count)
- Store Payment Data using Local Storage
- Real-time Updates

---

## Reports Module

The Reports page displays comprehensive payment statistics and monthly revenue breakdown.

### Features

- Total Revenue from all payments
- Paid Payment Count
- Pending Payment Count
- Unique Customers Count
- Monthly Revenue Table (grouped by actual payment date)
- Payment Status Progress Bars
- All data generated dynamically from Local Storage

---

## Analytics Module

The Analytics Dashboard provides visual insights into payment operations.

### Features

- Paid Payments Count
- Pending Payments Count
- Total Revenue
- Unique Customers Count
- Monthly Revenue Chart (bar chart based on payment dates)
- Recent Payment Activity
- All data auto-updates when payment records change

---

## Registration Module

The Registration page allows hotel staff to register new customers.

### Form Controls Used

- Textbox
- Email Input
- Password (Temporary PIN)
- Date Picker
- File Upload
- Radio Buttons
- Dropdown Menu
- Textarea
- Button

### Functionalities

- Customer Registration
- Field Validation
- Auto-generated Customer ID
- Auto-generated Temporary PIN
- Temporary PIN Visibility Toggle
- Store Customer Data using Local Storage
- Display Registered Customers

---

## Technologies Used

- HTML5
- CSS3
- Tailwind CSS (CDN)
- JavaScript (ES6)
- Font Awesome
- Google Fonts

---

## HTML5 APIs Used

- Local Storage API

---

## Project Structure

```text
Hotel-Payment-Tracker-Lab4/

├── css/
│   └── style.css
│
├── image/
│   └── hotel.jpg
│
├── js/
│   ├── payments.js
│   ├── registration.js
│   └── helper.js
│
├── index.html
├── registration.html
├── payments.html
├── reports.html
├── analytics.html
├── about.html
└── README.md
```

---

## Backend API (Express + MongoDB + Nodemailer)

This project ships with a working REST backend in `backend/` built with
**Express 5**, **MongoDB (Mongoose)**, and **Nodemailer**. The frontend
pages already call it via `fetch()` — no code changes needed on the
frontend to use it.

### 1. Install & configure

```bash
cd backend
npm install
cp .env.example .env   # then fill in your own values
```

`.env` variables:

| Variable | Purpose |
|---|---|
| `MONGO_URI` | MongoDB connection string (local or Atlas) |
| `PORT` | Port the API listens on (default `5000`) |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` | SMTP server settings |
| `SMTP_USER` / `SMTP_PASS` | SMTP login credentials |
| `MAIL_FROM` | "From" address shown on outgoing emails |

**Using Gmail:** enable 2-Step Verification on the Google account, then
create an **App Password** (Google Account → Security → App Passwords)
and use that as `SMTP_PASS` — not the normal account password.

If `SMTP_USER`/`SMTP_PASS` are left blank, the API still runs normally;
it just logs a warning and skips sending that email instead of failing
the request.

### 2. Run

```bash
npm run dev     # nodemon, auto-restarts on changes
# or
npm start
```

The API listens on `http://localhost:5000` (adjust `API_URL` in the
`js/*.js` files if you change the port).

### 3. REST Endpoints

**Registrations** — `/api/registrations`
| Method | Path | Description |
|---|---|---|
| GET | `/` | List all registrations |
| GET | `/:id` | Get one registration |
| POST | `/` | Create a registration — sends a **welcome email** with Customer ID + PIN |
| PUT | `/:id` | Update a registration |
| DELETE | `/:id` | Delete a registration |
| POST | `/:id/resend-welcome` | Manually re-send the welcome email |

**Payments** — `/api/payments`
| Method | Path | Description |
|---|---|---|
| GET | `/` | List all payments |
| GET | `/:id` | Get one payment |
| POST | `/` | Create a payment — sends a **receipt email** if status is `Paid` |
| PUT | `/:id` | Update a payment — sends a receipt email if the new status is `Paid` |
| DELETE | `/:id` | Delete a payment |
| POST | `/:id/send-receipt` | Manually (re)send the receipt email |

### 4. How the email lookup works

The `Payment` model doesn't store an email address directly. When a
payment is saved with `status: "Paid"`, the API looks up a
`Registration` document whose `name` matches the payment's `customer`
field (case-insensitive) and emails the receipt to that address. If no
matching registration is found, the email is skipped and a warning is
logged — the payment itself still saves successfully either way.

### 5. Data models

**Registration**: `customerCode`, `pin`, `name`, `email`, `phone`,
`checkin`, `gender`, `room`, `file`, `address`.

**Payment**: `customer`, `room`, `amount`, `paymentDate`,
`status` (`Paid` | `Pending`).

---

## Academic Information

**Course:** Web Application Development Lab

**Lab:** Lab 4 – Payment Management with CRUD and Dynamic Reports

---

## Author

**Barun Mazumder**