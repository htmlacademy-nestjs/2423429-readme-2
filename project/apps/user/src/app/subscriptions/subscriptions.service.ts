import { BadRequestException, Injectable } from '@nestjs/common';

import { SubscriptionRepository } from './subscription.repository';

@Injectable()
export class SubscriptionsService {
  constructor(
    private readonly subscriptionRepository: SubscriptionRepository,
  ) {}

  public async countSubscribers(userId: string): Promise<number> {
    return this.subscriptionRepository.countSubscribers(userId);
  }

  public async subscribe(subscriberId: string, subscribedToId: string) {
    if (subscriberId === subscribedToId) {
      throw new BadRequestException('Cannot subscribe to yourself');
    }

    await this.subscriptionRepository.create(subscriberId, subscribedToId);
    return { subscriberId, subscribedToId };
  }

  public async unsubscribe(subscriberId: string, subscribedToId: string): Promise<void> {
    await this.subscriptionRepository.deleteByPair(subscriberId, subscribedToId);
  }
}
