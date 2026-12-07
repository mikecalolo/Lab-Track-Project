# LabTrack

LabTrack is a web app for the CEIT laboratories at Cavite State University. Students and faculty can check which lab equipment is available, request to borrow it, and report hardware or software problems. Lab staff (admins) manage the inventory, approve or reject requests, record returns, and track reported issues.

> Course project for DCIT 26: Application Development and Emerging Technologies.
> Team: Benito, Edwin Jr.; Samson, Addrian O.; Calolo, Mike Iron C.; Layosa, Esander M. · Section: BSIT 3-4

## Problem and users

The full proposal is in `docs/` (LabTrack_Final_Project_Proposal.docx).


Borrowing and returning of laboratory equipment is handled verbally, with no logbook or formal record, so it is hard to know what is borrowed, by whom, and when it is due. Damaged equipment and missing software also go unreported.

| User | What they do |
| --- | --- |
| Student | Browse equipment, request to borrow, report issues, view their own records |
| Professor | Same as students (no course or section needed) |
| Admin (lab staff) | Manage inventory, review requests, record returns, monitor issues, view history |

## Objectives

1. Create a centralized and searchable inventory of CEIT laboratory equipment, including quantity, condition, and availability.
2. Allow students and professors to submit equipment borrowing requests online for review by the laboratory administrator.
3. Help the administrator monitor approved requests, borrowed items, due dates, and returns.
4. Provide a way for users to report damaged equipment or missing software and identify the affected computer and laboratory room.
5. Maintain borrowing and issue records so the administrator can review equipment usage and the status of reported problems.

## Features

- Sign up with a CvSU email (`@cvsu.edu.ph`) and sign in (signed login token that lasts 8 hours and is kept across tabs, passwords hashed with bcrypt)
- Equipment list with search and filters, plus a detail page for each item
- Borrow request form with validation (dates, quantity, stock)
- Issue report form (hardware or software)
- My Records: cancel pending requests, delete finished ones
- Admin dashboard, inventory CRUD, request review, return recording (good or damaged), issue status tracking, history with filters
- Loading, empty and error states on every data page
- Responsive layout with a slide-in menu on phones

**Out of scope:** payments or fines, photo attachments for issue reports, automatic software installation or detection, barcode or QR scanner hardware, email or SMS notifications, a separate mobile application, and integration with the university student information system.

## Technology stack

React 19 + Vite, React Router, Express 5, MongoDB with Mongoose, bcryptjs, plain CSS.

## Project structure

```
Lab-Track-Project/
├── index.html
├── vite.config.js            # dev server proxies /api to the Express server
├── src/                      # React client
│   ├── main.jsx              # BrowserRouter + AuthProvider
│   ├── App.jsx               # all routes
│   ├── api.js                # fetch helper (adds the token, handles errors)
│   ├── AuthContext.jsx       # signed-in user, login, logout
│   ├── DataContext.jsx       # loads equipment, requests, issues (useEffect)
│   ├── hooks.js              # useFetch (one record), useAction (mutations)
│   ├── utils.js              # constants and small helpers
│   ├── components/           # Layout, Guards, Badge, DataTable, Modal, Msg, StateView, ...
│   └── pages/                # one file per screen
└── server/                   # Express API
    ├── index.js              # app setup, register / login, error handler
    ├── routes.js             # protected REST routes
    ├── auth.js               # token signing and role checks
    ├── models/               # Mongoose schemas
    ├── seedEquipment.js      # starter equipment
    └── createAdmin.js        # creates an admin account
```

## Installation and run steps

You need Node.js 20.19 or newer (22.12+ also works) and a MongoDB database (local or Atlas).

```bash
# 1. install both apps
npm install
npm --prefix server install

# 2. create the server environment file
cp server/.env.example server/.env      # Windows: copy server\.env.example server\.env
# then edit server/.env (see below)

# 3. (optional) add starter equipment and an admin account
npm --prefix server run seed
node server/createAdmin.js admin@cvsu.edu.ph "Lab Admin" ChangeMe123

# 4. start the API (port 5000) and the client (port 5173) together
npm run dev:all
```

