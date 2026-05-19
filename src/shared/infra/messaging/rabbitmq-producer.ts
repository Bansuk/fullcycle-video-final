import amqp, { ChannelModel, Channel } from 'amqplib';
import { IDomainEvent, IEventPublisher } from '../../domain/events/domain-event.interface';

export class RabbitMQProducer implements IEventPublisher {
  private connection: ChannelModel | null = null;
  private channel: Channel | null = null;
  private readonly exchange = 'video-catalog';

  constructor(private readonly url: string) {}

  async connect(): Promise<void> {
    this.connection = await amqp.connect(this.url);
    this.channel = await this.connection.createChannel();
    await this.channel.assertExchange(this.exchange, 'topic', { durable: true });
  }

  async publish(event: IDomainEvent): Promise<void> {
    if (!this.channel) return;
    const routingKey = event.eventName;
    const content = Buffer.from(JSON.stringify(event.payload));
    this.channel.publish(this.exchange, routingKey, content, { persistent: true });
  }

  async close(): Promise<void> {
    await this.channel?.close();
    await this.connection?.close();
  }
}
