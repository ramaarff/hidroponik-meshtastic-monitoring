# Product Requirements Document
## Hydroponic Garden Environmental Quality Monitoring Dashboard
### Powered by Meshtastic IoT & LoRa Mesh Network

**Version:** 1.0  
**Date:** June 2026  
**Status:** Draft

---

## 1. Executive Summary

This document defines the requirements for a web-based real-time monitoring dashboard designed specifically for **hydroponic garden environmental quality surveillance**. Hydroponic systems are highly sensitive to fluctuations in water pH, air quality, temperature, humidity, and weather conditions — any deviation from optimal ranges can rapidly damage crops and reduce yields. This system addresses that challenge by deploying LoRa32 sensor nodes throughout the hydroponic garden environment, communicating wirelessly over the Meshtastic mesh network protocol, with sensor data ingested via MQTT, stored in a database, and visualized on a dedicated monitoring dashboard. A LightGBM machine learning classifier provides automated, real-time assessments of overall hydroponic garden environmental quality, enabling growers to respond quickly to adverse conditions.

---

## 2. Project Overview

### 2.1 Background

Hydroponic gardening grows plants in nutrient-rich water solutions without soil, making it highly productive but also highly sensitive to environmental conditions. Water pH directly affects nutrient uptake — a pH outside the optimal 5.5–6.5 range causes nutrient lockout and stunted growth. Air quality (CO₂ and VOC levels), temperature, and humidity must be maintained within tight tolerances to sustain healthy plant growth. Weather events such as rain can alter outdoor hydroponic environments unexpectedly. Manual monitoring of these variables is time-consuming and prone to missed events.

This project addresses those challenges by deploying LoRa32 nodes equipped with environmental sensors throughout the hydroponic garden area. The nodes communicate wirelessly over the Meshtastic open-source mesh network (LoRa RF), enabling low-power, long-range data transmission without reliance on Wi-Fi or cellular infrastructure. A backend server subscribes to the Meshtastic public MQTT broker (`mqtt.meshtastic.org`) to receive sensor payloads in JSON format, persists them to a database, runs a LightGBM classification model to assess overall environmental quality, and exposes the data to a web dashboard for real-time and historical monitoring.

### 2.2 Goals

- Provide growers with real-time visibility into hydroponic garden environmental conditions across all deployed LoRa32 sensor nodes.
- Monitor the critical parameters that directly affect hydroponic plant health: water pH, air quality, temperature, humidity, and weather conditions.
- Automatically classify the overall **hydroponic garden environmental quality** using a LightGBM ML model trained on domain-relevant sensor data.
- Visualize LoRa mesh network signal quality (RSSI, SNR) to support sensor network health monitoring.
- Display sensor node positions on an interactive map with estimated LoRa coverage range.
- Maintain a queryable data log for historical trend analysis and incident review.
- Gate access to the monitoring dashboard behind authenticated user accounts — only registered, signed-in users can view live sensor data.

### 2.3 Out of Scope (v1.0)

- Mobile native application (iOS/Android).
- Over-the-air (OTA) firmware updates for LoRa32 nodes.
- Multi-tenant / multi-organization access control (all accounts share access to the same garden data).
- Actuator control or remote node configuration.
- Real-time alerts/push notifications (deferred to v1.1).
- Social login (Google, GitHub OAuth) — deferred to v1.1.

---

## 3. System Architecture Overview

```
[LoRa32 Sensor Nodes]
        │  LoRa RF (Meshtastic Mesh)
        ▼
[Meshtastic Gateway Node]
        │  MQTT over TCP/IP
        ▼
[MQTT Broker (e.g., Mosquitto)]
        │
        ▼
[Backend Service]
  - MQTT Subscriber (parses JSON payloads)
  - LightGBM Classifier (environment quality)
  - REST / WebSocket API
  - Database Writer
        │
        ▼
[Database (e.g., PostgreSQL / InfluxDB)]
        │
        ▼
[Web Frontend Dashboard]
  - Main Monitoring Page
  - Map View
  - Data Log
  - Project Info
```

---

## 4. Data Model

### 4.1 Incoming MQTT Payload (JSON)

Each message received from the Meshtastic MQTT subscription will carry the following fields:

| Field | Type | Source | Description |
|---|---|---|---|
| `node_id` | string | Meshtastic | Unique identifier of the originating LoRa32 node |
| `timestamp` | ISO 8601 string | Meshtastic | Message transmission time |
| `rssi` | integer (dBm) | Meshtastic | Received Signal Strength Indicator |
| `snr` | float (dB) | Meshtastic | Signal-to-Noise Ratio |
| `latitude` | float | Meshtastic GPS | Node GPS latitude |
| `longitude` | float | Meshtastic GPS | Node GPS longitude |
| `temperature` | float (°C) | Sensor | Ambient air temperature in the hydroponic garden environment |
| `humidity` | float (%) | Sensor | Relative humidity — affects transpiration and disease risk in hydroponics |
| `air_quality` | float (ppm/index) | Sensor | Air quality index or VOC/CO₂ reading — relevant to plant respiration and grow-room safety |
| `water_ph` | float | Sensor | Water pH level — critical for nutrient availability in hydroponic solution (optimal: 5.5–6.5) |
| `is_raining` | boolean | Sensor | Rain detection — relevant for outdoor/greenhouse hydroponic setups |

