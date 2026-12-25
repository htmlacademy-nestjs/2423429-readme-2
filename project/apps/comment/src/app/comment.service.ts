import { Injectable, NotFoundException } from '@nestjs/common';
import { PaginationResult } from '@project/shared/app/types';
import { CommentRepository } from './comment.repository';
import { CreateCommentDto } from './dto/create-comment.dto';
import { CommentEntity } from './comment.entity';
import { CommentQuery } from './comment.query';

@Injectable()
export class CommentService {
  constructor(
    private readonly commentRepository: CommentRepository
  ) {}

  public async create(dto: CreateCommentDto): Promise<CommentEntity> {
    const comment = new CommentEntity({
      ...dto,
      createdAt: new Date(),
    });
    return this.commentRepository.save(comment);
  }

  public async findAll(query?: CommentQuery): Promise<PaginationResult<CommentEntity>> {
    return this.commentRepository.findAll(query);
  }

  public async findById(id: string): Promise<CommentEntity> {
    const existComment = await this.commentRepository.findById(id);
    if (!existComment) {
      throw new NotFoundException(`Comment with id ${id} not found`);
    }
    return existComment;
  }

  public async delete(id: string): Promise<void> {
    await this.findById(id);
    return this.commentRepository.deleteById(id);
  }

  public async deleteByPostId(postId: string): Promise<void> {
    return this.commentRepository.deleteByPostId(postId);
  }
}
