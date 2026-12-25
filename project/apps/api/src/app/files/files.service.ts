import { BadGatewayException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import FormData from 'form-data';

@Injectable()
export class FilesService {
  constructor(private readonly configService: ConfigService) {}

  public async uploadFile(file: Express.Multer.File, authorization?: string) {
    const baseUrl = this.configService.getOrThrow<string>('gateway.fileServiceUrl');
    const form = new FormData();
    form.append('file', file.buffer, {
      filename: file.originalname,
      contentType: file.mimetype,
    });

    try {
      const { data } = await axios.post(`${baseUrl}/api/files/upload`, form, {
        headers: {
          ...form.getHeaders(),
          ...(authorization ? { Authorization: authorization } : {}),
        },
      });
      return data;
    } catch (error) {
      const status = error?.response?.status ?? HttpStatus.BAD_GATEWAY;
      const message = error?.response?.data?.message ?? 'File upload failed';
      throw new BadGatewayException({ message, status });
    }
  }
}