### 4.2 Derived / Computed Fields (Backend)

| Field | Type | Source | Description |
|---|---|---|---|
| `environment_quality` | string (enum) | LightGBM Model | Classified environment quality label |
| `quality_confidence` | float (0–1) | LightGBM Model | Model prediction confidence score |
| `received_at` | ISO 8601 | Backend | Server-side ingestion timestamp |

### 4.3 Hydroponic Environment Quality Classes (LightGBM Output)

Classification labels representing the overall suitability of the environment for hydroponic plant growth:

| Label | Color | Meaning |
|---|---|---|
| `GREAT` | 🟢 Green | All parameters within ideal ranges; conditions are excellent for plant growth |
| `GOOD` | 🔵 Blue | Parameters near-optimal; minor variance present but no concern |
| `NORMAL` | 🟡 Yellow | Acceptable conditions; some parameters drifting; monitor trends |
| `BAD` | 🟠 Orange | Multiple parameters outside recommended ranges; grower intervention advised |
| `NEED ATTENTION` | 🔴 Red | Critical deviation detected; immediate grower action required to prevent crop damage |

> Labels to be confirmed and refined during model training based on labeled sensor data from the actual hydroponic setup.

---

## 5. User Account & Authentication

### 5.1 User Data Model

| Field | Type | Description |
|---|---|---|
| `user_id` | UUID | Auto-generated unique identifier |
| `username` | string (unique) | Login identifier and display name; chosen at registration |
| `password_hash` | string | Bcrypt-hashed password; plaintext never stored |
| `created_at` | ISO 8601 | Account creation timestamp |
| `last_login_at` | ISO 8601 | Timestamp of most recent successful sign-in |
| `is_active` | boolean | Account active status; defaults to `true` on creation |

### 5.2 Authentication Flow

```
[Landing Page /]
      │
      ├──► [Make Account → /register]
      │         │ Fill form (username, password)
      │         │ Submit → POST /api/auth/register
      │         │ Success → redirect to /signin
      │         │ Error → show inline validation message
      │
      └──► [Sign In → /signin]
                │ Fill form (username, password)
                │ Submit → POST /api/auth/login
                │ Success → store JWT token → redirect to /dashboard
                │ Error → show "Invalid username or password"
                │
                ▼
         [Dashboard /dashboard] ← protected route
         [Map /dashboard/map]   ← protected route
         [Log /dashboard/log]   ← protected route
         [Info /dashboard/info] ← protected route
```

### 5.3 Session & Token Management

- On successful login, the backend issues a **JWT (JSON Web Token)** with a configurable expiry (default: 24 hours).
- The frontend stores the JWT in `httpOnly` cookie or `localStorage` (see security note below).
- All protected API endpoints require the `Authorization: Bearer <token>` header.
- On token expiry, the user is redirected back to `/signin` with a "Session expired, please sign in again" message.
- Sign-out clears the stored token and redirects to `/signin`.

### 5.4 Route Protection

- All `/dashboard/*` routes are **protected routes** — unauthenticated users attempting to access them are automatically redirected to `/signin`.
- The `/`, `/signin`, and `/register` pages are **public routes** — accessible without authentication.
- After a successful login, navigating to `/signin` or `/register` redirects authenticated users to `/dashboard` (no double sign-in).

---

## 6. Functional Requirements

### 6.1 Landing Page (`/`)

**Purpose:** Public-facing entry point of the website. Introduces the project to visitors and provides clear paths to sign in or create an account.

#### FR-LAND-01 — Hero Section
- Display the project name, tagline (e.g., *"Real-time Hydroponic Garden Environmental Monitoring"*), and a brief one-paragraph description of what the system does.
- Include a hero visual or illustration representing the hydroponic garden monitoring concept.

#### FR-LAND-02 — Call-to-Action Buttons
- Two prominent buttons visible above the fold:
  - **"Sign In"** — navigates to `/signin`.
  - **"Make Account"** — navigates to `/register`.
- Buttons are visually distinct (e.g., "Sign In" as primary filled, "Make Account" as outlined/secondary).

#### FR-LAND-03 — Feature Highlights
- A section summarizing key features of the dashboard: real-time sensor monitoring, LoRa mesh network coverage map, data logging, and AI-powered environment quality classification.

