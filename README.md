# ACK Nkoroi Parish website

The site uses React/Vite for its public pages, an Express API, and PostgreSQL for events, gallery records, and staff sessions. Event status is calculated from its end date: an event appears under **Upcoming** until it ends, then moves to **Past** automatically. Poster and gallery image files are stored in the API's `uploads/` directory; SQL stores their URLs.

## Run locally

Requirements: Node.js 20.19+ (or 22.12+), npm, and Docker Compose.

1. Copy `.env.example` to `.env`. Replace the database password and set a private admin email and password (at least 12 characters). Keep `.env` private.
2. Start PostgreSQL: `docker compose up -d database`
3. Install packages: `npm install`
4. Create or reset the staff account: `npm run admin:create`
5. In one terminal, start the API: `npm run dev:api`
6. In another terminal, start the website: `npm run dev`
7. Open the Vite URL (usually `http://localhost:5173`) and use **Staff sign in** in the footer, or open `/admin`.

The API creates the database tables on startup. The admin setup command creates or resets the account specified in `.env`; do not share that file or use the example credentials on a public server.

## Managing content

- At `/admin`, staff can add, edit, or delete events, including their dates, location, description, and poster.
- Event end dates determine whether an event is listed as upcoming or past. Past events are retained until a staff member deletes them.
- The Gallery tab adds and removes photos shown by the home-page slideshow. Photos must be JPEG, PNG, or WebP and no larger than 8 MB.
- When no managed gallery photos are available, the homepage keeps using the photos bundled with the site.
- The public `/events` page has separate Upcoming and Past views.

## Deploy to Render

The included `render.yaml` deploys the built React site and Express API as one same-origin web service, provisions PostgreSQL, and mounts persistent storage for uploaded posters and gallery photos. In Render, create a new Blueprint from this repository and provide a private `ADMIN_EMAIL` and `ADMIN_PASSWORD` when prompted. The configured web plan and persistent disk are paid resources; review Render's current pricing before deploying.

After the first deploy, open the service's Shell and run `npm run admin:create` once to create the staff account. The same command resets that account's password if run again with the same email. Then open the service URL and sign in at `/admin`.

## Other deployment notes

PostgreSQL and uploaded image files both need backups: SQL records contain image paths, not the image data itself. The Render setup serves the frontend and API on the same origin. If you deploy the frontend and API separately elsewhere, configure `FRONTEND_ORIGINS` and set `VITE_API_URL` to the API URL ending in `/api`; use a same-site setup so the secure, HTTP-only staff session cookie works reliably. The included Docker Compose file is for a local PostgreSQL database, not a production hosting setup.
