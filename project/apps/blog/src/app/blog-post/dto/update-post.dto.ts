import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsOptional } from 'class-validator';
import { CreatePostDto } from './create-post.dto';
import { PostStatus } from '@project/shared/app/types';

export class UpdatePostDto extends PartialType(CreatePostDto) {
  @ApiProperty({
    description: 'Post publication date',
    example: '2024-01-01T12:00:00.000Z',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  public publishedAt?: string;

  @ApiProperty({
    description: 'Post status',
    enum: PostStatus,
    required: false,
  })
  @IsOptional()
  @IsEnum(PostStatus)
  public status?: PostStatus;
}
