import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

import { AuthenticationModule } from './authentication/authentication.module';
import { BlogUserModule } from './blog-user/blog-user.module';
import { dbConfig, getMongooseOptions } from '@project/shared/config/mongo';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      load: [dbConfig],
      envFilePath: 'apps/user/.env',
    }),
    MongooseModule.forRootAsync(getMongooseOptions()),
    AuthenticationModule,
    BlogUserModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
