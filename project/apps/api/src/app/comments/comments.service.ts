import { ForbiddenException, Injectable } from '@nestjs/common';

import { HttpService } from '../http/http.service';
import { CreateCommentDto } from '../dto/create-comment.dto';

const COMMENT_KEY = 'gateway.commentServiceUrl';

@Injectable()
export class CommentsService {
  constructor(private readonly httpService: HttpService) {}

  public async getCommentsByPost(postId: string, query: Record<string, unknown> = {}) {
    return this.httpService.request(COMMENT_KEY, '/api/comments', {
      params: { postId, ...query },
    });
  }

  public async createComment(postId: string, dto: CreateCommentDto, userId: string) {
    return this.httpService.request(COMMENT_KEY, '/api/comments', {
      method: 'POST',
      data: { ...dto, postId, userId },
    });
  }

  public async getComment(id: string) {
    return this.httpService.request(COMMENT_KEY, `/api/comments/${id}`);
  }

  public async deleteComment(id: string, userId: string) {
    const comment = await this.getComment(id) as { userId: string };

    if (comment.userId !== userId) {
      throw new ForbiddenException('You can delete only your own comments');
    }

    return this.httpService.request<void>(COMMENT_KEY, `/api/comments/${id}`, {
      method: 'DELETE',
    });
  }
}
