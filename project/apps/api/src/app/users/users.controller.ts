import { Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { MongoIdValidationPipe } from '@project/shared/core';

import { UsersService } from './users.service';
import { AuthorRdo } from '../rdo/author.rdo';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

interface RequestWithHeaders {
  headers: { authorization?: string };
}

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiResponse({ type: AuthorRdo, status: HttpStatus.OK, description: 'User found' })
  @Get(':id')
  public async show(@Param('id', MongoIdValidationPipe) id: string) {
    return this.usersService.getUserWithPostsCount(id);
  }

  @ApiBearerAuth()
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Subscribed.' })
  @UseGuards(JwtAuthGuard)
  @Post(':id/subscribe')
  public async subscribe(
    @Param('id', MongoIdValidationPipe) id: string,
    @Req() req: RequestWithHeaders,
  ) {
    return this.usersService.subscribe(id, req.headers.authorization);
  }

  @ApiBearerAuth()
  @ApiResponse({ status: HttpStatus.NO_CONTENT, description: 'Unsubscribed.' })
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id/subscribe')
  public async unsubscribe(
    @Param('id', MongoIdValidationPipe) id: string,
    @Req() req: RequestWithHeaders,
  ) {
    await this.usersService.unsubscribe(id, req.headers.authorization);
  }
}
