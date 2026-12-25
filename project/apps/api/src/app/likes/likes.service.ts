import { Injectable } from '@nestjs/common';
import { BadRequestException, NotFoundException } from '@nestjs/common';

import { HttpService } from '../http/http.service';

const LIKE_KEY = 'gateway.likeServiceUrl';
const BLOG_KEY = 'gateway.blogServiceUrl';

@Injectable()
export class LikesService {
  constructor(private readonly httpService: HttpService) {}

  public async createLike(postId: string, userId: string) {
    const post = await this.httpService.request<{ status: string }>(BLOG_KEY, `/api/posts/${postId}`);
    if (post.status !== 'published') {
      throw new BadRequestException('You can like only published posts');
    }

    return this.httpService.request(LIKE_KEY, '/api/likes', {
      method: 'POST',
      data: { postId, userId },
    });
  }

  public async deleteLike(postId: string, userId: string) {
    const likes = await this.httpService.request<Array<{ id: string }>>(LIKE_KEY, '/api/likes', {
      params: { postId, userId },
    });

    if (likes.length === 0) {
      throw new NotFoundException('Like not found');
    }

    await this.httpService.request<void>(LIKE_KEY, `/api/likes/${likes[0].id}`, {
      method: 'DELETE',
    });
  }
}
