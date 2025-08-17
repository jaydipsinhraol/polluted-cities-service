# City Pollution API

A NestJS-based REST API to fetch, normalize, deduplicate, enrich, and paginate city pollution data with Wikipedia descriptions.

---

## Features

- Fetches pollution data by country with pagination support.
- Normalizes city names and removes invalid entries.
- Deduplicates cities, keeping the highest pollution value.
- Enriches city data with Wikipedia descriptions (with caching).
- Swagger API documentation included.

---

## Installation

### Prerequisites

- Node.js (v22 or later recommended)
- npm (comes with Node.js)
- Internet access for Wikipedia API

### Steps

1. Clone the repository:

   ```
   git clone git@github.com:jaydipsinhraol/polluted-cities-service.git
   cd polluted-cities-service
   ```

2. Install dependencies:

   ```
   npm install
   ```

3. Create `.env` file and configure environment variables:

   ```
   cp .env.example .env
   ```

4. Run the application in development mode:

   ```
   npm run start:dev
   ```

The server will start at `http://localhost:3000` by default.

---

## API Documentation (Swagger)

After running the app, access the Swagger UI for API docs and testing:

http://localhost:3000/api-docs

Swagger will show all available endpoints, request parameters (e.g., pagination: `page`, `limit`, `country`), and response schemas.

---

## Notes

- Pagination `total` is based on upstream API metadata when available for accuracy.
- City names are normalized preserving polish characters and common punctuation.
- Missing Wikipedia descriptions are handled gracefully and cached.
