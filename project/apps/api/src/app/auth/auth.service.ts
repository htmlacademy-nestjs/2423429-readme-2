import { Injectable } from '@nestjs/common';

import { HttpService } from '../http/http.service';
import { CreateUserDto } from '../dto/create-user.dto';
import { LoginUserDto } from '../dto/login-user.dto';
import { ChangePasswordDto } from '../dto/change-password.dto';

const USER_KEY = 'gateway.userServiceUrl';

@Injectable()
export class AuthService {
  constructor(private readonly httpService: HttpService) {}

  public async register(dto: CreateUserDto) {
    return this.httpService.request(USER_KEY, '/api/auth/register', {
      method: 'POST',
      data: dto,
    });
  }

  public async login(dto: LoginUserDto) {
    return this.httpService.request(USER_KEY, '/api/auth/login', {
      method: 'POST',
      data: dto,
    });
  }

  public async getUser(id: string, authorization?: string) {
    return this.httpService.request(USER_KEY, `/api/auth/${id}`, {
      headers: authorization ? { Authorization: authorization } : undefined,
    });
  }

  public async changePassword(dto: ChangePasswordDto, authorization?: string) {
    return this.httpService.request(USER_KEY, '/api/auth/password', {
      method: 'POST',
      data: dto,
      headers: authorization ? { Authorization: authorization } : undefined,
    });
  }
}