#### FR-LAND-04 — Monitored Parameters Overview
- A brief visual section listing the monitored parameters: Temperature, Humidity, Air Quality, Water pH, Weather Condition, RSSI/SNR, and Environment Quality (LightGBM).

#### FR-LAND-05 — Footer
- Display project name, version, and team/contact information.

---

### 6.2 Register Page (`/register`)

**Purpose:** Allow new users to create an account to access the monitoring dashboard.

#### FR-REG-01 — Registration Form
- Fields: Username, Password, Confirm Password.
- All fields are required.

#### FR-REG-02 — Input Validation
- Username must be 3–30 characters and contain only letters, numbers, underscores, or hyphens (no spaces).
- Password must meet minimum requirements: at least 8 characters.
- Confirm Password must match the Password field.
- Inline validation messages appear on blur (when user leaves a field) and on submit.

#### FR-REG-03 — Submit Behavior
- On submit, send `POST /api/auth/register` with `{ username, password }`.
- **On success:** display a brief success message ("Account created! Redirecting to sign in…") then redirect to `/signin` after 2 seconds.
- **On failure (username already taken):** display an inline error "This username is already taken. Please choose another."
- **On failure (server error):** display a generic error "Something went wrong. Please try again."

#### FR-REG-04 — Navigation Links
- A "Already have an account? Sign In" link navigates to `/signin`.
- A back link or logo click returns to the landing page `/`.

#### FR-REG-05 — Password Visibility Toggle
- A show/hide toggle on the password and confirm password fields.

---

### 6.3 Sign In Page (`/signin`)

**Purpose:** Allow registered users to authenticate and access the monitoring dashboard.

#### FR-SIGN-01 — Sign In Form
- Fields: Username, Password.
- Both fields are required.

#### FR-SIGN-02 — Submit Behavior
- On submit, send `POST /api/auth/login` with `{ username, password }`.
- **On success:** store the returned JWT token, then redirect to `/dashboard`.
- **On failure (invalid credentials):** display an inline error "Invalid username or password."
- **On failure (server error):** display a generic error "Something went wrong. Please try again."

#### FR-SIGN-03 — Navigation Links
- A "Don't have an account? Make Account" link navigates to `/register`.
- A back link or logo click returns to the landing page `/`.

#### FR-SIGN-04 — Password Visibility Toggle
- A show/hide toggle on the password field.

#### FR-SIGN-05 — Loading State
- The Sign In button shows a loading spinner while the authentication request is in progress and is disabled to prevent duplicate submissions.

---

### 6.4 Dashboard — Main Monitoring Page (`/dashboard`)

#### FR-MON-01 — Live Sensor Cards
- Display one card per active LoRa32 node showing: Node ID, last seen timestamp, temperature, humidity, air quality, water pH (with pH range indicator), and rain status.
- Water pH card highlights values outside the optimal hydroponic range (5.5–6.5) with a visual warning — yellow for borderline (5.0–5.5 or 6.5–7.0), red for out-of-range (< 5.0 or > 7.0).
- Cards update automatically when new MQTT data is received (WebSocket push or polling ≤ 5 s).
- Stale nodes (no data received within 35 minutes — 30-minute transmission interval + 5-minute grace) are visually flagged (e.g., greyed out, warning icon).

#### FR-MON-02 — Signal Quality Indicators
- Display RSSI and SNR for each node with color-coded status:
  - RSSI: Green (> −90 dBm), Yellow (−90 to −110 dBm), Red (< −110 dBm).
  - SNR: Green (> 5 dB), Yellow (0–5 dB), Red (< 0 dB).

#### FR-MON-03 — Weather Condition Widget
- Show a rain/no-rain status badge per node using an icon-based indicator.

#### FR-MON-04 — Hydroponic Environment Quality Badge
- Display the LightGBM-classified hydroponic environment quality label and confidence score per node.
- Color coding: Great (green), Good (blue), Normal (yellow), Bad (orange), Need Attention (red).
- "Need Attention" state triggers a prominent full-card highlight to alert growers immediately.

#### FR-MON-05 — Summary Statistics Bar
- A top-bar or summary panel showing: total active nodes, average temperature, average humidity, average water pH (with status color), worst RSSI, and overall hydroponic environment quality across all nodes.

#### FR-MON-06 — Mini Trend Charts
- Per-node sparkline or mini line chart for temperature, humidity, air quality, and **water pH** over the last 1 hour.
- Water pH sparkline renders a horizontal reference band (5.5–6.5) to make deviations immediately visible.

---

### 6.5 Dashboard — Map Page (`/dashboard/map`)

**Purpose:** Geospatial view of LoRa32 sensor node positions within and around the hydroponic garden, showing LoRa signal coverage across the monitored area.

