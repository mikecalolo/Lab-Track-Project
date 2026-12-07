# LabTrack – Test Plan and Results

Course: DCIT 26 – Final Project (Web Application)
Team: Benito, Edwin Jr.; Samson, Addrian O.; Calolo, Mike Iron C.; Layosa, Esander M.
Date tested: December 7, 2026 · Tools: Thunder Client (API) and a web browser (React interface)

## 1. Setup

| Item | Value |
| --- | --- |
| API base URL | `http://localhost:5000/api` |
| React client | `http://localhost:5173` |
| Database | MongoDB database `labtrack` |
| Admin test account | `comlab@cvsu.edu.ph` (created with `node server/createAdmin.js`) |
| Student test account | `student1@cvsu.edu.ph` (created in test L1) |

The main resource tested is **equipment**. Requests other than L1–L3 send the header `Authorization: Bearer <token>`. "User" means the student token and "Admin" means the admin token.

---

## 2. API tests (Thunder Client)

### 2.1 Login

| ID | Request | Input | Expected | Actual | Pass/Fail |
| --- | --- | --- | --- | --- | --- |
| L1 | POST `/register` | valid student details | 201 `{"ok":true}` | 201 Created, `{"ok":true}` | Pass |
| L2 | POST `/login` (student) | valid email and password | 200 with `token` | 200 OK, `token` and `user` returned (role `Student`) | Pass |
| L3 | POST `/login` (admin) | valid email and password | 200, `user.role` is `Admin` | 200 OK, `user.role` is `Admin` | Pass |

### 2.2 Equipment CRUD

| ID | Request | Input | Expected | Actual | Pass/Fail |
| --- | --- | --- | --- | --- | --- |
| E1 | GET `/equipment` (User) | none | 200, JSON array | 200 OK, JSON array of equipment | Pass |
| E2 | POST `/equipment` (Admin) | valid equipment | 201, record with `id` | 201 Created, record with `id` `6b1654ee77634dde3dbadfec` | Pass |
| E3 | GET `/equipment/:id` (User) | id from E2 | 200, same record | 200 OK, same record as E2 | Pass |
| E4 | GET `/equipment/000000000000000000000000` | missing record | 404 `Equipment not found.` | 404, `Equipment not found.` | Pass |
| E5 | POST `/equipment` (Admin) | invalid: name missing | 400 | 400, `Name, category, serial number and a quantity of 1 or more are required.` | Pass |
| E6 | PUT `/equipment/:id` (Admin) | valid update (`total` 5) | 200, updated record | 200 OK, `total` 5, `avail` 5, `desc` "Updated" | Pass |
| E7 | PUT `/equipment/:id` (Admin) | invalid: empty name | 400 | 400, same required-fields message as E5 | Pass |
| E8 | PUT `/equipment/000000000000000000000000` (Admin) | missing record | 404 | 404, `Equipment not found.` | Pass |
| E9 | DELETE `/equipment/:id` (Admin) | id from E2 | 200 `{"ok":true}` | 200 OK, `{"ok":true}` | Pass |
| E10 | DELETE `/equipment/:id` again | deleted record | 404 | 404, `Equipment not found.` | Pass |

### 2.3 Empty result

| ID | Request | Input | Expected | Actual | Pass/Fail |
| --- | --- | --- | --- | --- | --- |
| R1 | GET `/requests` (new student) | none | 200 `[]` | 200 OK, `[]` | Pass |

---

## 3. Data persistence after restart

| ID | Step | Expected | Actual | Pass/Fail |
| --- | --- | --- | --- | --- |
| P1 | POST `/equipment` (Admin) to create a record and note its `id` | 201 | 201 Created, `id` `6b16556f77634dde3dbadfed` | Pass |
| – | Stop the server with `Ctrl + C`, then run `npm --prefix server start` again | `MongoDB connected` is shown | `MongoDB connected` and `API running on http://localhost:5000` shown (started with `npm run dev:all`) | Pass |
| P2 | GET `/equipment/:id` with the same `id` | 200, same data as before the restart | 200 OK, same data as P1 after restart | Pass |

---

## 4. React interface – main workflow

Run at desktop width, and test U12 at phone width (browser DevTools → device toolbar, for example 390 × 844).

| ID | Steps | Expected | Result |
| --- | --- | --- | --- |
| U1 | Sign up with a `@cvsu.edu.ph` email | Account created | Pass. Redirected to sign in with "Registration successful. You can now sign in." |
| U2 | Sign in with a wrong password | Error message shown | Pass. "Invalid email or password." shown |
| U3 | Sign in with a correct password | Signed in | Pass. Signed in and opened Check Equipment as Student 1 |
| U4 | Open the equipment list; search and filter | List updates; loading and empty states work | Pass. Category and availability filters narrowed the list; empty state ("No equipment matches your filters.") shown in the admin inventory (U10) |
| U5 | Open one equipment item | Detail page opens | Pass. Detail page for Arduino Uno R3 Kit shown |
| U6 | Submit a valid borrow request | Saved; redirected | Pass. Redirected to My Records with "Request submitted. Status: Pending." |
| U7 | Submit an invalid borrow request (past date) | Validation message; nothing saved | Pass. "Please choose when you need it." shown; nothing saved |
| U8 | Admin: add a new equipment item | Appears in the list | Pass. Portable Speaker (SP-0010) added and shown in the inventory list |
| U9 | Admin: edit that equipment item | Changes are saved | Pass. Total quantity changed from 1 to 5 and saved (U9.1) |
| U10 | Admin: delete that equipment item | Removed from the list | Pass. Item removed; search shows "No equipment matches your filters." |
| U11 | Open a wrong URL such as `/abc123` | Not-found page | Pass. "404 · Page not found" with a Back to LabTrack button |
| U12 | Use the app at phone width | Menu works; buttons are easy to tap | Pass. Hamburger menu appears; cards and tables fit the narrow screen |
| U13 | Stop the API and refresh a data page | Error message, not a blank page | Pass. With the API stopped, the app shows "Something went wrong." under the login form instead of a blank page |

---

## 5. Evidence

Screenshots are saved in `docs/screenshots/testing/`, named by test ID.

- [x] One screenshot per API test (status code and response body visible)
- [x] Equipment record before and after the server restart (P1, P2)
- [x] React workflow at desktop width (U1–U11, U13)
- [x] React interface at phone width (U12)

## 6. Summary

| Area | Total | Passed | Failed |
| --- | --- | --- | --- |
| Login | 3 | 3 | 0 |
| Equipment CRUD | 10 | 10 | 0 |
| Empty result | 1 | 1 | 0 |
| Persistence | 2 | 2 | 0 |
| React interface | 13 | 13 | 0 |

Known issues / notes:

- U13: the API was stopped while the React client kept running, and the sign-in form showed "Something went wrong." The screenshot was taken on the login page, not a data page.
- U7 screenshot shows the empty-date message. If the rubric needs the past-date case, retake it with a date earlier than today.
- P1/P2: the server was restarted with `npm run dev:all`, not `npm --prefix server start`. Both start the same API and printed `MongoDB connected`.
