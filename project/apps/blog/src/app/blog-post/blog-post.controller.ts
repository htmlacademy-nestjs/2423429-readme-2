import {
  Body, Controller, Delete, Get, HttpCode, HttpStatus,
  Param, ParseUUIDPipe, Patch, Post, Query,
} from '@nestjs/common';
import { ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { fillDto } from '@project/shared/helpers';
import { PostStatus, PostType, SortDirection } from '@project/shared/app/types';
import { BlogPostService } from './blog-post.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostRdo } from './rdo/post.rdo';
import { BlogPostWithPaginationRdo } from './rdo/blog-post-with-pagination.rdo';
import { BlogPostQuery } from './query/blog-post.query';

@ApiTags('posts')
@Controller('posts')
export class BlogPostController {
  constructor(
    private readonly blogPostService: BlogPostService
  ) {}

  @ApiResponse({ status: HttpStatus.CREATED, description: 'Post created.' })
  @Post()
  public async create(@Body() dto: CreatePostDto) {
    const newPost = await this.blogPostService.create(dto);
    return fillDto(PostRdo, newPost.toPOJO());
  }

  @ApiResponse({ type: BlogPostWithPaginationRdo, status: HttpStatus.OK, description: 'Posts found.' })
  @ApiQuery({ name: 'limit', required: false, example: 25 })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'sortBy', required: false, enum: ['createdAt', 'publishedAt'] })
  @ApiQuery({ name: 'sortDirection', required: false, enum: SortDirection })
  @ApiQuery({ name: 'type', required: false, enum: PostType })
  @ApiQuery({ name: 'status', required: false, enum: PostStatus })
  @ApiQuery({ name: 'tag', required: false })
  @ApiQuery({ name: 'userId', required: false })
  @ApiQuery({ name: 'title', required: false })
  @Get()
  public async index(@Query() query: BlogPostQuery) {
    const postsWithPagination = await this.blogPostService.findAll(query);
    const result = {
      ...postsWithPagination,
      entities: postsWithPagination.entities.map((post) => post.toPOJO()),
    };
    return fillDto(BlogPostWithPaginationRdo, result);
  }

  @ApiResponse({ type: PostRdo, status: HttpStatus.OK, description: 'Post found.' })
  @Get(':id')
  public async show(@Param('id', ParseUUIDPipe) id: string) {
    const post = await this.blogPostService.findById(id);
    return fillDto(PostRdo, post.toPOJO());
  }

  @ApiResponse({ type: PostRdo, status: HttpStatus.CREATED, description: 'Post reposted.' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Post not found.' })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Post already reposted or is a repost.' })
  @Post(':id/repost')
  public async repost(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() { authorId }: { authorId: string },
  ) {
    const repostedPost = await this.blogPostService.repost(id, authorId);
    return fillDto(PostRdo, repostedPost.toPOJO());
  }

  @ApiResponse({ type: PostRdo, status: HttpStatus.OK, description: 'Post updated.' })
  @Patch(':id')
  public async update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdatePostDto) {
    const updatedPost = await this.blogPostService.update(id, dto);
    return fillDto(PostRdo, updatedPost.toPOJO());
  }

  @ApiResponse({ status: HttpStatus.NO_CONTENT, description: 'Post deleted.' })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  public async delete(@Param('id', ParseUUIDPipe) id: string) {
    await this.blogPostService.delete(id);
  }
}
