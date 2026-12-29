import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Observable } from 'rxjs';
import {
  CreateCategoryRequest,
  CreateImageRequest,
  CreateProductRequest,
  CreateVariantRequest,
  ErrorResponse,
  UpdateStockRequest,
} from '../models/product.model';
import { ProductService } from './product.service';

describe('ProductService', () => {
  let service: ProductService;
  let httpTestingController: HttpTestingController;
  const apiUrl = 'http://localhost:8082/api/v1';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(ProductService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('maps all category, product, variant, and image endpoints', () => {
    const categoryRequest: CreateCategoryRequest = { name: 'Books' };
    const productRequest: CreateProductRequest = {
      categoryId: 3,
      name: 'Yellow Shirt',
      description: 'Silk shirt',
      basePrice: 19.99,
      isActive: true,
    };
    const variantRequest: CreateVariantRequest = {
      size: 'Large',
      color: 'Green',
      stockQuantity: 3,
    };
    const stockRequest: UpdateStockRequest = { stockQuantity: 4 };
    const imageRequest: CreateImageRequest = {
      imageUrl: 'https://example.com/image.jpg',
      sortOrder: 1,
    };
    const endpoints: Array<{
      action: () => Observable<unknown>;
      method: string;
      path: string;
      body?: unknown;
    }> = [
      { action: () => service.getCategories(), method: 'GET', path: '/categories' },
      {
        action: () => service.getCategory(2),
        method: 'GET',
        path: '/categories/2',
      },
      {
        action: () => service.createCategory(categoryRequest),
        method: 'POST',
        path: '/categories',
        body: categoryRequest,
      },
      { action: () => service.getProducts(), method: 'GET', path: '/products' },
      {
        action: () => service.getProduct(7),
        method: 'GET',
        path: '/products/7',
      },
      {
        action: () => service.createProduct(productRequest),
        method: 'POST',
        path: '/products',
        body: productRequest,
      },
      {
        action: () => service.updateProduct(7, productRequest),
        method: 'PUT',
        path: '/products/7',
        body: productRequest,
      },
      {
        action: () => service.deleteProduct(7),
        method: 'DELETE',
        path: '/products/7',
      },
      {
        action: () => service.getProductVariants(7),
        method: 'GET',
        path: '/products/7/variants',
      },
      {
        action: () => service.getVariant(11),
        method: 'GET',
        path: '/variants/11',
      },
      {
        action: () => service.createVariant(7, variantRequest),
        method: 'POST',
        path: '/products/7/variants',
        body: variantRequest,
      },
      {
        action: () => service.updateVariantStock(11, stockRequest),
        method: 'PATCH',
        path: '/variants/11/stock',
        body: stockRequest,
      },
      {
        action: () => service.getProductImages(7),
        method: 'GET',
        path: '/products/7/images',
      },
      {
        action: () => service.createProductImage(7, imageRequest),
        method: 'POST',
        path: '/products/7/images',
        body: imageRequest,
      },
    ];

    endpoints.forEach((endpoint) => endpoint.action().subscribe());

    const requests = httpTestingController.match(() => true);
    expect(requests).toHaveLength(endpoints.length);
    requests.forEach((request, index) => {
      const endpoint = endpoints[index];
      expect(request.request.method).toBe(endpoint.method);
      expect(request.request.url).toBe(`${apiUrl}${endpoint.path}`);
      if (endpoint.body !== undefined) {
        expect(request.request.body).toEqual(endpoint.body);
      }

      request.flush(
        null,
        endpoint.method === 'DELETE' ? { status: 204, statusText: 'No Content' } : undefined,
      );
    });
  });

  it('serializes the catalog filters and pagination as query parameters', () => {
    service
      .getProducts({
        categoryId: 3,
        search: '  laptop  ',
        active: true,
        page: 2,
        size: 5,
      })
      .subscribe();

    const request = httpTestingController.expectOne(
      `${apiUrl}/products?categoryId=3&search=laptop&active=true&page=2&size=5`,
    );
    expect(request.request.method).toBe('GET');
    request.flush({ content: [], totalElements: 0, page: 2, size: 5 });
  });

  it('preserves the standard JSON error payload', () => {
    let response: ErrorResponse | undefined;

    service.getProducts().subscribe({
      error: (error: ErrorResponse) => (response = error),
    });

    httpTestingController.expectOne(`${apiUrl}/products`).flush(
      {
        timestamp: '2026-12-29T11:30:00Z',
        status: 404,
        error: 'Not Found',
        message: 'Products not found',
        path: '/api/v1/products',
      },
      { status: 404, statusText: 'Not Found' },
    );

    expect(response?.status).toBe(404);
    expect(response?.message).toBe('Products not found');
  });
});
