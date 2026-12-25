import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';

import gatewayConfig from './config/gateway.config';
import { HttpModule } from './http/http.module';
import { PostsModule } from './posts/posts.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CommentsModule } from './comments/comments.module';
import { LikesModule } from './likes/likes.module';
import { FilesModule } from './files/files.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      load: [gatewayConfig],
      envFilePath: 'apps/api/.env',
    }),
    PassportModule,
    HttpModule,
    PostsModule,
    AuthModule,
    UsersModule,
    CommentsModule,
    LikesModule,
    FilesModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
