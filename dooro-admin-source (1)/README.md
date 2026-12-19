# Dooro Admin (React)

Vite + React 18 + React Router + Axios + Tailwind v4.

## Run

```bash
npm install
cp .env.example .env     # API url set karo (default: http://127.0.0.1:8000/api)
npm run dev              # http://localhost:5173
npm run build            # production build -> dist/
```

## Pages

- `/login`   : admin sign in (token localStorage / "Remember me" off to sessionStorage)
- `/`        : dashboard (stats, status breakdown, recent claims & policies)
- `/users`, `/users/new`, `/users/:id/edit`
- `/policies`, `/policies/new`, `/policies/:id/edit`
- `/claims`, `/claims/:id/edit` (claims mobile app se aate hain, admin sirf edit/delete karta hai)

List pages: search, column sort, filters, pagination. State URL me rehti hai (`?q=&page=&sort=`).
