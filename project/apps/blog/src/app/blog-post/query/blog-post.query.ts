import { Transform } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';

import { PostStatus, PostType, SortDirection } from '@project/shared/app/types';
import {
  DEFAULT_PAGE_COUNT,
  DEFAULT_POST_COUNT_LIMIT,
  DEFAULT_SORT_BY,
  DEFAULT_SORT_DIRECTION,
} from '../blog-post.constant';

export class BlogPostQuery {
  @Transform(({ value }) => +value || DEFAULT_POST_COUNT_LIMIT)
  @IsInt({ message: 'limit must be a positive integer' })
  @Min(1, { message: 'limit must be at least 1' })
  @IsOptional()
  public limit: number = DEFAULT_POST_COUNT_LIMIT;

  @Transform(({ value }) => +value || DEFAULT_PAGE_COUNT)
  @IsInt({ message: 'page must be a positive integer' })
  @Min(1, { message: 'page must be at least 1' })
  @IsOptional()
  public page: number = DEFAULT_PAGE_COUNT;

  @IsIn(Object.values(SortDirection))
  @IsOptional()
  public sortDirection: SortDirection = DEFAULT_SORT_DIRECTION;

  @IsIn(['createdAt', 'publishedAt'])
  @IsOptional()
  public sortBy: 'createdAt' | 'publishedAt' = DEFAULT_SORT_BY;

  @IsIn(Object.values(PostType))
  @IsOptional()
  public type?: PostType;

  @IsIn(Object.values(PostStatus))
  @IsOptional()
  public status?: PostStatus;

  @IsString()
  @IsOptional()
  public tag?: string;

  @IsString()
  @IsOptional()
  public userId?: string;

  @IsString()
  @IsOptional()
  public title?: string;
}
