# Eco Shop Backend (Node.js + Express + MongoDB)

## Setup

1. Install Node.js 18+ and MongoDB (local or Atlas).
2. Create a `.env` in `server/` based on `env.example.txt`:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/eco_shop
NODE_ENV=development
```

3. Install dependencies:

```
npm install
```

4. Run dev server:

```
npm run dev
```

5. Seed products (optional):

```
curl -X POST http://localhost:5000/api/products/seed
```

## API
- GET `/api/health`
- GET `/api/products`
- POST `/api/products` { name, price, image }
- POST `/api/products/seed`

Frontend uses `api.js` with `API_BASE = http://localhost:5000/api`. 


