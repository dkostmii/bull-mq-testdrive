# BullMQ Testdrive

A demonstration project for **BullMQ**, a Redis-based message queue for Node.js. This project includes an Express API (Producer) to trigger jobs and a separate Worker to process them with simulated latency.

## Features

- **Producer API:** Trigger jobs via HTTP POST and check status via HTTP GET.
- **Worker:** Process jobs with a simulated 5-second delay to demonstrate background processing.
- **Bull-board:** A visual dashboard to monitor and manage jobs, integrated via Docker.
- **TypeScript:** Implementation using `tsx` for high performance and compatibility with modern Node.js versions.

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later recommended)
- [Yarn](https://yarnpkg.com/) (v4+)
- [Docker](https://www.docker.com/) and Docker Compose

## Installation

1. **Clone and Install Dependencies:**
   ```bash
   yarn install
   ```

2. **Start Redis and Bull-board:**
   ```bash
   docker compose up -d
   ```
   *Note: Redis will be available on port `6019` (mapped from `6379`) as per `compose.yml`.*

## Running the Application

For the best experience, run the Producer and Worker in separate terminal windows:

### 1. Start the Worker
Processes jobs from the queue.
```bash
yarn dev:worker
```

### 2. Start the Producer API
Triggers jobs and provides status updates.
```bash
yarn dev:producer
```
The API will be available at `http://localhost:3000`.
- **Swagger Documentation:** [http://localhost:3000/api-docs](http://localhost:3000/api-docs)

## API Usage

The API accepts a job configuration object to demonstrate various BullMQ features:

```json
{
  "id": "job_123",           // Optional: Custom job ID
  "name": "send-email",      // Required: Job name/type
  "data": {                  // Required: Job payload
    "to": "user@mail.com",
    "subject": "Welcome!",
    "shouldFail": false      // Set to true to test retries
  },
  "priority": 1,             // Optional: Lower is higher priority
  "attempts": 3,             // Optional: Number of retries on failure
  "delay": 5000              // Optional: Delay in milliseconds
}
```

### Examples

#### 1. Trigger a Delayed Job (5s)
```bash
curl -X POST http://localhost:3000/jobs \
     -H "Content-Type: application/json" \
     -d '{
       "id": "delayed_1",
       "name": "send-email",
       "data": {"to": "user@mail.com", "subject": "Welcome!"},
       "delay": 5000
     }'
```

#### 2. Trigger a Job with Retries and Failure
```bash
curl -X POST http://localhost:3000/jobs \
     -H "Content-Type: application/json" \
     -d '{
       "id": "retry_test",
       "name": "send-email",
       "data": {"to": "user@mail.com", "shouldFail": true},
       "attempts": 3
     }'
```
*Observe the exponential backoff in Bull-board!*

#### 3. Check Job Status
```bash
curl http://localhost:3000/jobs/status/retry_test
```

### Job Scheduler (Repeatable Jobs)

#### Upsert a Scheduler (Every minute)
**POST** `/scheduler`
```bash
curl -X POST http://localhost:3000/scheduler \
     -H "Content-Type: application/json" \
     -d '{
       "name": "minute-logger",
       "cron": "* * * * *",
       "data": {"message": "Ticking every minute"}
     }'
```

#### List All Schedulers
**GET** `/schedulers`
```bash
curl http://localhost:3000/schedulers
```

#### Remove a Scheduler
**DELETE** `/scheduler/:name`
```bash
curl -X DELETE http://localhost:3000/scheduler/minute-logger
```

## Monitoring

You can visualize the queue and jobs using **Bull-board**:

- **URL:** [http://localhost:3014](http://localhost:3014)
- **Username:** `admin`
- **Password:** `adminpassword`

## Project Structure

- `src/producer.ts`: Express server that adds jobs to the queue.
- `src/worker.ts`: Worker process that executes the jobs.
- `src/queue.ts`: BullMQ Queue definition.
- `src/connection.ts`: Shared Redis connection configuration.
- `compose.yml`: Docker configuration for Redis and Bull-board.
