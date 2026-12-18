# Trainova client

React + Vite front end of Trainova. See the [main README](../README.md) for the full project,
setup, environment variables and deployment.

```sh
npm install
npm run dev      # http://localhost:5173, forwards /api to the API on http://localhost:5000
npm run build    # production build in dist/
```

For a production build that talks to a deployed API, set `VITE_API_URL` (see `.env.example`).
