# FinAura

A full-stack personal finance tracker that helps you log expenses, monitor savings goals, and see where your money goes with expense categorization powered by an LLM through a dedicated microservice.

**Live at:** [***FinAura***](https://finaura-app.vercel.app/)

## Features

- JWT-based authentication (signup, login, demo account)
- Expense tracking - add, edit, delete, and filter by date/category
- Automatic expense categorization via a Groq LLM, processed asynchronously through a separate microservice
- Realtime-feeling UI updates (self-terminating polling) - no manual refresh needed once categorization completes
- Dashboard with monthly spend breakdown and cumulative savings-goal progress
- Responsive design with a custom design-token-based UI system (dark theme, toast notifications)

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS v4
- **Database:** MongoDB (via Mongoose)
- **Auth:** JWT
- **Notifications:** sonner
- **Icons:** lucide-react
- **Queue:** Redis (ioredis) which pushes categorization jobs to [***finaura-service***](https://github.com/pushkarbanjare/finaura-service)
- **Deployment:** Vercel

## Architecture

FinAura is the producer side of a two-service system:

1. User adds/edits an expense, FinAura saves it to MongoDB with `status: PENDING` and pushes a job to a Redis queue.
2. [***finaura-service***](https://github.com/pushkarbanjare/finaura-service) (a separate Spring Boot microservice) consumes the job, calls a Groq LLM to determine the correct category, and writes the result back to MongoDB with `status: COMPLETED`.
3. FinAura's UI polls in the background only while an expense is still pending, and updates automatically once the category resolves hence not requiring page to refresh.

## Getting Started

```bash
git clone https://github.com/pushkarbanjare/finaura.git
cd finaura
npm install
```

Create a `.env.local` file with:
```
MONGODB_URI=
JWT_SECRET=
REDIS_HOST=
REDIS_PORT=
REDIS_PASSWORD=
```

Then run:
```bash
npm run dev
```

**Note:** expense categorization requires [***finaura-service***](https://github.com/pushkarbanjare/finaura-service) to also be running and pointed at the same Redis instance.

## Related

[***finaura-service***](https://github.com/pushkarbanjare/finaura-service): the Java/Spring Boot microservice that handles LLM-based expense categorization for this app.