import { Module } from '@nestjs/common';

import { CommentsController } from './comments.controller';
import { CommentCrudController } from './comment-crud.controller';
import { CommentsService } from './comments.service';

@Module({
  controllers: [CommentsController, CommentCrudController],
  providers: [CommentsService],
})
export class CommentsModule {}