#### FR-MAP-01 — Interactive Map
- Render an interactive map (e.g., Leaflet.js with OpenStreetMap tiles).
- Plot each LoRa32 node as a marker at its GPS-reported latitude/longitude.

#### FR-MAP-02 — Node Marker Details
- Clicking a node marker opens a popup showing: Node ID, last seen, RSSI, SNR, temperature, humidity, air quality, water pH (with optimal range indicator), rain status, and hydroponic environment quality classification.

#### FR-MAP-03 — LoRa Coverage Range Overlay
- Draw a circle overlay around each node representing estimated LoRa radio range.
- Default range radius configurable (e.g., 1 km default; adjustable in settings).
- Color-code circle border by signal quality (green/yellow/red based on RSSI).

#### FR-MAP-04 — Real-Time Position Updates
- Node markers update position when new GPS coordinates are received.

#### FR-MAP-05 — Node Status Legend
- Display a map legend indicating marker colors for active, stale, and offline nodes.

---

### 6.6 Dashboard — Data Log Page (`/dashboard/log`)

**Purpose:** Historical record of all sensor readings with filtering and export.

#### FR-LOG-01 — Tabular Data Log
- Display a paginated table of all received sensor records with columns: Timestamp, Node ID, Temperature, Humidity, Air Quality, Water pH, Is Raining, RSSI, SNR, Hydroponic Environment Quality, Confidence.
- Water pH values outside the 5.5–6.5 optimal range are highlighted in the table.

#### FR-LOG-02 — Filtering
- Filter by: Node ID (multi-select), date/time range, hydroponic environment quality class (Great / Good / Normal / Bad / Need Attention), rain status, and water pH range (min/max input).

#### FR-LOG-03 — Sorting
- Sort any column ascending/descending.

#### FR-LOG-04 — Search
- Free-text search across Node ID field.

#### FR-LOG-05 — Export
- Export filtered/visible data to CSV and JSON formats via download button.

#### FR-LOG-06 — Record Count
- Show total record count for the active filter.

---

### 6.7 Dashboard — Project Information Page (`/dashboard/info`)

**Purpose:** Static informational page for project documentation and context.

#### FR-INFO-01 — Project Overview
- Display project name, version, description, and objectives — clearly framing the system as a **hydroponic garden environmental quality monitoring solution**.
- Include a brief primer on why each sensor parameter matters to hydroponic plant health (e.g., water pH impacts nutrient uptake, humidity affects transpiration and fungal risk).

#### FR-INFO-02 — System Architecture Diagram
- Embed a visual architecture diagram showing data flow from LoRa32 sensor nodes in the hydroponic garden through the Meshtastic mesh network, MQTT broker, backend, and dashboard.

#### FR-INFO-03 — Hardware Specifications
- Document LoRa32 board specs, sensor models, and communication parameters (LoRa frequency: 919 MHz per MY_919 region plan, spreading factor, bandwidth, channel: LongFast).

#### FR-INFO-04 — Sensor Descriptions
- Describe each sensor type with measurement ranges, units, and **hydroponic relevance**:
  - **Temperature:** ideal grow range (18–26 °C for most crops)
  - **Humidity:** ideal range (50–70 % RH), fungal risk threshold
  - **Air Quality (VOC/CO₂):** ventilation adequacy, plant respiration indicator
  - **Water pH:** optimal hydroponic range 5.5–6.5; nutrient lockout risk outside range
  - **Rain Sensor:** outdoor/greenhouse weather impact detection

#### FR-INFO-05 — ML Model Information
- Describe the LightGBM classifier: input features (all sensor values), output hydroponic quality classes (Great / Good / Normal / Bad / Need Attention), training dataset summary, and model performance metrics (accuracy, F1 score per class).

#### FR-INFO-06 — Data Transmission & Update Interval
- Document the sensor data reporting behavior:
  - Each LoRa32 node transmits a sensor data JSON payload **every 30 minutes** via the Meshtastic mesh network.
  - The dashboard data freshness indicator reflects this 30-minute interval — a node is considered **stale** if no reading has been received within the last 35 minutes (5-minute grace period for transmission delay).
  - The data log will accumulate up to **48 records per node per day** under normal operation.
  - Historical trend charts on the main monitoring page display up to the last 24 readings (12 hours) per node by default.

#### FR-INFO-07 — Team & Contact
- Display team member names/roles and contact information.

---

## 7. Non-Functional Requirements

### 7.1 Performance

| Requirement | Target |
|---|---|
| Dashboard data refresh latency | ≤ 5 seconds from MQTT message receipt |
| Map render time (cold load) | < 3 seconds on standard broadband |
| Data log query response time | < 2 seconds for up to 100,000 records |
| Backend MQTT message processing throughput | ≥ 50 messages/second |
| Sign in / register API response time | < 1 second under normal load |

### 7.2 Reliability

