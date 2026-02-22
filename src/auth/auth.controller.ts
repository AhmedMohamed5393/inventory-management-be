import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { SuccessClass } from 'src/shared/classes';
import { AuthService } from 'src/auth/auth.service';
import { LoginDto, RegisterDto } from './dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({ type: RegisterDto })
  @ApiResponse({ status: 201, description: 'User registered successfully' })
  public async register(@Body() dto: RegisterDto) {
    const user = await this.authService.register(dto);
    return new SuccessClass(user, 'Registration successful');
  }

  @Post('login')
  @ApiOperation({ summary: 'Authenticate user and return JWT' })
  @ApiBody({ type: LoginDto })
  @ApiResponse({ status: 200, description: 'User authenticated' })
  public async login(@Body() dto: LoginDto) {
    const token = await this.authService.login(dto);
    return new SuccessClass(token, 'Login successful');
  }
}
