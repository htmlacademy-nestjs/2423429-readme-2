import { Injectable } from '@nestjs/common';

import { HttpService } from '../http/http.service';

const USER_KEY = 'gateway.userServiceUrl';
const BLOG_KEY = 'gateway.blogServiceUrl';

@Injectable()
export class UsersService {
  constructor(private readonly httpService: HttpService) {}

  public async getUser(id: string) {
    return this.httpService.request(USER_KEY, `/api/users/${id}`);
  }

  public async getUserWithPostsCount(id: string) {
    const [user, posts] = await Promise.all([
      this.httpService.request<Record<string, unknown>>(USER_KEY, `/api/users/${id}`),
      this.httpService.request<{ totalItems: number }>(BLOG_KEY, '/api/posts', {
        params: { userId: id, limit: 1 },
      }),
    ]);

    return { ...user, postsCount: posts.totalItems };
  }

  public async subscribe(id: string, authorization?: string) {
    return this.httpService.request(USER_KEY, `/api/users/${id}/subscribe`, {
      method: 'POST',
      headers: authorization ? { Authorization: authorization } : undefined,
    });
  }

  public async unsubscribe(id: string, authorization?: string) {
    return this.httpService.request<void>(USER_KEY, `/api/users/${id}/subscribe`, {
      method: 'DELETE',
      headers: authorization ? { Authorization: authorization } : undefined,
    });
  }
}
