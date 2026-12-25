import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PaginationResult, Post, PostStatus } from '@project/shared/app/types';
import { PrismaClientService } from '@project/shared/blog/models';
import { BasePostgresRepository } from '@project/shared/core';
import { BlogPostEntity } from './blog-post.entity';
import { BlogPostQuery } from './query/blog-post.query';
import { DEFAULT_PAGE_COUNT, DEFAULT_POST_COUNT_LIMIT, DEFAULT_SORT_BY, DEFAULT_SORT_DIRECTION } from './blog-post.constant';

@Injectable()
export class BlogPostRepository extends BasePostgresRepository<BlogPostEntity, Post> {
  constructor(
    protected readonly client: PrismaClientService,
  ) {
    super(client, BlogPostEntity.fromObject);
  }

  public async save(entity: BlogPostEntity): Promise<BlogPostEntity> {
    const pojoEntity = entity.toPOJO();
    const record = await this.client.post.create({
      data: {
        type: pojoEntity.type,
        authorId: pojoEntity.authorId,
        status: pojoEntity.status,
        tags: pojoEntity.tags,
        title: pojoEntity.title,
        videoUrl: pojoEntity.videoUrl,
        announceText: pojoEntity.announceText,
        text: pojoEntity.text,
        quoteText: pojoEntity.quoteText,
        quoteAuthor: pojoEntity.quoteAuthor,
        photo: pojoEntity.photo,
        linkUrl: pojoEntity.linkUrl,
        description: pojoEntity.description,
        publishedAt: pojoEntity.publishedAt,
        isRepost: pojoEntity.isRepost,
        originalPostId: pojoEntity.originalPostId,
        originalAuthorId: pojoEntity.originalAuthorId,
      },
    });

    entity.id = record.id;
    return entity;
  }

  public async findById(id: string): Promise<BlogPostEntity | null> {
    const document = await this.client.post.findUnique({
      where: { id },
    });

    if (!document) {
      return null;
    }

    return this.createEntityFromDocument(document as unknown as Post);
  }

  public async update(id: string, entity: BlogPostEntity): Promise<BlogPostEntity> {
    const pojoEntity = entity.toPOJO();
    const updatedPost = await this.client.post.update({
      where: { id },
      data: {
        type: pojoEntity.type,
        authorId: pojoEntity.authorId,
        status: pojoEntity.status,
        tags: pojoEntity.tags,
        title: pojoEntity.title,
        videoUrl: pojoEntity.videoUrl,
        announceText: pojoEntity.announceText,
        text: pojoEntity.text,
        quoteText: pojoEntity.quoteText,
        quoteAuthor: pojoEntity.quoteAuthor,
        photo: pojoEntity.photo,
        linkUrl: pojoEntity.linkUrl,
        description: pojoEntity.description,
        publishedAt: pojoEntity.publishedAt,
        isRepost: pojoEntity.isRepost,
        originalPostId: pojoEntity.originalPostId,
        originalAuthorId: pojoEntity.originalAuthorId,
      },
    });

    return this.createEntityFromDocument(updatedPost as unknown as Post) as BlogPostEntity;
  }

  public async findByOriginal(
    originalPostId: string,
    authorId: string,
  ): Promise<BlogPostEntity | null> {
    const document = await this.client.post.findFirst({
      where: { originalPostId, authorId },
    });

    if (!document) {
      return null;
    }

    return this.createEntityFromDocument(document as unknown as Post);
  }

  public async deleteById(id: string): Promise<void> {
    await this.client.post.delete({
      where: { id },
    });
  }

  public async findAll(): Promise<BlogPostEntity[]> {
    const documents = await this.client.post.findMany();
    return documents.map(
      (document) => this.createEntityFromDocument(document as unknown as Post) as BlogPostEntity,
    );
  }

  public async find(query?: BlogPostQuery): Promise<PaginationResult<BlogPostEntity>> {
    const limit = query?.limit ?? DEFAULT_POST_COUNT_LIMIT;
    const page = query?.page ?? DEFAULT_PAGE_COUNT;
    const skip = (page - 1) * limit;
    const sortBy = query?.sortBy ?? DEFAULT_SORT_BY;
    const sortDirection = query?.sortDirection ?? DEFAULT_SORT_DIRECTION;

    const where: Prisma.PostWhereInput = {};
    const orderBy: Prisma.PostOrderByWithRelationInput = {};

    if (query?.type) {
      where.type = query.type;
    }
    if (query?.tag) {
      where.tags = { has: query.tag };
    }
    if (query?.userId) {
      where.authorId = query.userId;
    }
    if (query?.title) {
      where.title = { contains: query.title, mode: 'insensitive' };
    }
    where.status = query?.status ?? PostStatus.Published;

    if (sortBy === 'createdAt') {
      orderBy.createdAt = sortDirection;
    } else {
      orderBy.publishedAt = sortDirection;
    }

    const take = query?.title ? Math.min(limit, 20) : limit;

    const [records, postCount] = await Promise.all([
      this.client.post.findMany({ where, orderBy, skip, take }),
      this.getPostCount(where),
    ]);

    return {
      entities: records.map(
        (record) => this.createEntityFromDocument(record as unknown as Post) as BlogPostEntity,
      ),
      currentPage: page,
      totalPages: this.calculatePostsPage(postCount, limit),
      itemsPerPage: take,
      totalItems: postCount,
    };
  }

  private async getPostCount(where: Prisma.PostWhereInput): Promise<number> {
    return this.client.post.count({ where });
  }

  private calculatePostsPage(totalCount: number, limit: number): number {
    return Math.ceil(totalCount / limit);
  }
}
