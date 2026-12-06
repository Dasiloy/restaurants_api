import { JwtModule } from '@nestjs/jwt';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Model } from 'mongoose';
import { AuthService } from './auth.service';
import { User, UserRoles } from './schemas/user.schema';
import * as bcrypt from 'bcryptjs';
import APIFeatures from '../utils/apiFeatures.utils';
import { ConflictException, UnauthorizedException } from '@nestjs/common';

const mockUser = {
  _id: '61c0ccf11d7bf83d153d7c06',
  email: 'ghulam1@gmail.com',
  name: 'Ghulam',
  role: UserRoles.USER,
  password: 'hashedPassword',
};

const token = 'jwtToken';

const mockUserModel = {
  create: jest.fn(),
  findOne: jest.fn(),
};

const mockAuthDto = {
  name: 'Ghulam',
  email: 'ghulam1@gmail.com',
  password: '12345678',
};

describe('AuthService', () => {
  let service: AuthService;
  let model: Model<User>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        JwtModule.register({
          secret: 'KLSDJF30945DJFDSK9345KJDFLKSD90485DSJFLKSDFJ349JFK',
          signOptions: { expiresIn: '1d' },
        }),
      ],
      providers: [
        AuthService,
        {
          provide: getModelToken(User.name),
          useValue: mockUserModel,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    model = module.get<Model<User>>(getModelToken(User.name));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('signUp', () => {
    it('creates a new user', async () => {
      const bcryptMk = jest
        .spyOn(bcrypt, 'hash')
        .mockResolvedValueOnce(mockUser.password);

      jest.spyOn(model, 'create').mockImplementationOnce(() => mockUser as any);
      jest.spyOn(APIFeatures, 'assignJwtToken').mockResolvedValueOnce(token);

      const result = await service.signUp({
        email: mockAuthDto.email,
        password: mockAuthDto.password,
        name: mockAuthDto.name,
      });

      expect(result).toEqual({ token });
      expect(bcryptMk).toHaveBeenCalledWith(mockAuthDto.password, 10);
      expect(model.create).toHaveBeenCalledWith({
        ...mockAuthDto,
        password: mockUser.password,
      });
    });

    it('throws an error for duplicate users', async () => {
      const bcryptMk = jest
        .spyOn(bcrypt, 'hash')
        .mockResolvedValueOnce(mockUser.password);

      jest.spyOn(model, 'create').mockImplementationOnce(() => {
        throw { code: 11000 };
      });

      await expect(
        service.signUp({
          email: mockAuthDto.email,
          password: mockAuthDto.password,
          name: mockAuthDto.name,
        }),
      ).rejects.toThrow(ConflictException);
      expect(bcryptMk).toHaveBeenCalledWith(mockAuthDto.password, 10);
      expect(model.create).toHaveBeenCalledWith({
        ...mockAuthDto,
        password: mockUser.password,
      });
    });
  });

  describe('login', () => {
    it('throws for invalid email', async () => {
      jest.spyOn(model, 'findOne').mockImplementationOnce(
        () =>
          ({
            select: jest.fn().mockResolvedValueOnce(null),
          } as any),
      );

      await expect(
        service.login({ email: 'invalid', password: mockUser.password }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('throws for invalid password', async () => {
      jest.spyOn(model, 'findOne').mockImplementationOnce(
        () =>
          ({
            select: jest.fn().mockResolvedValueOnce(mockUser),
          } as any),
      );

      jest.spyOn(bcrypt, 'compare').mockResolvedValueOnce(false);

      await expect(
        service.login({ email: 'invalid', password: mockUser.password }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('returns token on valid credentials', async () => {
      jest.spyOn(model, 'findOne').mockImplementationOnce(
        () =>
          ({
            select: jest.fn().mockResolvedValueOnce(mockUser),
          } as any),
      );

      jest.spyOn(bcrypt, 'compare').mockResolvedValueOnce(true);
      jest.spyOn(APIFeatures, 'assignJwtToken').mockResolvedValueOnce(token);

      const result = await service.login({
        email: 'invalid',
        password: mockUser.password,
      });

      expect(result.token).toEqual(token);
    });
  });
});
