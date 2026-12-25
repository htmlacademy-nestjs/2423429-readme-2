import {
  Controller, Post, Req, UploadedFile, UseGuards, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiResponse, ApiTags } from '@nestjs/swagger';

import { FilesService } from './files.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { FileRdo } from '../rdo/file.rdo';

interface RequestWithHeaders {
  headers: { authorization?: string };
}

@ApiTags('files')
@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiResponse({ type: FileRdo, status: 201, description: 'File uploaded.' })
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 1024 * 1024 } }))
  @Post('upload')
  public async upload(
    @UploadedFile() file: Express.Multer.File,
    @Req() req: RequestWithHeaders,
  ) {
    return this.filesService.uploadFile(file, req.headers.authorization);
  }
}
