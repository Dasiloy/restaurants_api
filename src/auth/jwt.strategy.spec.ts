import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { Model } from 'mongoose';
import { JwtStrategy } from './jwt.strategy';
import { User, UserRoles } from './schemas/user.schema';

const mockUser = {
  _id: '61c0ccf11d7bf83d153d7c06',
  email: 'ghulam1@gmail.com',
  name: 'Ghulam',
  role: UserRoles.USER,
};

describe('JwtStrategy', () => {
  let model: Model<User>;
  let service: JwtStrategy;

  beforeEach(async () => {
    process.env.JWT_SECRET =
      'KLSDJF30945DJFDSK9345KJDFLKSD90485DSJFLKSDFJ349JFK';

    const module = await Test.createTestingModule({
      providers: [
        {
          provide: getModelToken(User.name),
          useValue: {
            findById: jest.fn(),
          },
        },
        JwtStrategy,
      ],
    }).compile();

    service = module.get(JwtStrategy);
    model = module.get<Model<User>>(getModelToken(User.name));
  });

  afterEach(() => {
    delete process.env.JWT_SECRET;
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validate', () => {
    it('throws for invalid user', async () => {
      jest.spyOn(model, 'findById').mockResolvedValueOnce(null);

      await expect(service.validate({ id: mockUser._id })).rejects.toThrow(
        'Login first to access this resource.',
      );
      expect(model.findById).toHaveBeenCalledWith(mockUser._id);
    });

    it('returns user data', async () => {
      jest.spyOn(model, 'findById').mockResolvedValueOnce(mockUser as any);

      await expect(service.validate({ id: mockUser._id })).resolves.toEqual(
        mockUser,
      );
      expect(model.findById).toHaveBeenCalledWith(mockUser._id);
    });
  });
});
