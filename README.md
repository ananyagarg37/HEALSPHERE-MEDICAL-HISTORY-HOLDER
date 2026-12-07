# HealSphere

HealSphere is a patient-controlled medical history vault with a React client and an Express API.

## Requirements

- Node.js
- npm

## Setup

1. Install dependencies from the project root:

   ```sh
   npm run install:all
   ```

2. Copy `server/.env.example` to `server/.env` and set your own `JWT_SECRET` and 64-character hexadecimal `DATA_ENCRYPTION_KEY`. Set `MONGODB_URI` to your MongoDB connection string when using MongoDB; it can be left blank for local development.

3. Start the API and web client:

   ```sh
   npm run dev
   ```

The client runs at `http://localhost:5173` and the API at `http://localhost:5000`.

## Production build

```sh
npm run build
```

Do not commit `.env` files or local vault data. The repository ignores those files so credentials and medical records remain local.
