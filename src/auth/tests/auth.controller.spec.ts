import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from '../auth.service';
import { SuccessClass } from 'src/shared/classes';
import { RegisterDto, LoginDto } from '../dto';
import { AuthController } from '../auth.controller';

describe('AuthController', () => {
  let controller: AuthController;
  let service: AuthService;

  const mockService = {
    register: jest.fn(),
    login: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: mockService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    service = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should return success wrapper when service resolves', async () => {
      const dto: RegisterDto = { email: 'a@b.com', password: 'pwd' };
      const user = {
        _id: '1',
        email: dto.email,
        password: 'hashed',
        createdAt: new Date(),
      };
      jest.spyOn(service, 'register').mockResolvedValue(user as any);

      const result = await controller.register(dto);

      expect(result).toBeInstanceOf(SuccessClass);
      expect(result.data).toEqual(user);
      expect(result.message).toBe('Registration successful');
    });

    it('should propagate errors from service', async () => {
      const dto: RegisterDto = { email: 'a@b.com', password: 'pwd' };
      jest.spyOn(service, 'register').mockRejectedValue(new Error('fail'));

      await expect(controller.register(dto)).rejects.toThrow('fail');
    });
  });

  describe('login', () => {
    it('should wrap token in SuccessClass when service returns', async () => {
      const dto: LoginDto = { email: 'a@b.com', password: 'pwd' };
      const token = { accessToken: 'abc' };
      jest.spyOn(service, 'login').mockResolvedValue(token);

      const result = await controller.login(dto);

      expect(result).toBeInstanceOf(SuccessClass);
      expect(result.data).toEqual(token);
      expect(result.message).toBe('Login successful');
    });

    it('should propagate service errors', async () => {
      const dto: LoginDto = { email: 'a@b.com', password: 'pwd' };
      jest.spyOn(service, 'login').mockRejectedValue(new Error('bad'));

      await expect(controller.login(dto)).rejects.toThrow('bad');
    });
  });
});
