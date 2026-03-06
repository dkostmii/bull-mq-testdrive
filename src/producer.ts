import express, { Request, Response } from 'express';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import { testQueue } from './queue';

const app = express();
const port = 3000;

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'BullMQ Testdrive API',
      version: '1.0.0',
      description: 'API for triggering and monitoring BullMQ jobs',
    },
    servers: [
      {
        url: `http://localhost:${port}`,
      },
    ],
  },
  apis: ['./src/producer.ts'], // Path to the API docs
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use(express.json());

/**
 * @openapi
 * /jobs:
 *   post:
 *     summary: Trigger a new BullMQ job
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - data
 *             properties:
 *               id:
 *                 type: string
 *                 example: job_123
 *               name:
 *                 type: string
 *                 example: send-email
 *               data:
 *                 type: object
 *                 properties:
 *                   to:
 *                     type: string
 *                     example: user@mail.com
 *                   subject:
 *                     type: string
 *                     example: Welcome!
 *                   shouldFail:
 *                     type: boolean
 *                     example: false
 *               priority:
 *                 type: integer
 *                 example: 1
 *               attempts:
 *                 type: integer
 *                 example: 3
 *               delay:
 *                 type: integer
 *                 example: 5000
 *     responses:
 *       200:
 *         description: Job created successfully
 *       400:
 *         description: Invalid request data
 */
app.post('/jobs', async (req: Request, res: Response) => {
  const { id, name, data, priority, attempts, delay } = req.body;
  
  if (!data || !name) {
    return res.status(400).json({ error: 'Job data and name are required' });
  }

  try {
    const job = await testQueue.add(name, data, {
      jobId: id,
      priority: priority,
      attempts: attempts || 1,
      delay: delay || 0,
      backoff: {
        type: 'exponential',
        delay: 1000,
      },
    });
    res.json({ 
      id: job.id, 
      name: job.name, 
      data: job.data,
      opts: job.opts
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @openapi
 * /jobs/status/{id}:
 *   get:
 *     summary: Get status of a specific job
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Job status retrieved successfully
 *       404:
 *         description: Job not found
 */
app.get('/jobs/status/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const job = await testQueue.getJob(id);
  
  if (!job) {
    return res.status(404).json({ error: 'Job not found' });
  }

  const state = await job.getState();
  const progress = job.progress;
  const reason = job.failedReason;

  res.json({ id, state, progress, reason, data: job.data, returnvalue: job.returnvalue });
});

app.listen(port, () => {
  console.log(`Producer API listening at http://localhost:${port}`);
  console.log(`Swagger docs available at http://localhost:${port}/api-docs`);
});