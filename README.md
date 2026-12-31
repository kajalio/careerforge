# CareerForge

CareerForge is a full-stack career and placement management platform built with React, TypeScript, Spring Boot, PostgreSQL, JPA, and JWT.

## Features

- JWT registration and login
- Kanban application tracker with six career stages
- Application CRUD, deadlines, recruiter details, and notes
- Career dashboard and application analytics
- PDF resume analysis with skill matching and ATS recommendations
- Interview scheduling and preparation prompt bank
- Dockerized PostgreSQL, backend, and frontend

## Run locally

### With Docker

```bash
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend: http://localhost:8080
- API health: http://localhost:8080/actuator/health
- Demo account: `demo@careerforge.app` / `password`

### Development mode

```bash
# Backend (H2 by default)
cd backend
mvn spring-boot:run

# Frontend
cd frontend
npm install
npm run dev
```

The demo account is seeded automatically on first startup.

## PostgreSQL

Use the `postgres` Spring profile:

```bash
cd backend
SPRING_PROFILES_ACTIVE=postgres \
DB_HOST=localhost DB_PORT=5432 DB_NAME=careerforge \
DB_USER=careerforge DB_PASSWORD=careerforge \
mvn spring-boot:run
```

## Environment

| Variable | Purpose |
|---|---|
| `OPENAI_API_KEY` | Optional real OpenAI integration key |
| `OPENAI_API_URL` | OpenAI-compatible chat completions endpoint |
| `OPENAI_MODEL` | Model name |
| `CAREERFORGE_JWT_SECRET` | Production JWT signing secret |

## API overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET|POST /api/applications`
- `PUT|DELETE /api/applications/{id}`
- `PATCH /api/applications/{id}/status`
- `GET /api/applications/{id}/history`
- `POST /api/applications/{id}/delete`
- `GET /api/dashboard`
- `GET|POST /api/interviews`
- `POST /api/ai/analyze`
- `POST /api/ai/resume/analyze`
- `POST /api/ai/assistant`

## Production checklist

1. Set a strong `CAREERFORGE_JWT_SECRET` value of at least 32 bytes.
2. Set `SPRING_PROFILES_ACTIVE=postgres` and configure database secrets.
3. Set `OPENAI_API_KEY`, `OPENAI_API_URL`, and `OPENAI_MODEL` for real AI responses.
4. Use HTTPS and restrict CORS origins before public deployment.
5. Use an external object store or encrypted volume for uploaded resume files.
6. Configure scheduled backups for PostgreSQL.
7. Run CI and inspect all health checks before deployment.

## Deploy with Render

The repository includes [render.yaml](/workspaces/careerforge/render.yaml) for Blueprint deployment.

1. In Render, select **New → Blueprint**.
2. Connect `kajalio/careerforge`.
3. Apply the blueprint. It creates PostgreSQL, a Docker backend service, and a static frontend service.
4. Set `CAREERFORGE_ALLOWED_ORIGINS` on the backend to the exact frontend URL.
5. Set `VITE_API_URL` on the frontend to the exact backend URL, including `https://`.
6. Redeploy both services.
7. Open `https://<backend-url>/actuator/health`, then open the frontend.
