import { Body, Controller, Get, HttpStatus, Param, ParseUUIDPipe, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';

import { TokenPayload } from '@project/shared/app/types';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from '../dto/create-comment.dto';
import { CommentRdo } from '../rdo/comment.rdo';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

interface RequestWithUser {
  user?: TokenPayload;
}

@ApiTags('comments')
@Controller('posts/:postId/comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @ApiResponse({ type: CommentRdo, isArray: true, status: HttpStatus.OK, description: 'Comments found.' })
  @ApiQuery({ name: 'limit', required: false, example: 50 })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @Get()
  public async index(
    @Param('postId', ParseUUIDPipe) postId: string,
    @Query() query: Record<string, unknown>,
  ) {
    return this.commentsService.getCommentsByPost(postId, query);
  }

  @ApiBearerAuth()
  @ApiResponse({ type: CommentRdo, status: HttpStatus.CREATED, description: 'Comment created.' })
  @UseGuards(JwtAuthGuard)
  @Post()
  public async create(
    @Param('postId', ParseUUIDPipe) postId: string,
    @Body() dto: CreateCommentDto,
    @Req() { user }: RequestWithUser,
  ) {
    return this.commentsService.createComment(postId, dto, user.sub);
  }
}
