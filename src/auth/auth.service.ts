import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { User, UserDocument } from './schemas';
import { hashPassword, comparePasswords } from '../shared/util/bcrypt';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
  ) {}

  public async register(dto: RegisterDto) {
    const exists = await this.userModel.findOne({ email: dto.email }).exec();
    if (exists) {
      throw new ConflictException('Email already in use');
    }

    const hashed = await hashPassword(dto.password);

    const created = new this.userModel({ email: dto.email, password: hashed });
    const saved = await created.save();

    const obj = saved.toObject();
    delete obj.password;

    const token = this.generateToken(saved);

    return { ...obj, accessToken: token };
  }

  public async login(dto: LoginDto) {
    const user = await this.validateUser(dto.email, dto.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.generateToken(user);

    return { accessToken: token };
  }

  public async validateUser(email: string, password: string) {
    const user = await this.userModel.findOne({ email }).exec();
    if (!user) {
      return null;
    }

    const matched = await comparePasswords(password, user.password);
    if (!matched) {
      return null;
    }

    const obj = user.toObject();
    delete obj.password;

    return obj;
  }

  private generateToken(user: UserDocument) {
    const payload = { sub: user._id };
    const secret = this.configService.getOrThrow<string>('JWT_SECRET');

    return this.jwtService.sign(payload, {
      secret,
      expiresIn: this.configService.getOrThrow('JWT_EXPIRES_IN'),
    });
  }
}
