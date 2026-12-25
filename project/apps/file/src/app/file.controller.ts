import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { ApiBody, ApiConsumes, ApiResponse, ApiTags } from '@nestjs/swagger';
import { fillDto } from '@project/shared/helpers';
import { MongoIdValidationPipe } from '@project/shared/core';
import { memoryStorage } from 'multer';
import { FileService } from './file.service';
import { CreateFileDto } from './dto/create-file.dto';
import { FileRdo } from './rdo/file.rdo';

const multerOptions: MulterOptions = {
  storage: memoryStorage(),
  limits: { fileSize: 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/png') {
      callback(null, true);
      return;
    }
    callback(new BadRequestException('Only jpg/png allowed'), false);
  },
};

@ApiTags('files')
@Controller('files')
export class FileController {
  constructor(
    private readonly fileService: FileService
  ) {}

  @ApiResponse({ status: HttpStatus.CREATED, description: 'File created.' })
  @Post()
  public async create(@Body() dto: CreateFileDto) {
    const newFile = await this.fileService.create(dto);
    return fillDto(FileRdo, newFile.toPOJO());
  }

  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiResponse({ type: FileRdo, status: HttpStatus.CREATED, description: 'File uploaded.' })
  @Post('upload')
  @UseInterceptors(FileInterceptor('file', multerOptions))
  public async upload(@UploadedFile() file: Express.Multer.File) {
    const newFile = await this.fileService.upload(file);
    return fillDto(FileRdo, newFile.toPOJO());
  }

  @ApiResponse({ type: FileRdo, status: HttpStatus.OK, description: 'Files found.' })
  @Get()
  public async index() {
    const files = await this.fileService.findAll();
    return files.map((file) => fillDto(FileRdo, file.toPOJO()));
  }

  @ApiResponse({ type: FileRdo, status: HttpStatus.OK, description: 'File found.' })
  @Get(':id')
  public async show(@Param('id', MongoIdValidationPipe) id: string) {
    const file = await this.fileService.findById(id);
    return fillDto(FileRdo, file.toPOJO());
  }
}
