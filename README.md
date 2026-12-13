# Ticket Booking System

A full-stack event ticket booking application built with **React**,
**Node.js**, **Express**, and **MongoDB**. Users can browse upcoming
events, create an account, book tickets, and manage their bookings.
Administrative users can manage events and seat availability.

> **Project status:** The backend has automated Jest/Supertest tests
> covering authentication, authorization, event management, seat
> inventory, booking workflows, and cancellation. The latest recorded
> test run reported **157 passed and 4 failed out of 161 tests**. The
> four failures are in authentication tests that expect the JWT in the
> JSON response body, while the current implementation uses an HTTP-only
> cookie. See the QA test report for details.

------------------------------------------------------------------------

## Contents

-   [Features](#features)
-   [Technology Stack](#technology-stack)
-   [Application Screenshots](#application-screenshots)
-   [Project Structure](#project-structure)
-   [Getting Started](#getting-started)
    -   [Prerequisites](#prerequisites)
    -   [Clone the repository](#clone-the-repository)
    -   [Backend setup](#backend-setup)
    -   [Frontend setup](#frontend-setup)
-   [Authentication and Security](#authentication-and-security)
-   [API Overview](#api-overview)
-   [Running Tests](#running-tests)
-   [My AI Usage](#my-ai-usage)
-   [Known Notes and Future
    Improvements](#known-notes-and-future-improvements)

------------------------------------------------------------------------

## Features

### User features

-   User registration and login.
-   Browse upcoming events.
-   Search and filter events using supported event attributes such as
    name, venue, category, date, and price.
-   View event availability and ticket price.
-   Book tickets for eligible upcoming events.
-   Select the number of tickets within the available seat limit.
-   Review the booking before confirming it.
-   View personal booking history.
-   Cancel eligible bookings.
-   See booking status and event information in the personal bookings
    section.

### Admin features

-   Create events.
-   Update event details.
-   Delete events.
-   Add seats to an event.
-   Restrict event-management actions to administrator accounts.

### Backend and reliability

-   JWT-based authentication using an HTTP-only cookie.
-   Password hashing with bcrypt.
-   Request validation and consistent error handling.
-   Role-based access control.
-   MongoDB data models for users, events, and bookings.
-   Seat availability checks during booking.
-   Protection against overselling through concurrency-aware booking
    logic.
-   Automated API and middleware tests.

------------------------------------------------------------------------

## Technology Stack

  Area                  Technology
  --------------------- -----------------------------------------
  Frontend              React.js
  Backend               Node.js, Express.js
  Database              MongoDB
  ODM                   Mongoose
  Authentication        JSON Web Token (JWT), HTTP-only cookies
  Password security     bcrypt
  Backend/API testing   Jest, Supertest
  Test database         mongodb-memory-server

------------------------------------------------------------------------

## Application Screenshots

Add genuine screenshots of the running application to the repository so
reviewers can see the final UI. Create this folder:

``` text
docs/
└── screenshots/
    ├── home-page.png
    ├── login-page.png
    ├── signup-page.png
    ├── booking-confirmation.png
    ├── my-bookings.png
    └── admin-dashboard.png
```

Then replace or retain the image references below as appropriate. If a
screen is not part of the final build, remove its entry rather than
including a placeholder image.

### Home page --- event listing

![Ticket Booking System home page](docs/screenshots/home-page.png)

### Login

![Ticket Booking System login page](docs/screenshots/login-page.png)

### Sign up

![Ticket Booking System sign up page](docs/screenshots/signup-page.png)

### Booking confirmation

![Ticket booking confirmation
dialog](docs/screenshots/booking-confirmation.png)

### My bookings

![My bookings page](docs/screenshots/my-bookings.png)

### Admin dashboard

![Admin event management
dashboard](docs/screenshots/admin-dashboard.png)

------------------------------------------------------------------------

## Project Structure

The project is organized into separate frontend and backend
applications. The exact component and module names may differ as the
project evolves.

``` text
Ticket-Booking/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── ...
│   └── package.json
│
├── server/                 # Express backend
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   ├── package.json
│   └── ...
│
└── docs/
    └── screenshots/
```

If your frontend directory is named `frontend` rather than `client`, use
that directory name in the commands below.

------------------------------------------------------------------------

## Getting Started

Follow these steps to run the application locally.

### Prerequisites

Install the following:

-   [Node.js](https://nodejs.org/) (LTS version recommended)
-   npm (included with Node.js)
-   [MongoDB Community
    Server](https://www.mongodb.com/try/download/community), or a
    MongoDB Atlas database
-   Git

Check that Node.js and npm are installed:

``` bash
node --version
npm --version
```

### Clone the repository

``` bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd <YOUR_REPOSITORY_FOLDER>
```

Open two terminals from the project root: one for the backend and one
for the frontend.

### Backend setup

Move into the backend directory:

``` bash
cd server
npm install
```

Create a `.env` file in the `server` directory. Add the environment
variables required by your backend configuration. A typical
configuration for this project is:

``` env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ticket_booking
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

**Important:** The variable names in `.env` must match the names read by
your actual backend configuration. If your project uses a different
MongoDB variable name (for example, `MONGODB_URI` or `DB_URI`), use that
exact name. Never commit your real `.env` file or production
credentials.

Start MongoDB locally if you are using a local database. Then start the
backend using the script defined in `server/package.json`. For a project
with a `dev` script:

``` bash
npm run dev
```

If the project uses a `start` script instead:

``` bash
npm start
```

The backend is expected to be available at:

``` text
http://localhost:5000
```

### Frontend setup

Open a second terminal and move into the frontend directory:

``` bash
cd client
npm install
```

If the frontend uses Vite, create a `.env` file in the frontend
directory and set the API base URL expected by the frontend code. A
common Vite variable is:

``` env
VITE_API_URL=http://localhost:5000
```

**Important:** Confirm the exact variable name and whether the frontend
expects the API root or an `/api` suffix by checking the frontend API
configuration file. Use the value format expected by that file.

Start the frontend:

``` bash
npm run dev
```

Open the local URL printed by Vite. The usual Vite development URL is:

``` text
http://localhost:5173
```

### Cookie and CORS configuration

Authentication uses an HTTP-only cookie named `token`. For local
frontend/backend communication:

-   The frontend API client must send requests with credentials enabled
    (for example, Axios `withCredentials: true` or Fetch
    `credentials: "include"`).
-   The Express CORS configuration must allow the frontend origin,
    typically `http://localhost:5173`.
-   CORS must allow credentials.
-   The cookie configuration must be suitable for local HTTP
    development. Production cookie settings should be configured
    separately.

------------------------------------------------------------------------

## Authentication and Security

-   Registration and login are handled by the authentication API.
-   Passwords are hashed before being stored; plaintext passwords should
    never be stored.
-   The server issues a JWT and stores it in an HTTP-only cookie named
    `token`.
-   HTTP-only cookies prevent frontend JavaScript from directly reading
    the authentication token.
-   Protected routes verify the token before allowing access.
-   Administrative endpoints require an authenticated administrator.
-   The registration flow does not allow a user to grant themselves the
    administrator role by submitting a role value.

Do not store the JWT in `localStorage` when using the HTTP-only cookie
authentication design.

------------------------------------------------------------------------

## API Overview

The following are the main API areas covered by the backend
implementation and tests. Exact request bodies and response formats
should be checked in the route/controller implementation.

  Method   Endpoint                      Purpose
  -------- ----------------------------- ----------------------------------------
  POST     `/api/auth/register`          Register a user
  POST     `/api/auth/login`             Log in a user
  GET      `/api/events`                 Retrieve upcoming events
  GET      `/api/events/search`          Search/filter events
  POST     `/api/events`                 Create an event (admin)
  PUT      `/api/events/:id`             Update an event (admin)
  DELETE   `/api/events/:id`             Delete an event (admin)
  POST     `/api/events/:id/add-seats`   Add seats to an event (admin)
  POST     `/api/events/:id/book`        Book tickets for an event
  GET      `/api/bookings/me`            Retrieve the logged-in user's bookings
  POST     `/api/bookings/:id/cancel`    Cancel a booking

Protected endpoints require the authentication cookie. Do not assume
that sending a JWT in a JSON response body is part of the current
authentication contract.

------------------------------------------------------------------------

## Running Tests

The backend test suite uses Jest and Supertest. It uses
`mongodb-memory-server` to run tests against a temporary MongoDB
instance, so a separately running local MongoDB service is generally not
required for the test database.

From the backend directory:

``` bash
cd server
npm test
```

The configured test command runs:

``` bash
jest --runInBand
```

### Latest recorded test execution

The latest test output recorded for this project was:

  Result                          Count
  -------------------- ----------------
  Test suites passed                  3
  Test suites failed                  1
  Tests passed                      157
  Tests failed                        4
  Total tests                       161
  Snapshots                           0
  Execution time         24.458 seconds

The four failures were in `tests/auth.test.js`. Those test cases
expected the JWT at `res.body.token`, but the current authentication
implementation uses an HTTP-only cookie. The authentication tests need
to assert the cookie-based response and verify the token extracted from
it. The latest run should therefore be described as **partially
passing**, not fully passing.

### Main test coverage

-   Registration and login validation.
-   Password hashing and user-role handling.
-   Authentication middleware: missing, invalid, expired, and valid
    tokens.
-   Admin and normal-user access restrictions.
-   Event creation, update, deletion, listing, and search.
-   Event and ticket input validation.
-   Seat additions and booking capacity checks.
-   Booking ownership, history, and cancellation.
-   Concurrent booking and cancellation behaviour.

------------------------------------------------------------------------

## My AI Usage

AI tools were used as a development assistant during this project. They
supported the learning, implementation, debugging, and testing process;
they did not replace the developer's responsibility for understanding
and reviewing the application.

Examples of how AI was used:

-   **Learning and understanding:** Helped explain React, Express,
    Mongoose, authentication, middleware, API design, and testing
    concepts.
-   **Implementation support:** Assisted with breaking features into
    smaller tasks and discussing possible implementation approaches.
-   **Debugging:** Helped investigate errors, reason about unexpected
    API behaviour, and identify potential causes of bugs.
-   **Testing support:** Assisted in designing Jest and Supertest test
    cases, including validation, authorization, booking limits, and
    concurrent requests.
-   **Documentation:** Assisted in organizing the project documentation
    and preparing this README.

All generated suggestions were reviewed and adapted during development.
The developer remains responsible for the final code, configuration,
test execution, and project behaviour. AI assistance should be viewed as
a support tool, not as evidence that a feature works without being
tested.

------------------------------------------------------------------------

## Known Notes and Future Improvements

-   Update the four authentication route tests to validate the HTTP-only
    cookie-based JWT flow, then rerun the complete test suite.
-   Define and test the expected behaviour when deleting an event that
    already has confirmed bookings.
-   Review overlapping booking and seat-management tests to keep the
    test suite maintainable.
-   Replace deprecated Mongoose query options where applicable.
-   Add browser-level tests for important frontend user journeys.
-   Add genuine screenshots of the final application to
    `docs/screenshots/`.

------------------------------------------------------------------------

## Author

**Ashish**

Ticket Booking System --- Full-Stack Development and Backend API
Testing.
