import { Injectable } from '@nestjs/common';
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';

import { HttpService } from '../http/http.service';
import { CreatePostDto } from '../dto/create-post.dto';

const BLOG_KEY = 'gateway.blogServiceUrl';
const USER_KEY = 'gateway.userServiceUrl';
const COMMENT_KEY = 'gateway.commentServiceUrl';
const LIKE_KEY = 'gateway.likeServiceUrl';

export interface PostPayload {
  id: string;
  authorId: string;
  [key: string]: unknown;
}

export interface PostListPayload {
  entities: PostPayload[];
  totalPages: number;
  totalItems: number;
  currentPage: number;
  itemsPerPage: number;
}

@Injectable()
export class PostsService {
  constructor(private readonly httpService: HttpService) {}

  public async getAllPosts(query: Record<string, unknown>, userId?: string) {
    if (query.status === 'draft') {
      if (!userId) {
        throw new UnauthorizedException('Authorization is required to view drafts');
      }
      query = { ...query, userId };
    }

    const blogQuery = { ...query };
    if (blogQuery.sortBy === 'likes' || blogQuery.sortBy === 'comments') {
      delete blogQuery.sortBy;
    }

    const data = await this.httpService.request<PostListPayload>(BLOG_KEY, '/api/posts', {
      params: blogQuery,
    });

    const entities = await Promise.all(data.entities.map((post) => this.enrichPost(post)));

    if (query.sortBy === 'likes') {
      entities.sort((a, b) => b.likesCount - a.likesCount);
    }
    if (query.sortBy === 'comments') {
      entities.sort((a, b) => b.commentsCount - a.commentsCount);
    }

    return { ...data, entities };
  }

  public async getPostDetails(id: string) {
    const [post, comments] = await Promise.all([
      this.httpService.request<PostPayload>(BLOG_KEY, `/api/posts/${id}`),
      this.httpService.request<unknown[]>(COMMENT_KEY, '/api/comments', {
        params: { postId: id },
      }),
    ]);

    const enriched = await this.enrichPost(post);
    return { ...enriched, comments };
  }

  public async createPost(dto: CreatePostDto, userId: string) {
    return this.httpService.request<PostPayload>(BLOG_KEY, '/api/posts', {
      method: 'POST',
      data: { ...dto, authorId: userId },
    });
  }

  public async updatePost(id: string, dto: Partial<CreatePostDto>, userId: string) {
    const post = await this.httpService.request<PostPayload>(BLOG_KEY, `/api/posts/${id}`);
    this.assertOwnership(post, userId);

    return this.httpService.request<PostPayload>(BLOG_KEY, `/api/posts/${id}`, {
      method: 'PATCH',
      data: dto,
    });
  }

  public async deletePost(id: string, userId: string) {
    const post = await this.httpService.request<PostPayload>(BLOG_KEY, `/api/posts/${id}`);
    this.assertOwnership(post, userId);

    await this.httpService.request<void>(BLOG_KEY, `/api/posts/${id}`, {
      method: 'DELETE',
    });

    await this.httpService.request<void>(COMMENT_KEY, `/api/comments/post/${id}`, {
      method: 'DELETE',
    });
  }

  public async repostPost(id: string, userId: string) {
    return this.httpService.request<PostPayload>(BLOG_KEY, `/api/posts/${id}/repost`, {
      method: 'POST',
      data: { authorId: userId },
    });
  }

  private async enrichPost(post: PostPayload) {
    const [likes, comments, author] = await Promise.all([
      this.httpService.request<unknown[]>(LIKE_KEY, '/api/likes', {
        params: { postId: post.id },
      }),
      this.httpService.request<unknown[]>(COMMENT_KEY, '/api/comments', {
        params: { postId: post.id },
      }),
      this.httpService.request<unknown>(USER_KEY, `/api/users/${post.authorId}`),
    ]);

    return {
      ...post,
      likesCount: likes.length,
      commentsCount: comments.length,
      author,
    };
  }

  private assertOwnership(post: PostPayload, userId: string): void {
    if (post.authorId !== userId) {
      throw new ForbiddenException('You can modify only your own posts');
    }
  }
}
