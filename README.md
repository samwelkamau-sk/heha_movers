# SmartMove

SmartMove is a full-stack moving logistics platform that connects clients with verified movers. Clients can request quotes, manage inventory, track moves in real time, and message their movers. Movers manage jobs, share live location, and communicate with clients.

---

## Features

- **Client onboarding & auth** — register, log in, manage profile
- **Mover marketplace** — browse verified movers, view ratings and coverage
- **Quote estimator** — enter pickup/drop-off, select home size, see live route and quote
- **Booking flow** — create moves, message movers, track status
- **Inventory checklist** — room-by-room packing tracker
- **Live move tracking** — client sees driver location and ETA in real time
- **Driver job board** — movers see pending/in-progress/completed jobs
- **Messaging** — per-booking conversations between clients and movers
- **Admin analytics** — platform-wide booking and activity stats

---

## Tech Stack

### Backend
- Python 3.13
- Flask
- SQLAlchemy + Flask-Migrate
- Flask-JWT-Extended
- Flask-Bcrypt
- Flask-CORS
- Flask-Limiter
- OpenStreetMap Nominatim + OSRM (geocoding and routing)

### Frontend
- React 19
- React Router DOM 7
- Vite
- Axios
- Leaflet + React Leaflet
- Recharts

---

## Project Structure

```
SmartMove/
├── backend/
│   ├── app/
│   │   ├── __init__.py          # App factory, middleware, error handlers
│   │   ├── config.py            # Development / production / testing configs
│   │   ├── extensions.py        # Flask extensions (db, jwt, bcrypt, cors, migrate)
│   │   ├── analytics/
│   │   │   └── routes.py        # Admin analytics endpoints
│   │   ├── bookings/
│   │   │   └── routes.py        # Booking CRUD, distance, driver location
│   │   ├── inventory/
│   │   │   └── routes.py        # Inventory items per booking
│   │   ├── maps/
│   │   │   ├── routes.py        # Geocode, route, movers-nearby, places search
│   │   │   └── service.py       # Nominatim + OSRM integration
│   │   ├── messages/
│   │   │   ├── __init__.py
│   │   │   └── routes.py        # Booking conversations, send message
│   │   ├── models/
│   │   │   ├── booking.py
│   │   │   ├── inventory.py
│   │   │   ├── message.py
│   │   │   └── mover.py
│   │   ├── movers/
│   │   │   └── routes.py        # Mover catalog, quote calculator
│   │   ├── seed.py              # Demo data seeding
│   │   └── users/
│   │       ├── model.py
│   │       └── routes.py        # Register, login, profile
│   ├── migrations/              # Alembic migrations
│   ├── Pipfile
│   ├── run.py                   # Development entrypoint
│   ├── wsgi.py                  # Production WSGI entrypoint
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js        # Axios instance + JWT interceptor
│   │   ├── components/
│   │   │   ├── BottomNav.jsx
│   │   │   ├── Icon.jsx
│   │   │   ├── OpenStreetMap.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Auth state provider
│   │   └── pages/
│   │       ├── AdminAnalytics.jsx
│   │       ├── ClientLogin.jsx
│   │       ├── ClientProfile.jsx
│   │       ├── ClientRegister.jsx
│   │       ├── Dashboard.jsx
│   │       ├── InventoryChecklist.jsx
│   │       ├── LandingPage.jsx
│   │       ├── LiveMoveTracking.jsx
│   │       ├── Messages.jsx
│   │       ├── MoverJobBoard.jsx
│   │       ├── MoverMarketplace.jsx
│   │       ├── PartnerLogin.jsx
│   │       ├── ProfileCoverage.jsx
│   │       ├── QuoteEstimator.jsx
│   │       └── ...
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── build.sh
├── Dockerfile
├── Procfile
└── README.md
```

---

## Getting Started

### Prerequisites

- Python 3.13+
- Node.js 18+
- PostgreSQL (recommended for production) or SQLite (default for local dev)
- Gunicorn (production only)

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r <(pipenv lock -r)  # or: pip install flask flask-sqlalchemy ...

# Copy environment variables
cp .env.example .env

# Run database migrations
flask db upgrade

# Seed demo data (optional)
python -c "from app.seed import seed_all; seed_all()"

# Start development server
python run.py
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

### Environment Variables

See `backend/.env.example` for the full list. Key variables:

| Variable | Description | Required |
|----------|-------------|----------|
| `SECRET_KEY` | Flask secret key | Yes (production) |
| `JWT_SECRET_KEY` | JWT signing secret | Yes (production) |
| `DATABASE_URL` | Database URI | No (defaults to SQLite) |
| `CORS_ORIGINS` | Comma-separated allowed origins | Yes (production) |
| `LOG_LEVEL` | Logging level (INFO, DEBUG, etc.) | No |
| `NOMINATIM_USER_AGENT` | OSM Nominatim user agent | No |

---

## API Reference

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login, returns JWT |
| GET | `/auth/me` | Get current user |
| PATCH | `/auth/me` | Update current user profile |

### Bookings

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/bookings/` | Create booking |
| GET | `/bookings/` | List user's bookings |
| GET | `/bookings/<id>` | Get single booking |
| PATCH | `/bookings/<id>` | Update booking status/date |
| PATCH | `/bookings/<id>/location` | Update driver GPS location |
| GET | `/bookings/<id>/location` | Get driver GPS location |
| GET | `/bookings/<id>/distance` | Calculate route distance |

### Movers

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/movers/` | List all active movers |
| POST | `/movers/quote` | Calculate quote for a mover |
| GET | `/movers/<id>` | Get mover details |
| GET | `/movers/<id>/jobs` | Get jobs for a mover |

### Messages

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/messages/` | List conversations |
| GET | `/messages/bookings/<id>` | Get conversation for booking |
| POST | `/messages/bookings/<id>` | Send message |

### Maps

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/maps/geocode` | Geocode an address |
| GET | `/maps/route` | Get driving route between coords |
| GET | `/maps/movers-nearby` | Find movers within radius |
| POST | `/api/places/search` | Search places (Serper) |

### Inventory

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/inventory/bookings/<id>` | Get items for booking |
| POST | `/inventory/` | Add inventory item |
| PATCH | `/inventory/<id>` | Update item |
| DELETE | `/inventory/<id>` | Delete item |

---

## Production Deployment

### Using Gunicorn

```bash
cd backend
gunicorn -w 4 -b 0.0.0.0:5000 wsgi:app
```

### Using Docker

```bash
docker build -t smartmove .
docker run -p 5000:5000 --env-file backend/.env smartmove
```

### Using Heroku / Render

The `Procfile` is already configured:

```
web: gunicorn -w 4 -b 0.0.0.0:$PORT wsgi:app
```

Set environment variables in your hosting platform's dashboard. Ensure `DATABASE_URL` points to a managed PostgreSQL database.

---

## Development Notes

- The app uses Flask blueprints for modular route organization
- JWT tokens are stored in `localStorage` on the frontend
- The frontend dev server proxies API requests to the backend
- Database migrations are managed by Alembic (`flask db migrate`, `flask db upgrade`)
- Demo data can be seeded with `python -c "from app.seed import seed_all; seed_all()"`

---

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Client | `client@demo.com` | `password123` |
| Mover | `mover@demo.com` | `password123` |
| Admin | `admin@demo.com` | `password123` |