- Backend service must reconnect automatically to the MQTT broker on disconnection.
- Dashboard must gracefully handle missing/null sensor fields (display "N/A").
- Data log must retain records for a minimum of 90 days.

### 7.3 Scalability

- Architecture must support up to 50 LoRa32 nodes without redesign.
- Database schema must accommodate additional sensor fields without breaking existing queries.

### 7.4 Security

- All pages served over HTTPS (TLS 1.2+).
- Passwords stored as bcrypt hashes (minimum cost factor 12) — plaintext passwords never stored or logged.
- JWT tokens expire after 24 hours; frontend must handle token expiry gracefully.
- All protected API endpoints (`/api/nodes`, `/api/log`, `/api/summary`, WebSocket) require a valid JWT — unauthenticated requests return HTTP 401.
- Authentication endpoints (`/api/auth/login`, `/api/auth/register`) rate-limited (e.g., 10 requests/minute per IP) to prevent brute-force attacks.
- No raw database credentials or JWT secrets exposed to the frontend.

### 6.5 Usability

- Responsive layout supporting desktop (1280 px+) and tablet (768 px+) viewports.
- All time values displayed in local timezone with UTC offset shown.
- Color-blind-accessible color schemes for status indicators (use both color and iconography).

### 6.6 Browser Compatibility

- Support latest two major versions of Chrome, Firefox, Edge, and Safari.

---

## 7. Technology Stack (Recommended)

### 7.1 Backend

| Component | Recommended Technology |
|---|---|
| Language | Python 3.10+ |
| MQTT Client | `paho-mqtt` |
| Web Framework | FastAPI |
| Authentication | `python-jose` (JWT) + `passlib[bcrypt]` (password hashing) |
| ML Inference | LightGBM (`lightgbm` Python package) |
| WebSocket / Real-time push | FastAPI WebSocket or Server-Sent Events (SSE) |
| Task Queue (optional) | Celery + Redis |

### 7.2 Database

| Component | Recommended Technology |
|---|---|
| Primary database | PostgreSQL 15+ (sensor data + user accounts) |
| ORM | SQLAlchemy (async) |

### 7.3 Frontend

| Component | Recommended Technology |
|---|---|
| Framework | React 18+ (with Vite) |
| UI Component Library | shadcn/ui + Tailwind CSS |
| Routing | React Router v6 (with protected route wrappers) |
| Map Library | Leaflet.js + React-Leaflet |
| Charts / Graphs | Recharts or Chart.js |
| State Management | Zustand or React Query |
| Auth State | React Context or Zustand (store JWT + user info) |
| Real-time Data | WebSocket or SSE client |

### 7.4 Infrastructure

| Component | Technology | Hosting |
|---|---|---|
| Frontend | React 18+ (Vite, static build) | Vercel (Free Tier) |
| Backend API + MQTT Subscriber | FastAPI (Python) | Railway (Free Tier, Hobby plan) |
| Primary Database | PostgreSQL 15+ | Railway (Free Tier — 1 GB storage) |
| Time-series storage | PostgreSQL with TimescaleDB extension OR plain PostgreSQL with indexed timestamp | Railway (same instance) |
| MQTT Broker | Eclipse Mosquitto | Railway (Free Tier, separate service) OR HiveMQ Cloud Free (external, 10 connections / 10 GB/month) |
| Static Assets / CDN | Vercel Edge Network | Automatic with Vercel |

---

## 9. Page & Navigation Structure

```
Web App
│
├── / (Landing Page) ← PUBLIC
│   ├── Hero Section (project name, tagline, CTA buttons)
│   ├── Feature Highlights
│   ├── Monitored Parameters Overview
│   └── Footer
│
├── /register (Make Account Page) ← PUBLIC
│   └── Registration Form → on success → redirect to /signin
│
├── /signin (Sign In Page) ← PUBLIC
│   └── Login Form → on success → redirect to /dashboard
│
└── /dashboard/* (Protected — requires authentication)
    ├── /dashboard (Main Monitoring Page)
    │   ├── Summary Stats Bar
    │   ├── Node Cards Grid (live sensor data per node)
    │   └── Mini Trend Charts per Node
    │
    ├── /dashboard/map (Map Page)
    │   ├── Interactive Leaflet Map
    │   ├── Node Markers with Coverage Circles
    │   └── Node Detail Popups
    │
    ├── /dashboard/log (Data Log Page)
    │   ├── Filter Controls
    │   ├── Data Table (paginated, sortable)
    │   └── Export Buttons (CSV, JSON)
    │
    └── /dashboard/info (Project Information Page)
        ├── Project Overview
        ├── Architecture Diagram
        ├── Hardware & Sensor Specs
        ├── ML Model Details
        ├── Data Transmission Interval
        └── Team & Contact Info
```

---

## 9. Backend Service Architecture

### 9.1 MQTT Subscription & Ingestion Pipeline

