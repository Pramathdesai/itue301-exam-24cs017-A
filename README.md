# SwiftParcel

SwiftParcel is a full-stack courier booking and tracking system built with React, Vite, Express, MongoDB, and Mongoose for CHARUSAT ITUE301 Set A.

## Features

- Customer registration and JWT login
- Protected React routes and role-based agent route
- Live parcel charge estimation
- Server-authoritative parcel pricing
- Hub and parcel CRUD workflows
- Parcel cancellation and ordered status transitions
- Lazy-loaded agent panel
- Node-cache hub caching
- EventEmitter notification simulation

## Technology Stack

React, Vite, React Router DOM, Context API, Fetch API, Lucide React, Node.js, Express, MongoDB, Mongoose, bcryptjs, JSON Web Token, dotenv, CORS, node-cache.

## Project Structure

```text
swiftparcel/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   ├── test/
│   ├── .env.example
│   ├── vite.config.js
│   └── package.json
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── events/
│   ├── listeners/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed/
│   ├── utils/
│   ├── .env.example
│   ├── server.js
│   └── package.json
├── report/screenshots/
└── README.md
```

## MongoDB and Environment Setup

1. Install MongoDB Community Server and start the MongoDB service.
2. In MongoDB Compass, connect to `mongodb://127.0.0.1:27017`.
3. Copy `backend/.env.example` to `backend/.env` and set a long random JWT secret.
4. Copy `frontend/.env.example` to `frontend/.env`.

## Run the Backend

```powershell
cd swiftparcel/backend
npm install
npm run seed:hubs
npm start
```

The backend also supports `node server.js`. It listens on `http://localhost:5000`.

## Run the Frontend

```powershell
cd swiftparcel/frontend
npm install
npm run dev
```

Open the Vite URL, normally `http://localhost:5173`.

Run regression checks in a separate terminal:

```powershell
cd swiftparcel/backend
npm test
cd ..\frontend
npm test
```

## Accounts

Use the registration form to create a customer. Registration always assigns the `customer` role.

For an agent account, register normally, open MongoDB Compass, find the customer document in `swiftparcel.customers`, and change its `role` from `customer` to `agent`. Log in again.

To load five realistic parcel examples for an existing customer:

```powershell
cd swiftparcel/backend
npm run seed:demo -- customer@example.com
```

## Hub Seed

```powershell
cd backend
npm run seed:hubs
```

This safely adds or updates Ahmedabad Central, Surat, Vadodara (inactive), Mumbai, Pune, and Rajkot hubs without deleting other hub records.

Register a customer account in the app, then seed realistic parcel statuses for that account:

```powershell
cd backend
npm run seed:demo -- customer@example.com
```

The demo seed is repeatable and upserts five sample parcels (booked, in-transit, out-for-delivery, delivered, and cancelled). It requires an existing customer account and operational hubs.

Run the backend middleware regression checks with `npm test`.

## API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/v1/auth/register` | Public |
| POST | `/api/v1/auth/login` | Public |
| GET | `/api/v1/hubs` | Public |
| PATCH | `/api/v1/hubs/:id` | Agent |
| POST | `/api/v1/parcels` | Customer |
| GET | `/api/v1/parcels/my` | Customer |
| GET | `/api/v1/parcels/all` | Agent |
| PATCH | `/api/v1/parcels/:id/cancel` | Owner |
| PATCH | `/api/v1/parcels/:id/status` | Agent |

Send protected requests with `Authorization: Bearer <JWT>`.

## Richardson Maturity Model

SwiftParcel uses resource-based URLs, standard HTTP methods, and meaningful HTTP status codes. It is Richardson Maturity Model Level 2. It does not implement HATEOAS links, so it does not claim Level 3.

## Bundle-Size Measurement

Measured with `npm run build` on the completed project.

| Build | Main JS Bundle Size |
|---|---:|
| Before Lazy Loading | 278.75 kB |
| After Lazy Loading | 279.05 kB |
| AgentPanel separate chunk | 1.84 kB |

To reproduce:

1. Run `npm run build`.
2. Inspect `frontend/dist/assets/`.
3. Identify the main `index-*.js` and `AgentPanel-*.js` chunks.
4. Open Chrome DevTools and select Network.
5. Enable Slow 3G.
6. Open `/my-parcels`; the AgentPanel chunk must not load.
7. Open `/agent`; confirm `AgentPanel-*.js` loads separately.

## Cache Performance Measurement

Six measurements must be taken in Postman and recorded here. Do not paste sample values as results.

| Request | Cache Status | Response Time |
|---|---|---|
| 1 | MISS | 4.65 ms |
| 2 | MISS | 4.38 ms |
| 3 | MISS | 3.08 ms |
| 4 | HIT | 1.44 ms |
| 5 | HIT | 22.70 ms |
| 6 | HIT | 1.44 ms |

Calculate:

- Average MISS = (4.65 + 4.38 + 3.08) / 3 = 4.04 ms
- Average HIT = (1.44 + 22.70 + 1.44) / 3 = 8.53 ms

On this local test run, the measured average MISS was 4.04 ms and the measured average HIT was 8.53 ms; the HIT average was affected by one 22.70 ms outlier, while the two normal cache hits were 1.44 ms.

Write one sentence comparing the measured averages after running the six requests. These values depend on the test machine and database.

## EventEmitter Processing

After MongoDB saves a parcel, `parcelEvents.emit('parcel-booked', payload)` starts a registered listener. The listener schedules a 2-second simulated SMS notification and does not block the HTTP response. Listener exceptions are caught so they cannot crash Express.

Expected console sequence:

```text
[POST] [/api/v1/parcels] [201] [response time]
[NOTIFY] start [timestamp] Tracking ID: SP...
[NOTIFY] done [timestamp] Tracking ID: SP...
```

The exact `[NOTIFY] start` may appear immediately after the log for the POST response because the response logger runs as the response finishes.

## Scaling Analysis

Three Express instances behind a load balancer cannot share the local `node-cache`: each instance has a separate memory cache, so hub data can differ after updates. In-process EventEmitter events are also local and cannot notify listeners in other instances. Replace node-cache with Redis so every instance reads and invalidates the same shared cache. Replace local EventEmitter notification handling with RabbitMQ or Kafka so booking events remain durable and can be consumed once by background services. Redis and a broker allow backend instances to remain stateless and scale independently.

## Postman Testing

Test registration, duplicate 409, login, wrong password 401, missing JWT 401, wrong role 403, hub cache MISS/HIT, hub invalidation, parcel 201, inactive hub 400, cancellation ownership, and status transitions. Send JSON `Content-Type: application/json`.

Example parcel body:

```json
{
  "originHubId": "<hub MongoDB id>",
  "destinationCity": "Ahmedabad",
  "weightKg": 2,
  "serviceType": "express"
}
```

Server-side charge: standard 2 kg = ₹90; express 2 kg = ₹135.

## Examination Screenshot Checklist

Create genuine captures in `report/screenshots/`:

- My Parcels page with parcel cards, status badges, and filter
- POST `/api/v1/parcels` returning 201
- A 400 or 409 validation response
- Vite production build with separate AgentPanel chunk
- Chrome DevTools Network + Slow 3G lazy chunk loading
- Postman `X-Cache: MISS` and `X-Cache: HIT`
- Backend console with POST response before `[NOTIFY] done`
- MongoDB Compass showing a saved Parcel document

Suggested report name: `[RollNo]_SetA_Report.pdf`.
