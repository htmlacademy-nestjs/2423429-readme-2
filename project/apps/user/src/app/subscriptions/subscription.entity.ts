import { Entity } from '@project/shared/core';

export interface Subscription {
  id?: string;
  subscriberId: string;
  subscribedToId: string;
}

export class SubscriptionEntity implements Subscription, Entity<string> {
  public id?: string;
  public subscriberId!: string;
  public subscribedToId!: string;

  constructor(data: Subscription) {
    this.populate(data);
  }

  public toPOJO() {
    return {
      id: this.id,
      subscriberId: this.subscriberId,
      subscribedToId: this.subscribedToId,
    };
  }

  public populate(data: Subscription): void {
    this.id = data.id;
    this.subscriberId = data.subscriberId;
    this.subscribedToId = data.subscribedToId;
  }

  static fromObject(data: Subscription & { _id?: unknown }): SubscriptionEntity {
    const { _id, ...subscriptionData } = data;
    const entity = new SubscriptionEntity(subscriptionData);
    entity.id = _id !== undefined ? String(_id) : subscriptionData.id;
    return entity;
  }
}
