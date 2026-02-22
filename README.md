# Inventory Backend

Simple warehouse inventory management REST API built with NestJS and MongoDB.

## Features

- View, add, update, delete inventory items
- Mongoose schema with validation and unique SKU
- Dockerized with compose for easy development

## Getting Started

### Prerequisites

- Docker & Docker Compose (optional for local non-containerized work)
- Node.js 22 and npm for development

### Running in Docker

```bash
# from repository root in inventory-backend folder
docker-compose up --build
```

API will be available at http://localhost:3000
MongoDB at mongodb://localhost:27017/inventory

Stop the stack:

```bash
docker-compose down
```

### Running Locally

```bash
npm install
npm run start:dev
```

Configure `DB_URI` and `PORT` via environment variables if needed.

## API Endpoints

| Method | Path          | Description                |
|--------|---------------|----------------------------|
| GET    | /items        | List all items             |
| GET    | /items/:id    | Get a single item          |
| POST   | /items        | Create new item            |
| PUT    | /items/:id    | Update existing item       |
| DELETE | /items/:id    | Remove an item (204)       |

Payloads must be JSON and meet DTO validation (name, sku, quantity>=0, price>=0).

## Environment Variables

- `DB_URI` – MongoDB connection string (default: mongodb://localhost/inventory)
- `DB_PORT` – MongoDB connection port (default: 27017)
- `DB_NAME` – Mongo database name "inventory"
- `PORT` – port for API (default: 3000)
- `JWT_SECRET` – secret key of jwt
- `JWT_EXPIRES_IN` – life time of jwt (default: 1h)
- `PORT` – port for API (default: 3000)
- `REDIS_HOST` – Redis host (default: localhost)
- `REDIS_PORT` – Redis port (default: 6379)
- `REDIS_TTL` – cache TTL in seconds (default: 60)

## Development Notes

- Uses class-validator in DTOs
- Global validation pipe enabled in `main.ts`
- Clean architecture: controller->service->schema
- Error handling with NotFoundException

---
