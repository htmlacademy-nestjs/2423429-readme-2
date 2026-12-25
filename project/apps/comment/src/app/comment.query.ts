import { Transform } from 'class-transformer';
import { IsOptional, IsString } from 'class-validator';

export class CommentQuery {
  @IsString()
  @IsOptional()
  public postId?: string;

  @Transform(({ value }) => +value || 50)
  @IsOptional()
  public limit?: number;

  @Transform(({ value }) => +value || 1)
  @IsOptional()
  public page?: number;
}
