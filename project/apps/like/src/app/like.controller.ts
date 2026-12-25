import { Body, Controller, Delete, Get, HttpStatus, Param, Post, Query } from '@nestjs/common';
import { ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { fillDto } from '@project/shared/helpers';
import { MongoIdValidationPipe } from '@project/shared/core';
import { LikeService } from './like.service';
import { CreateLikeDto } from './dto/create-like.dto';
import { LikeRdo } from './rdo/like.rdo';
import { LikeQuery } from './like.query';

@ApiTags('likes')
@Controller('likes')
export class LikeController {
  constructor(
    private readonly likeService: LikeService
  ) {}

  @ApiResponse({ status: HttpStatus.CREATED, description: 'Like created.' })
  @Post()
  public async create(@Body() dto: CreateLikeDto) {
    const newLike = await this.likeService.create(dto);
    return fillDto(LikeRdo, newLike.toPOJO());
  }

  @ApiResponse({ type: LikeRdo, status: HttpStatus.OK, description: 'Likes found.' })
  @ApiQuery({ name: 'postId', required: false, description: 'Filter likes by post id' })
  @ApiQuery({ name: 'userId', required: false, description: 'Filter likes by user id' })
  @Get()
  public async index(@Query() query: LikeQuery) {
    const likes = await this.likeService.findAll(query);
    return likes.map((like) => fillDto(LikeRdo, like.toPOJO()));
  }

  @ApiResponse({ type: LikeRdo, status: HttpStatus.OK, description: 'Like found.' })
  @Get(':id')
  public async show(@Param('id', MongoIdValidationPipe) id: string) {
    const like = await this.likeService.findById(id);
    return fillDto(LikeRdo, like.toPOJO());
  }

  @ApiResponse({ status: HttpStatus.NO_CONTENT, description: 'Like removed.' })
  @Delete(':id')
  public async delete(@Param('id', MongoIdValidationPipe) id: string) {
    await this.likeService.delete(id);
  }
}
