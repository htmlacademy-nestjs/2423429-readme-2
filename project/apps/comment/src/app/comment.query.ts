import { Transform } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export const DEFAULT_COMMENT_COUNT_LIMIT = 50;
export const DEFAULT_PAGE_COUNT = 1;

export class CommentQuery {
  @IsString()
  @IsOptional()
  public postId?: string;

  @Transform(({ value }) => +value || DEFAULT_COMMENT_COUNT_LIMIT)
  @IsInt({ message: 'limit must be a positive integer' })
  @Min(1, { message: 'limit must be at least 1' })
  @IsOptional()
  public limit?: number;

  @Transform(({ value }) => +value || DEFAULT_PAGE_COUNT)
  @IsInt({ message: 'page must be a positive integer' })
  @Min(1, { message: 'page must be at least 1' })
  @IsOptional()
  public page?: number;
}
