# NeuroChat

NeuroChat is a web-only mental health screening application built with the MERN stack: MongoDB, Express, React, and Node.js. The React/Vite client lives in `frontend/`; the Express API and MongoDB model live in `backend/`.

## Run locally

1. Install Node.js and start a local MongoDB server, or provide a MongoDB Atlas connection string.
2. Copy `.env.example` to `.env` and set `MONGODB_URI`.
3. Install dependencies with `npm install`, `npm --prefix backend install`, and `npm --prefix frontend install`.
4. Run `npm run dev` to start the API on port 8001 and the web client on port 5173.

If MongoDB is unavailable, the API still starts in temporary in-memory mode so the web app can be used. Assessment history in this mode is cleared when the API stops. To keep history between runs, start MongoDB or set `MONGODB_URI` to a reachable MongoDB Atlas database.

For a production build, run `npm run build` and then `npm start`. Express serves the built React application and API from port 8000.

The screening experience is informational and is not a diagnosis. If you may be in immediate danger, contact local emergency services.
