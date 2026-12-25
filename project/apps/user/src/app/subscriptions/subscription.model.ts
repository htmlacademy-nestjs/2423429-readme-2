import { Document } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({
  collection: 'subscriptions',
  timestamps: true,
})
export class SubscriptionModel extends Document {
  @Prop({
    required: true,
  })
  public subscriberId: string;

  @Prop({
    required: true,
  })
  public subscribedToId: string;
}

export const SubscriptionSchema = SchemaFactory.createForClass(SubscriptionModel);

SubscriptionSchema.index({ subscriberId: 1, subscribedToId: 1 }, { unique: true });