Open http://localhost:5173. To view it on a phone, open the browser dev tools and use the mobile viewport, or visit the computer's network address on the same Wi-Fi.

Production build of the client: `npm run build` (output in `dist/`).

## MongoDB setup

- **Local:** install MongoDB Community Server, start it, and use `MONGODB_URI=mongodb://127.0.0.1:27017/labtrack`.
- **Atlas:** create a free cluster, add a database user, allow your IP under Network Access, and paste the connection string into `MONGODB_URI` (add the database name `labtrack` before the `?`).

Collections are created automatically on first use: `users`, `equipment`, `borrowrequests`, `issues`.

## Environment variables

Names are in `server/.env.example`. The real `server/.env` is listed in `.gitignore` and must never be committed.

| Variable | Purpose |
| --- | --- |
| `PORT` | API port (default 5000) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign login tokens (use a long random string) |

## API capabilities

Base path `/api`. Every route except `POST /register` and `POST /login` needs the header `Authorization: Bearer <token>`.

| Method | Path | Who | Purpose |
| --- | --- | --- | --- |
| POST | `/register` | public | Create an account (201, or 400 with field errors) |
| POST | `/login` | public | Returns token and user (401 if wrong) |
| GET | `/me` | any | Current user |
| GET | `/equipment` | any | List all equipment |
| GET | `/equipment/:id` | any | One item (404 if missing) |
| POST | `/equipment` | admin | Create (201, 400 if invalid) |
| PUT | `/equipment/:id` | admin | Update |
| DELETE | `/equipment/:id` | admin | Delete |
| GET | `/requests`, `/requests/:id` | any | Admin sees all; others see their own |
| POST | `/requests` | any | Create a borrow request |
| POST | `/requests/:id/approve`, `/reject`, `/borrow`, `/return` | admin | Move a request through its workflow |
| POST | `/requests/:id/cancel` | owner | Cancel a pending request |
| DELETE | `/requests/:id` | any | Delete or hide a finished request |
| GET | `/issues`, `/issues/:id` | any | Admin sees all; others see their own |
| POST | `/issues` | any | Report an issue |
| PATCH | `/issues/:id` | admin | Change status |
| DELETE | `/issues/:id` | any | Delete or hide a finished issue |

Status codes: 200 OK, 201 created, 400 invalid input, 401 not signed in, 403 not allowed, 404 missing record, 500 unexpected error (the message is generic; details are only logged on the server).

## Testing notes

The test plan and result tables are in [docs/TESTING.md](docs/TESTING.md). Screenshots of the results are in `docs/screenshots/testing/`.

What was tested:

- **React workflow:** sign up, sign in (valid and invalid), equipment list and search, detail page, borrow request (valid and invalid), admin add / edit / delete equipment, the not-found page, a phone-sized viewport, and the error state when the API is stopped.
- **API operations (equipment resource):** GET all, GET by id, POST, PUT and DELETE with Thunder Client, each with valid input, invalid input (400) and a missing record (404), plus an empty result (a new user's borrow requests).
- **Persistence:** a record created before a server restart is still returned after the restart.

To repeat the API tests, import `docs/LabTrack-Thunder-Collection.json` in Thunder Client (Collections > menu > Import), create an environment with the variables `baseUrl`, `userToken`, `adminToken`, `equipId` and `persistId`, then send the requests in order. The tests need an admin account (see the install steps above).

## Screenshots

Add images to `docs/screenshots/` and link them here:

- Login and sign up
- Equipment list (desktop)
- Equipment list at a phone viewport
- Admin dashboard
- Request detail

## Deployment / demo link

Live site: https://lab-track-project.vercel.app/

## Maintenance notes

- Seed or add equipment from the admin Inventory page; `seedEquipment.js` skips serial numbers that already exist.
- To make someone an admin, run `node server/createAdmin.js <email> "<name>" <password>`.
- Rotate `JWT_SECRET` if it leaks (everyone must sign in again).
- Back up the `labtrack` database before bulk deletes.
- Update dependencies with `npm outdated`, then re-run the tests in `docs/TESTING.md`.
- Equipment, request and issue records use short field names (`cat`, `eq`, `st`, `uid`); see `server/models/`.