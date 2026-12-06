import { ForbiddenException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { PassportModule } from '@nestjs/passport';
import { Test, TestingModule } from '@nestjs/testing';
import { Model } from 'mongoose';
import { UserRoles } from '../auth/schemas/user.schema';

import { RestaurantsController } from './restaurants.controller';
import { RestaurantsService } from './restaurants.service';

const mockRestaurant = {
  user: '61c0ccf11d7bf83d153d7c06',
  menu: [],
  location: {
    type: 'Point',
    coordinates: [-77.376204, 38.492151],
    formattedAddress: '200 Olympic Dr, Stafford, VA 22554-7763, US',
    city: 'Stafford',
    state: 'VA',
    zipcode: '22554-7763',
    country: 'US',
  },
  images: [],
  category: 'Fast Food',
  address: '200 Olympic Dr, Stafford, VS, 22554',
  phoneNo: 9788246116,
  email: 'ghulam@gamil.com',
  description: 'This is just a description',
  name: 'Retaurant 4',
  _id: '61c4aa2ffaa767823d1687ef',
  createdAt: '2021-12-23T16:56:15.127Z',
  updatedAt: '2021-12-23T16:56:15.127Z',
};

const mockUser = {
  _id: '61c0ccf11d7bf83d153d7c06',
  email: 'ghulam1@gmail.com',
  name: 'Ghulam',
  role: UserRoles.USER,
};

const mockImages = [
  {
    ETag: '"f130032ca8fc855c9687e8e14e8f10df"',
    Location:
      'https://restarurant-api-bucket.s3.amazonaws.com/restaurants/image1.jpeg',
    key: 'restaurants/image1.jpeg',
    Key: 'restaurants/image1.jpeg',
    Bucket: 'restarurant-api-bucket',
  },
];

const mockRestaurantDto = {
  category: 'Fast Food',
  address: '200 Olympic Dr, Stafford, VS, 22554',
  phoneNo: 9788246116,
  email: 'ghulam@gamil.com',
  description: 'This is just a description',
  name: 'Restaurant 4',
};

const mockRestaurantService = {
  findAll: jest.fn().mockResolvedValueOnce([mockRestaurant]),
  create: jest.fn(),
  findById: jest.fn().mockResolvedValueOnce(mockRestaurant),
  updateById: jest.fn(),
  deleteImages: jest.fn(),
  deleteById: jest.fn().mockResolvedValueOnce({ deleted: true }),
  uploadImages: jest.fn(),
};

describe('RestaurantsController', () => {
  let service: RestaurantsService;
  let controller: RestaurantsController;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [RestaurantsController],
      imports: [PassportModule.register({ defaultStrategy: 'jwt' })],
      providers: [
        {
          provide: RestaurantsService,
          useValue: mockRestaurantService,
        },
      ],
    }).compile();

    service = module.get(RestaurantsService);
    controller = module.get(RestaurantsController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getAllRestaurants', () => {
    it('should return restaurants list', async () => {
      const query = { name: 'restaurant' };
      const result = await controller.getAllRestaurants(query);

      expect(result).toEqual([mockRestaurant]);
      expect(service.findAll).toHaveBeenCalledWith(query);
    });
  });

  describe('createRestaurant', () => {
    it('creates a new restaurant', async () => {
      jest
        .spyOn(service, 'create')
        .mockResolvedValueOnce(mockRestaurant as any);
      const result = await controller.createRestaurant(
        mockRestaurantDto as any,
        mockUser as any,
      );

      expect(result).toEqual(mockRestaurant);
      expect(service.create).toHaveBeenCalledTimes(1);
    });
  });

  describe('getRestaurant', () => {
    it('returns a single restaurant', async () => {
      const result = await controller.getRestaurant(mockRestaurant._id);

      expect(result).toEqual(mockRestaurant);
      expect(service.findById).toHaveBeenCalledTimes(1);
    });
  });

  describe('updateRestaurant', () => {
    it('throws error for authorized access', async () => {
      const updates = {
        name: 'updated',
      };
      jest.spyOn(service, 'findById').mockResolvedValueOnce({
        ...mockRestaurant,
        user: '61c0ccf11d7bf83d153d7c08',
      } as any);

      await expect(
        controller.updateRestaurant(
          mockRestaurant._id,
          { name: 'updated' } as any,
          mockUser as any,
        ),
      ).rejects.toThrow(ForbiddenException);
      expect(service.updateById).not.toHaveBeenCalled();
    });

    it('updates a restaurant', async () => {
      const updates = {
        name: 'updated',
      };
      jest
        .spyOn(service, 'findById')
        .mockResolvedValueOnce(mockRestaurant as any);
      jest.spyOn(service, 'updateById').mockResolvedValueOnce({
        ...mockRestaurant,
        name: updates.name,
      } as any);
      const result = await controller.updateRestaurant(
        mockRestaurant._id,
        { name: 'updated' } as any,
        mockUser as any,
      );

      expect(result.name).toEqual(updates.name);
      expect(service.findById).toHaveBeenCalledWith(mockRestaurant._id);
      expect(service.updateById).toHaveBeenCalledWith(
        mockRestaurant._id,
        updates,
      );
    });
  });

  describe('deleteRestaurant', () => {
    it('throws error for authorized access', async () => {
      jest.spyOn(service, 'findById').mockResolvedValueOnce({
        ...mockRestaurant,
        user: '61c0ccf11d7bf83d153d7c08',
      } as any);

      await expect(
        controller.deleteRestaurant(mockRestaurant._id, mockUser as any),
      ).rejects.toThrow(ForbiddenException);
      expect(service.findById).toHaveBeenCalledWith(mockRestaurant._id);
      expect(service.deleteImages).not.toHaveBeenCalled();
    });

    it('does not delete restaurant when images are not deleted', async () => {
      jest
        .spyOn(service, 'findById')
        .mockResolvedValueOnce(mockRestaurant as any);
      jest.spyOn(service, 'deleteImages').mockResolvedValueOnce(false);
      const result = await controller.deleteRestaurant(
        mockRestaurant._id,
        mockUser as any,
      );

      expect(result.deleted).toEqual(false);
      expect(service.findById).toHaveBeenCalledWith(mockRestaurant._id);
      expect(service.deleteImages).toHaveBeenCalled();
      expect(service.deleteById).not.toHaveBeenCalled();
    });

    it('deletes a restaurant and its images', async () => {
      jest
        .spyOn(service, 'findById')
        .mockResolvedValueOnce(mockRestaurant as any);
      jest.spyOn(service, 'deleteImages').mockResolvedValueOnce(true);
      const result = await controller.deleteRestaurant(
        mockRestaurant._id,
        mockUser as any,
      );

      expect(result.deleted).toEqual(true);
      expect(service.findById).toHaveBeenCalledWith(mockRestaurant._id);
      expect(service.deleteImages).toHaveBeenCalled();
      expect(service.deleteById).toHaveBeenCalled();
    });
  });
});