**MQTT Connection Details:**

| Parameter | Value |
|---|---|
| Broker Host | `mqtt.meshtastic.org` |
| Port (unencrypted) | `1883` |
| Port (TLS) | `8883` |
| Topic | `msh/MY_919/2/json/LongFast/!043a62ec/Telemetry_App` |
| Authentication | Public broker — no credentials required |
| QoS Level | 0 (at most once) |

**Topic Anatomy Breakdown:**

```
msh / MY_919 / 2 / json / LongFast / !043a62ec / Telemetry_App
 │      │      │    │        │           │              │
 │      │      │    │        │           │              └─ Port type: Telemetry_App
 │      │      │    │        │           └─ Node ID: !043a62ec (originating LoRa32 node)
 │      │      │    │        └─ Channel name: LongFast
 │      │      │    └─ Encoding: json (decoded JSON payload)
 │      │      └─ Protocol version: 2
 │      └─ Region prefix: MY_919 (Malaysia 919 MHz frequency plan)
 └─ Meshtastic root prefix
```

**Wildcard subscription (for future multi-node expansion):**
```
msh/MY_919/2/json/LongFast/+/Telemetry_App
```
Using `+` in place of the node ID allows the backend to receive telemetry from all nodes on the same channel, extracting the originating node ID from the topic path.

```
MQTT Broker (mqtt.meshtastic.org)
    │ Topic: msh/MY_919/2/json/LongFast/!043a62ec/Telemetry_App
    ▼
MQTT Subscriber (paho-mqtt)
    │
    ▼
JSON Parser & Validator
    │  (validate schema, handle missing fields)
    ▼
LightGBM Inference Service
    │  (predict environment_quality from sensor features)
    ▼
Database Writer
    │  (write to PostgreSQL on Railway)
    ▼
WebSocket Broadcaster
    │  (push new record to all connected dashboard clients)
    ▼
REST API Layer (FastAPI)
    │  (serve historical data, node list, filtered log queries)
    ▼
Frontend Dashboard (Vercel)
```

### 9.2 LightGBM Classifier Integration

- Model loaded at service startup from a serialized `.txt` or `.pkl` file.
- Input feature vector constructed from: temperature, humidity, air_quality, water_ph, is_raining, rssi, snr.
- Output: predicted class label + per-class probability array.
- Model versioning: version tag stored alongside each prediction in the database.
- Reloading: support hot-reload of a new model file without service restart.

---

## 10. API Specification (Summary)

### REST Endpoints

| Method | Path | Auth Required | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | No | Register a new user account |
| `POST` | `/api/auth/login` | No | Authenticate and receive JWT token |
| `POST` | `/api/auth/logout` | Yes | Invalidate current session token |
| `GET` | `/api/auth/me` | Yes | Get current authenticated user info |
| `GET` | `/api/nodes` | Yes | List all registered nodes with latest readings |
| `GET` | `/api/nodes/{node_id}` | Yes | Get latest data for a specific node |
| `GET` | `/api/nodes/{node_id}/history` | Yes | Get time-series data for a node (with time range params) |
| `GET` | `/api/log` | Yes | Paginated data log (supports filter params) |
| `GET` | `/api/log/export` | Yes | Export filtered data (CSV or JSON) |
| `GET` | `/api/summary` | Yes | Aggregated summary statistics |
| `GET` | `/api/health` | No | Backend health check (MQTT status, DB status) |

### WebSocket

| Path | Description |
|---|---|
| `ws://host/ws/realtime` | Push new sensor records to connected clients in real-time |

---

## 11. Hosting Constraints & Free Tier Limits

### 11.1 Vercel (Frontend)

| Constraint | Free Tier Limit | Impact & Mitigation |
|---|---|---|
| Bandwidth | 100 GB/month | Sufficient for a low-traffic dashboard; minimize large asset bundles with code splitting |
| Custom domain | 1 free `.vercel.app` domain | Acceptable for project use; custom domain can be added at no cost |
| Serverless functions | 100 GB-hours/month | Not used — all API logic lives on Railway |
| Edge Network | Global CDN | Frontend assets served fast globally |

**Key action:** The React app must be a pure static SPA build. All data fetching targets the Railway API via `VITE_API_BASE_URL` set in Vercel project settings.

---

### 11.2 Railway (Backend + Database)

| Constraint | Free Tier Limit | Impact & Mitigation |
|---|---|---|
| Free credit | ~$5/month credit | Keep services lean; monitor usage in Railway dashboard |
| Service sleep | Services sleep on inactivity (free plan) | MQTT subscriber must be a dedicated worker — see below |
| PostgreSQL storage | 1 GB | Enforce auto-deletion of records older than 60 days via a scheduled job |
| PostgreSQL connections | 25 max | Use async connection pooling (pool size ≤ 10) |

