import { Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { MongoIdValidationPipe } from '@project/shared/core';
import { fillDto } from '@project/shared/helpers';
import { TokenPayload } from '@project/shared/app/types';

import { AuthenticationService } from '../authentication/authentication.service';
import { UserRdo } from '../authentication/rdo/user.rdo';
import { JwtAuthGuard } from '../authentication/guards/jwt-auth.guard';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';

interface RequestWithUser {
  user?: TokenPayload;
}

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(
    private readonly authService: AuthenticationService,
    private readonly subscriptionsService: SubscriptionsService,
  ) {}

  @ApiResponse({ type: UserRdo, status: HttpStatus.OK, description: 'User found' })
  @Get(':id')
  public async show(@Param('id', MongoIdValidationPipe) id: string) {
    const existUser = await this.authService.getUser(id);
    const subscribersCount = await this.subscriptionsService.countSubscribers(id);
    return fillDto(UserRdo, { ...existUser.toPOJO(), subscribersCount });
  }

  @ApiBearerAuth()
  @ApiResponse({ status: HttpStatus.CREATED, description: 'User subscribed' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Cannot subscribe to yourself' })
  @UseGuards(JwtAuthGuard)
  @Post(':id/subscribe')
  public async subscribe(
    @Param('id', MongoIdValidationPipe) id: string,
    @Req() { user }: RequestWithUser,
  ) {
    return this.subscriptionsService.subscribe(user.sub, id);
  }

  @ApiBearerAuth()
  @ApiResponse({ status: HttpStatus.NO_CONTENT, description: 'User unsubscribed' })
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id/subscribe')
  public async unsubscribe(
    @Param('id', MongoIdValidationPipe) id: string,
    @Req() { user }: RequestWithUser,
  ): Promise<void> {
    await this.subscriptionsService.unsubscribe(user.sub, id);
  }
}
