import { Test, TestingModule } from '@nestjs/testing';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Restaurant } from './schemas/restaurant.schema';
import { RestaurantsService } from './restaurants.service';
import { UserRoles } from '../auth/schemas/user.schema';
import APIFeatures from '../utils/apiFeatures.utils';
import { BadRequestException, NotFoundException } from '@nestjs/common';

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
  name: 'Restaurant 4',
  _id: '61c4aa2ffaa767823d1687ef',
  createdAt: '2021-12-23T16:56:15.127Z',
  updatedAt: '2021-12-23T16:56:15.127Z',
};

const mockUser = {
  _id: '61c0ccf11d7bf83d153d7c06',
  email: 'ghulam1@gmail.com',
  name: 'Glam',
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

describe('RestaurantService', () => {
  const mockModel: any = {
    find: jest.fn(),
    create: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
  };

  let service: RestaurantsService;
  let model: Model<Restaurant>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RestaurantsService,
        {
          provide: getModelToken(Restaurant.name),
          useValue: mockModel,
        },
      ],
    }).compile();

    service = module.get<RestaurantsService>(RestaurantsService);
    model = module.get<Model<Restaurant>>(getModelToken(Restaurant.name));
  });

  it('Should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('FindAll', () => {
    it('returns restaurants lists', async () => {
      jest.spyOn(model, 'find').mockImplementationOnce(
        () =>
          ({
            limit: () => ({
              skip: jest.fn().mockResolvedValue([mockRestaurant]),
            }),
          } as unknown as any),
      );
      const restaurants = await service.findAll({});
      expect(restaurants).toEqual([mockRestaurant]);
    });
  });

  describe('Create', () => {
    it('creates a restaurant', async () => {
      jest
        .spyOn(APIFeatures, 'getRestaurantLocation')
        .mockResolvedValue(mockRestaurant.location);

      jest.spyOn(model, 'create').mockImplementationOnce(() => mockRestaurant);
      const restaurant = await service.create(
        mockRestaurantDto as any,
        mockUser as any,
      );
      expect(restaurant).toEqual(mockRestaurant);
    });
  });

  describe('FindById', () => {
    it('returns a restaurant by id', async () => {
      jest
        .spyOn(model, 'findById')
        .mockImplementationOnce(() => mockRestaurant as any);
      const restaurant = await service.findById(mockRestaurant._id);
      expect(restaurant).toEqual(mockRestaurant);
    });

    it('throws for bad id', async () => {
      await expect(service.findById('bad_id')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('throws for restaurant not found', async () => {
      jest.spyOn(model, 'findById').mockImplementationOnce(() => null);

      try {
        await service.findById(mockRestaurant._id);
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
      }
    });
  });

  describe('Update Restaurant', () => {
    it('updates restaurant by id', async () => {
      const data = { name: 'updated Restaurant' };
      jest
        .spyOn(model, 'findByIdAndUpdate')
        .mockResolvedValueOnce(Object.assign({}, mockRestaurant, data) as any);

      const updatedRestaurant = await service.updateById(
        mockRestaurant._id,
        data as any,
      );
      expect(updatedRestaurant.name).toBe(data.name);
    });
  });

  describe('Delete  Restaurant', () => {
    it('deletes restaurant by id', async () => {
      jest
        .spyOn(model, 'findByIdAndDelete')
        .mockResolvedValueOnce(mockRestaurant as any);

      const result = await service.deleteById(mockRestaurant._id);

      expect(result).toEqual(mockRestaurant);
    });
  });

  describe('Upload Images', () => {
    it('upload restaurants images', async () => {
      jest.spyOn(APIFeatures, 'upload').mockResolvedValueOnce(mockImages);
      jest.spyOn(model, 'findByIdAndUpdate').mockResolvedValueOnce({
        ...mockRestaurant,
        images: mockImages,
      } as any);

      const updatedRestaurant = await service.uploadImages(
        mockRestaurant._id,
        [],
      );

      expect(updatedRestaurant.images).toEqual(mockImages);
    });
  });

  describe('Upload Images', () => {
    it('upload restaurants images', async () => {
      jest.spyOn(APIFeatures, 'upload').mockResolvedValueOnce(mockImages);
      jest.spyOn(model, 'findByIdAndUpdate').mockResolvedValueOnce({
        ...mockRestaurant,
        images: mockImages,
      } as any);

      const updatedRestaurant = await service.uploadImages(
        mockRestaurant._id,
        [],
      );

      expect(updatedRestaurant.images).toEqual(mockImages);
    });
  });

  describe('Delete Images', () => {
    it('deletes restaurants images', async () => {
      jest.spyOn(APIFeatures, 'deleteImages').mockResolvedValueOnce(true);

      const result = await service.deleteImages(mockImages);

      expect(result).toBe(true);
    });
  });
});