**Recommended Railway service split:**

```
Railway Project
├── web      → FastAPI REST + WebSocket API (can tolerate cold starts)
├── worker   → MQTT subscriber + LightGBM inference + DB writer (must run 24/7)
└── database → PostgreSQL plugin (managed by Railway)
```

The `worker` service must remain active at all times. If Railway free tier sleep becomes a problem, upgrading to the Hobby plan ($5/month) eliminates sleep entirely.

---

### 11.3 MQTT Broker — Public Meshtastic Broker

The project uses the **public Meshtastic MQTT broker** (`mqtt.meshtastic.org`) — no self-hosting or third-party managed broker is needed, eliminating that infrastructure concern entirely.

| Parameter | Detail |
|---|---|
| Host | `mqtt.meshtastic.org` |
| Port | `1883` (plain) / `8883` (TLS recommended for Railway worker) |
| Auth | Public, no credentials required |
| Availability | Community-maintained; treat as best-effort (not SLA-guaranteed) |

**Considerations:**
- The public broker is shared infrastructure — do not publish sensitive data in plaintext.
- The Railway `worker` service should implement exponential-backoff reconnect in case the public broker is temporarily unreachable.
- Since the broker is public, any client can subscribe to the topic. Avoid embedding secrets in topic names or payloads.
- For production hardening (future), consider running a private MQTT bridge that mirrors only your node's topic to a private broker.

---

### 11.4 WebSocket on Vercel + Railway

Vercel hosts only static files — it cannot maintain persistent WebSocket connections. WebSocket connections go directly from the user's browser to Railway:

- Set `VITE_WS_URL=wss://your-app.up.railway.app/ws/realtime` in Vercel environment variables.
- Implement reconnect logic (exponential backoff) in the frontend for Railway cold starts.
- Fallback: if WebSocket is unavailable, poll the REST API every 5 seconds.

---

## 14. UI Wireframe Descriptions

### Landing Page (`/`)
- Full-width hero section: project logo top-left, two CTA buttons top-right ("Sign In" filled primary, "Make Account" outlined secondary). Large headline, subheadline, and a hero illustration/image centered.
- Feature highlights grid: 4-column icon cards for Monitor, Map, Log, and AI Classification.
- Parameters strip: horizontal row of sensor icons with labels (Temp, Humidity, Air Quality, pH, Rain, RSSI/SNR, Quality).
- Footer: project name, version, team name.

### Register Page (`/register`)
- Centered card layout with project logo at top.
- Form fields stacked vertically: Username, Password (with show/hide toggle), Confirm Password (with show/hide toggle).
- "Create Account" submit button (full width, primary style).
- "Already have an account? Sign In" link below the button.
- Inline validation errors appear beneath each field on blur or submit.
- Success state: green banner "Account created! Redirecting to sign in…" then auto-redirect.

### Sign In Page (`/signin`)
- Centered card layout with project logo at top.
- Form fields: Username, Password (with show/hide toggle).
- "Sign In" submit button (full width, primary style) with loading spinner on submission.
- "Don't have an account? Make Account" link below the button.
- Error state: red banner "Invalid username or password" on failed login.

### Main Monitoring Page (`/dashboard`)
- Top nav bar: project logo (left), nav links (Monitor / Map / Log / Info), user display name + sign-out button (right), MQTT connection status dot (far right).
- Summary strip: active nodes count, avg temperature, avg humidity, average pH with color indicator, overall quality badge.
- Node cards grid (2–4 columns responsive): each card shows node name/ID, colored status dot, last seen time, sensor value rows (temperature, humidity, air quality, water pH with range warning, rain icon), RSSI/SNR bar, environment quality badge, and mini sparkline chart.

### Map Page (`/dashboard/map`)
- Same top nav bar as dashboard pages with sign-out button.
- Full-width map with sidebar panel listing all nodes.
- Map shows node pins and LoRa range circles; floating toggle for coverage circles.

### Data Log Page (`/dashboard/log`)
- Same top nav bar.
- Filter bar at top: node selector, date range picker, quality filter (Great/Good/Normal/Bad/Need Attention), rain filter, pH range, search box, Export CSV/JSON buttons.
- Data table below with row striping, pH out-of-range highlighting, fixed header, pagination controls.

### Project Info Page (`/dashboard/info`)
- Same top nav bar.
- Single-scroll page with collapsible accordion sections and embedded architecture SVG diagram.

---

## 14. Milestones & Phased Delivery

### Phase 1 — Backend Foundation (Weeks 1–2)
- MQTT subscriber connected to Meshtastic broker.
- JSON payload parsing and database write pipeline.
- REST API for node list and log query.
- LightGBM model inference integrated.
- User authentication API: `POST /api/auth/register`, `POST /api/auth/login`, JWT issuance and validation middleware.
- PostgreSQL schema: `users` table (`user_id`, `username`, `password_hash`, `created_at`, `last_login_at`, `is_active`) + `sensor_readings` table.

