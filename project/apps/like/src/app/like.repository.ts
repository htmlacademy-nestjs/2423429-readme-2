import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { BaseMongoRepository } from '@project/shared/core';
import { LikeEntity } from './like.entity';
import { LikeModel } from './like.model';
import { LikeQuery } from './like.query';

@Injectable()
export class LikeRepository extends BaseMongoRepository<LikeEntity, LikeModel> {
  constructor(
    @InjectModel(LikeModel.name) likeModel: Model<LikeModel>
  ) {
    super(likeModel, LikeEntity.fromObject);
  }

  public async save(entity: LikeEntity): Promise<LikeEntity> {
    try {
      return await super.save(entity);
    } catch (error) {
      if ((error as { code?: number })?.code === 11000) {
        const existLike = await this.findLike(entity.postId, entity.userId);
        if (existLike) {
          return existLike;
        }
      }
      throw error;
    }
  }

  public async findLike(postId: string, userId: string): Promise<LikeEntity | null> {
    const document = await this.model.findOne({ postId, userId }).exec();
    return this.createEntityFromDocument(document as LikeModel | null) as LikeEntity | null;
  }

  public async findAll(query?: LikeQuery): Promise<LikeEntity[]> {
    const filter: Record<string, string> = {};
    if (query?.postId) {
      filter.postId = query.postId;
    }
    if (query?.userId) {
      filter.userId = query.userId;
    }
    const documents = await this.model.find(filter).exec();
    return documents.map(
      (document) => this.createEntityFromDocument(document as LikeModel) as LikeEntity
    );
  }
}
