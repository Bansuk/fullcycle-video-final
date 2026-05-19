export interface IDomainEvent {
  eventName: string;
  payload: object;
  occurredAt: Date;
}

export interface IEventPublisher {
  publish(event: IDomainEvent): Promise<void>;
  close(): Promise<void>;
}
