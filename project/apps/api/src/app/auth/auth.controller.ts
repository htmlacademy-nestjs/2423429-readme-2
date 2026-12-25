import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { MongoIdValidationPipe } from '@project/shared/core';

import { AuthService } from './auth.service';
import { CreateUserDto } from '../dto/create-user.dto';
import { LoginUserDto } from '../dto/login-user.dto';
import { UserRdo } from '../rdo/user.rdo';
import { LoggedUserRdo } from '../rdo/logged-user.rdo';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { ChangePasswordDto } from '../dto/change-password.dto';

interface RequestWithHeaders {
  headers: { authorization?: string };
}

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiResponse({ type: UserRdo, status: HttpStatus.CREATED, description: 'The new user has been successfully created.' })
  @Post('register')
  public async register(@Body() dto: CreateUserDto) {
    return this.authService.register(dto);
  }

  @ApiResponse({ type: LoggedUserRdo, status: HttpStatus.OK, description: 'User has been successfully logged.' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Password or Login is wrong.' })
  @Post('login')
  public async login(@Body() dto: LoginUserDto) {
    return this.authService.login(dto);
  }

  @ApiBearerAuth()
  @ApiResponse({ type: UserRdo, status: HttpStatus.OK, description: 'User found' })
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  public async show(
    @Param('id', MongoIdValidationPipe) id: string,
    @Req() req: RequestWithHeaders,
  ) {
    return this.authService.getUser(id, req.headers.authorization);
  }

  @ApiBearerAuth()
  @ApiResponse({ status: HttpStatus.NO_CONTENT, description: 'Password changed.' })
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('password')
  public async changePassword(
    @Body() dto: ChangePasswordDto,
    @Req() req: RequestWithHeaders,
  ) {
    await this.authService.changePassword(dto, req.headers.authorization);
  }
}
