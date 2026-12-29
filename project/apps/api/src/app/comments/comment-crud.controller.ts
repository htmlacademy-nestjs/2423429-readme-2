import { Controller, Delete, HttpCode, HttpStatus, Param, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { MongoIdValidationPipe } from '@project/shared/core';

import { TokenPayload } from '@project/shared/app/types';
import { CommentsService } from './comments.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

interface RequestWithUser {
  user?: TokenPayload;
}

@ApiTags('comments')
@Controller('comments')
export class CommentCrudController {
  constructor(private readonly commentsService: CommentsService) {}

  @ApiBearerAuth()
  @ApiResponse({ status: HttpStatus.NO_CONTENT, description: 'Comment deleted.' })
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  public async delete(
    @Param('id', MongoIdValidationPipe) id: string,
    @Req() { user }: RequestWithUser,
  ) {
    await this.commentsService.deleteComment(id, user.sub);
  }
}
