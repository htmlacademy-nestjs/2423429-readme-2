import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { PostType } from '@project/shared/app/types';

export class CreatePostDto {
  @ApiProperty({ description: 'Post type', enum: PostType, example: PostType.Text })
  @IsEnum(PostType)
  public type: PostType;

  @ApiProperty({ description: 'Post author id', example: '13' })
  @IsString()
  public authorId: string;

  @ApiProperty({ description: 'Post title', example: 'My first post' })
  @ValidateIf((o) => o.type === PostType.Video || o.type === PostType.Text)
  @IsOptional()
  @IsString()
  @Length(20, 50)
  public title?: string;

  @ApiProperty({
    description: 'Post tags',
    example: ['travel', 'food'],
    maxItems: 8,
  })
  @Transform(({ value }) =>
    Array.isArray(value)
      ? [...new Set(value.map((tag: string) => String(tag).toLowerCase()).filter((tag) => tag.length > 0))]
      : value
  )
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(8)
  @IsString({ each: true })
  @Matches(/^[a-zа-я][a-zа-я0-9-]{2,9}$/i, {
    each: true,
    message: 'Tag must be a single word, start with a letter, 3-10 chars',
  })
  public tags?: string[];

  @ApiProperty({ description: 'Video url', example: 'https://youtube.com/watch?v=...' })
  @ValidateIf((o) => o.type === PostType.Video)
  @IsOptional()
  @IsUrl()
  @Matches(/youtube\.com|youtu\.be/, {
    message: 'Video url must be a valid YouTube link',
  })
  public videoUrl?: string;

  @ApiProperty({ description: 'Announce text', example: 'Short announcement of the post' })
  @ValidateIf((o) => o.type === PostType.Text)
  @IsOptional()
  @IsString()
  @Length(50, 255)
  public announceText?: string;

  @ApiProperty({ description: 'Post text', example: 'Full text of the post' })
  @ValidateIf((o) => o.type === PostType.Text)
  @IsOptional()
  @IsString()
  @Length(100, 1024)
  public text?: string;

  @ApiProperty({ description: 'Quote text', example: 'A wise quote' })
  @ValidateIf((o) => o.type === PostType.Quote)
  @IsOptional()
  @IsString()
  @Length(20, 300)
  public quoteText?: string;

  @ApiProperty({ description: 'Quote author', example: 'John Doe' })
  @ValidateIf((o) => o.type === PostType.Quote)
  @IsOptional()
  @IsString()
  @Length(3, 50)
  public quoteAuthor?: string;

  @ApiProperty({ description: 'Photo path', example: '/uploads/photo.jpg' })
  @ValidateIf((o) => o.type === PostType.Photo)
  @IsOptional()
  @IsString()
  public photo?: string;

  @ApiProperty({ description: 'Link url', example: 'https://example.com/article' })
  @ValidateIf((o) => o.type === PostType.Link)
  @IsOptional()
  @IsUrl()
  public linkUrl?: string;

  @ApiProperty({ description: 'Link description', example: 'Interesting article about something' })
  @ValidateIf((o) => o.type === PostType.Link)
  @IsOptional()
  @IsString()
  @MaxLength(300)
  public description?: string;
}
