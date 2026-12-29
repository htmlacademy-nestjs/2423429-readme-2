import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { SubscriptionRepository } from './subscription.repository';
import { SubscriptionModel, SubscriptionSchema } from './subscription.model';
import { SubscriptionsService } from './subscriptions.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SubscriptionModel.name, schema: SubscriptionSchema },
    ]),
  ],
  providers: [SubscriptionRepository, SubscriptionsService],
  exports: [SubscriptionRepository, SubscriptionsService],
})
export class SubscriptionsModule {}
