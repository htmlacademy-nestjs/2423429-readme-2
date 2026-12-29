import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { BaseMongoRepository } from '@project/shared/core';
import { PaginationResult } from '@project/shared/app/types';
import { CommentEntity } from './comment.entity';
import { CommentModel } from './comment.model';
import { CommentQuery, DEFAULT_COMMENT_COUNT_LIMIT, DEFAULT_PAGE_COUNT } from './comment.query';

@Injectable()
export class CommentRepository extends BaseMongoRepository<CommentEntity, CommentModel> {
  constructor(
    @InjectModel(CommentModel.name) commentModel: Model<CommentModel>
  ) {
    super(commentModel, CommentEntity.fromObject);
  }

  public async findAll(query?: CommentQuery): Promise<PaginationResult<CommentEntity>> {
    const filter = query?.postId ? { postId: query.postId } : {};
    const page = query?.page ?? DEFAULT_PAGE_COUNT;
    const limit = query?.limit ?? DEFAULT_COMMENT_COUNT_LIMIT;
    const skip = (page - 1) * limit;

    const [documents, totalItems] = await Promise.all([
      this.model.find(filter).skip(skip).limit(limit).exec(),
      this.model.countDocuments(filter).exec(),
    ]);

    const entities = documents.map(
      (document) => this.createEntityFromDocument(document as CommentModel) as CommentEntity
    );

    return {
      entities,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
      currentPage: page,
      itemsPerPage: limit,
    };
  }

  public async deleteByPostId(postId: string): Promise<void> {
    await this.model.deleteMany({ postId }).exec();
  }
}
