import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { BaseMongoRepository } from '@project/shared/core';
import { SubscriptionEntity } from './subscription.entity';
import { SubscriptionModel } from './subscription.model';

@Injectable()
export class SubscriptionRepository extends BaseMongoRepository<SubscriptionEntity, SubscriptionModel> {
  constructor(
    @InjectModel(SubscriptionModel.name) subscriptionModel: Model<SubscriptionModel>
  ) {
    super(subscriptionModel, SubscriptionEntity.fromObject);
  }

  public async findByPair(subscriberId: string, subscribedToId: string): Promise<SubscriptionEntity | null> {
    const document = await this.model.findOne({ subscriberId, subscribedToId }).exec();
    return this.createEntityFromDocument(document as SubscriptionModel | null);
  }

  public async countSubscribers(userId: string): Promise<number> {
    return this.model.countDocuments({ subscribedToId: userId });
  }

  public async create(subscriberId: string, subscribedToId: string): Promise<SubscriptionEntity> {
    try {
      const newSubscription = new this.model({ subscriberId, subscribedToId });
      await newSubscription.save();
      return SubscriptionEntity.fromObject(newSubscription.toObject({ versionKey: false }));
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        const existingDocument = await this.model.findOne({ subscriberId, subscribedToId }).exec();
        return this.createEntityFromDocument(existingDocument as SubscriptionModel | null) as SubscriptionEntity;
      }

      throw error;
    }
  }

  public async deleteByPair(subscriberId: string, subscribedToId: string): Promise<void> {
    await this.model.deleteOne({ subscriberId, subscribedToId }).exec();
  }
}
