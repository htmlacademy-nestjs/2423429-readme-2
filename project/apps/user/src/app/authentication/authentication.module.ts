import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

import { getJwtAsyncOptions, jwtConfig } from '@project/shared/config/account';
import { AuthenticationService } from './authentication.service';
import { BlogUserModule } from '../blog-user/blog-user.module';
import { AuthenticationController } from './authentication.controller';
import { JwtAccessStrategy } from './strategies/jwt-access.strategy';
import { NotifyModule } from '../notify/notify.module';
import { UsersController } from '../users/users.controller';
import { SubscriptionsModule } from '../subscriptions/subscription.module';

@Module({
  imports: [
    BlogUserModule,
    PassportModule,
    ConfigModule.forRoot({
      load: [jwtConfig],
    }),
    JwtModule.registerAsync(getJwtAsyncOptions()),
    NotifyModule,
    SubscriptionsModule,
  ],
  controllers: [AuthenticationController, UsersController],
  providers: [AuthenticationService, JwtAccessStrategy],
})
export class AuthenticationModule {}
