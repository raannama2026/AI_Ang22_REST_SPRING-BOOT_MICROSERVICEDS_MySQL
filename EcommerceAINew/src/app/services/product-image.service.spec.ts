import { TestBed } from '@angular/core/testing';
import { ProductDetailDto, ProductSummaryDto } from '../models/product.model';
import { ProductImageService } from './product-image.service';

describe('ProductImageService', () => {
  let service: ProductImageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProductImageService);
  });

  it('uses the bundled product photo when the API has a placeholder URL', () => {
    const product: ProductSummaryDto = {
      productId: 1,
      categoryId: 1,
      categoryName: 'Smartphones',
      name: 'Galaxy Pro 5G',
      description: 'Phone',
      basePrice: 69999,
      isActive: true,
      thumbnailUrl: 'https://example.com/images/galaxy-pro-front.jpg',
    };

    expect(service.catalogImage(product)).toBe('/Galaxy-Pro-5G.jpeg');
  });

  it('normalizes bundled paths and drops placeholder example.com URLs', () => {
    const product: ProductDetailDto = {
      productId: 1,
      categoryId: 1,
      categoryName: 'Smartphones',
      name: 'Unknown product',
      description: 'Phone',
      basePrice: 100,
      isActive: true,
      variants: [],
      images: [
        {
          imageId: 1,
          productId: 1,
          imageUrl: '/public/Galaxy-Pro-5G.jpeg',
          sortOrder: 1,
        },
        {
          imageId: 2,
          productId: 1,
          imageUrl: 'https://example.com/images/unknown-product.jpg',
          sortOrder: 2,
        },
      ],
    };

    expect(service.detailImages(product)).toEqual([
      {
        imageId: 1,
        productId: 1,
        imageUrl: '/Galaxy-Pro-5G.jpeg',
        sortOrder: 1,
      },
    ]);
  });
});