### Phase 2 — Auth Frontend + Landing Page (Week 3)
- Landing page (`/`) with hero section, CTA buttons, feature highlights, and parameters overview.
- Register page (`/register`) with form validation and success redirect to `/signin`.
- Sign In page (`/signin`) with JWT storage and redirect to `/dashboard`.
- Protected route wrapper — unauthenticated access to `/dashboard/*` redirects to `/signin`.
- Signed-in nav bar with user display name and sign-out button.

### Phase 3 — Dashboard Core (Week 4)
- Main monitoring page with live node cards and WebSocket updates.
- Data log page with filtering, sorting, and CSV export.

### Phase 4 — Map & Visualization (Week 5)
- Interactive map with node markers, coverage circles, and popups.
- Mini sparkline trend charts on node cards with pH reference band.

### Phase 5 — Polish & Info Page (Week 6)
- Project information page.
- Responsive layout tuning for all pages (landing, auth, dashboard).
- UI/UX review, accessibility pass (color + icon indicators).
- Security hardening (HTTPS, JWT secret rotation, rate limiting on auth endpoints).

### Phase 6 — Testing & Deployment (Week 7)
- End-to-end integration testing with real LoRa32 nodes.
- Auth flow testing (registration, login, session expiry, protected routes).
- Deploy frontend to Vercel via GitHub integration (auto-deploy on push to `main`).
- Deploy FastAPI backend and PostgreSQL to Railway via GitHub integration.
- Configure environment variables (MQTT broker URL + topic, DB connection URL, JWT secret) in Railway and Vercel dashboards. Note: `mqtt.meshtastic.org` requires no credentials — store only broker host, port, and topic string.
- Set up CORS on FastAPI to allow requests from the Vercel frontend domain.
- Documentation and README finalization.

---

## 15. Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Meshtastic MQTT payload schema changes between firmware versions | Medium | High | Abstract parser layer; validate schema on ingestion with version checks |
| GPS position not available on all nodes | High | Medium | Make latitude/longitude optional; show "position unknown" on map |
| LightGBM model accuracy insufficient for target environment | Medium | High | Collect more labeled training data; expose confidence score so low-confidence predictions are visually distinguished |
| Public Meshtastic broker (`mqtt.meshtastic.org`) temporarily unreachable | Medium | High | Implement exponential-backoff reconnect in the Railway worker; cache last-known values in DB so dashboard still shows data during outage |
| Public broker topic is readable by anyone (no auth) | Medium | Medium | Do not embed sensitive data in payloads; use node IDs rather than real location names in topic paths |
| LoRa node goes offline silently between 30-min transmissions | High | Low | Implement stale detection (no reading within 35 minutes); flag node visually on dashboard |
| 30-minute interval causes delayed detection of sudden parameter spikes | Medium | Medium | Dashboard clearly shows "last updated" timestamp per node so growers know data age; future v1.1 may add configurable alert thresholds |
| Railway free service sleeps and drops MQTT subscription | High | High | Deploy MQTT subscriber as a dedicated `worker` service; monitor Railway usage; upgrade to Hobby plan ($5/mo) if needed |
| Railway free PostgreSQL storage fills up (1 GB cap) | Medium | High | At 48 records/node/day, 1 GB supports ~2 years for a single node; enforce 90-day retention policy as precaution |
| Vercel cold start latency on first page load | Low | Low | Static SPA on Vercel CDN has no cold start; Railway API cold starts mitigated by WebSocket reconnect logic |

---

## 16. Glossary

| Term | Definition |
|---|---|
| Hydroponics | Method of growing plants using nutrient-rich water solutions instead of soil |
| Nutrient Lockout | Condition where plants cannot absorb nutrients due to incorrect pH levels |
| LoRa | Long Range radio modulation technology for low-power wide-area communication |
| LoRa32 | ESP32-based microcontroller board with integrated LoRa radio module |
| Meshtastic | Open-source firmware for LoRa devices providing encrypted mesh networking |
| MQTT | Message Queuing Telemetry Transport — lightweight pub/sub messaging protocol |
| RSSI | Received Signal Strength Indicator — measures radio signal power level in dBm |
| SNR | Signal-to-Noise Ratio — measures signal quality relative to background noise in dB |
| LightGBM | Light Gradient Boosting Machine — gradient boosting ML framework optimized for speed and low memory usage |
| pH | Measure of acidity/alkalinity of a solution (scale 0–14; 7 = neutral; optimal hydroponic range: 5.5–6.5) |
| VOC | Volatile Organic Compound — gases emitted by plants and materials, monitored as part of air quality |
| OTA | Over-The-Air firmware update mechanism |

---

*End of Document — PRD v1.0*
