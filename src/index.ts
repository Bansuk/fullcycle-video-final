import 'reflect-metadata';
import { createApp } from './http/app';
import { RabbitMQProducer } from './shared/infra/messaging/rabbitmq-producer';

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
const RABBITMQ_URL = process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672';

async function bootstrap(): Promise<void> {
  let eventPublisher: RabbitMQProducer | undefined;

  try {
    eventPublisher = new RabbitMQProducer(RABBITMQ_URL);
    await eventPublisher.connect();
    console.log('Connected to RabbitMQ');
  } catch (err) {
    console.warn('RabbitMQ not available, events will not be published:', (err as Error).message);
    eventPublisher = undefined;
  }

  const app = createApp(eventPublisher);
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  process.on('SIGTERM', async () => {
    await eventPublisher?.close();
    process.exit(0);
  });
}

bootstrap().catch(console.error);
