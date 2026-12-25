import { Controller, Delete, HttpCode, HttpStatus, Param, ParseUUIDPipe, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';

import { TokenPayload } from '@project/shared/app/types';
import { LikesService } from './likes.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

interface RequestWithUser {
  user?: TokenPayload;
}

@ApiTags('likes')
@Controller('posts/:postId/likes')
export class LikesController {
  constructor(private readonly likesService: LikesService) {}

  @ApiBearerAuth()
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Like created.' })
  @UseGuards(JwtAuthGuard)
  @Post()
  public async create(
    @Param('postId', ParseUUIDPipe) postId: string,
    @Req() { user }: RequestWithUser,
  ) {
    return this.likesService.createLike(postId, user.sub);
  }

  @ApiBearerAuth()
  @ApiResponse({ status: HttpStatus.NO_CONTENT, description: 'Like removed.' })
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete()
  public async delete(
    @Param('postId', ParseUUIDPipe) postId: string,
    @Req() { user }: RequestWithUser,
  ) {
    await this.likesService.deleteLike(postId, user.sub);
  }
}
