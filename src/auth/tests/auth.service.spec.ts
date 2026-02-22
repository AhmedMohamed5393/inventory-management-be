import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';
import { User } from '../schemas';
import * as bcryptUtil from 'src/shared/util/bcrypt';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import { JwtService } from '@nestjs/jwt';

describe('AuthService', () => {
  let service: AuthService;
  let jwtService: JwtService;
  let model: any;
  let config: any;

  beforeEach(async () => {
    model = jest.fn().mockImplementation((dto) => ({
      ...dto,
      save: jest.fn(),
      create: jest.fn(),
      toObject: () => dto,
    }));

    model.findOne = jest.fn();

    config = { getOrThrow: jest.fn().mockReturnValue('secret') } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getModelToken(User.name), useValue: model },
        { provide: ConfigService, useValue: config },
        { provide: JwtService, useValue: { sign: jest.fn() } },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jwtService = module.get<JwtService>(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('register - should create new user without password field', async () => {
      const createDto = { email: 'test@example.com', password: '123456' };

      // Mock Document class
      class MockUserDocument {
        _id = 'user-id';
        email = createDto.email;
        password = 'hashedpass';

        constructor(partial: Partial<MockUserDocument>) {
          Object.assign(this, partial);
        }

        save = jest.fn().mockResolvedValue(this);
        toObject = jest.fn().mockReturnValue({
          _id: 'user-id',
          email: createDto.email,
        });
      }

      // Mock Model class
      const mockModel: any = jest
        .fn()
        .mockImplementation((dto) => new MockUserDocument(dto));
      mockModel.findOne = jest
        .fn()
        .mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });

      const module = await Test.createTestingModule({
        providers: [
          AuthService,
          { provide: getModelToken(User.name), useValue: mockModel },
          {
            provide: ConfigService,
            useValue: { getOrThrow: jest.fn().mockReturnValue('secret') },
          },
          {
            provide: JwtService,
            useValue: { sign: jest.fn().mockReturnValue('token') },
          },
        ],
      }).compile();

      service = module.get<AuthService>(AuthService);

      const result = await service.register(createDto);

      expect(result.email).toBe(createDto.email);
      expect(result.password).toBeUndefined();
      expect(result.accessToken).toBeDefined();
    });

    it('should throw conflict if email exists', async () => {
      const dto: RegisterDto = { email: 'a@b.com', password: 'pwd' };
      jest
        .spyOn(model, 'findOne')
        .mockReturnValue({ exec: jest.fn().mockResolvedValue({}) });

      await expect(service.register(dto)).rejects.toThrow(ConflictException);
    });
  });

  describe('validateUser', () => {
    it('should return user object when password matches', async () => {
      const user = {
        _id: '1',
        email: 'a@b.com',
        password: 'hashed',
        toObject: () => ({ _id: '1', email: 'a@b.com', password: 'hashed' }),
      };
      jest
        .spyOn(model, 'findOne')
        .mockReturnValue({ exec: jest.fn().mockResolvedValue(user) });
      jest.spyOn(bcryptUtil, 'comparePasswords').mockResolvedValue(true);

      const result = await service.validateUser('a@b.com', 'pwd');

      expect(result).toEqual({ _id: '1', email: 'a@b.com' });
    });

    it('should return null if user not found', async () => {
      jest
        .spyOn(model, 'findOne')
        .mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });

      const result = await service.validateUser('a@b.com', 'pwd');

      expect(result).toBeNull();
    });

    it('should return null if password mismatch', async () => {
      const user = { _id: '1', email: 'a@b.com', password: 'bad' };
      jest
        .spyOn(model, 'findOne')
        .mockReturnValue({ exec: jest.fn().mockResolvedValue(user) });
      jest.spyOn(bcryptUtil, 'comparePasswords').mockResolvedValue(false);

      const result = await service.validateUser('a@b.com', 'pwd');

      expect(result).toBeNull();
    });
  });

  describe('login', () => {
    it('should return access token when credentials valid', async () => {
      const dto: LoginDto = { email: 'a@b.com', password: 'pwd' };
      jest
        .spyOn(service, 'validateUser' as any)
        .mockResolvedValue({ _id: '1' });
      jest.spyOn(jwtService, 'sign').mockReturnValue('token' as any);

      const result = await service.login(dto);

      expect(result).toEqual({ accessToken: 'token' });
    });

    it('should throw unauthorized when validation fails', async () => {
      const dto: LoginDto = { email: 'a@b.com', password: 'pwd' };
      jest.spyOn(service, 'validateUser' as any).mockResolvedValue(null);

      await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
    });
  });
});
