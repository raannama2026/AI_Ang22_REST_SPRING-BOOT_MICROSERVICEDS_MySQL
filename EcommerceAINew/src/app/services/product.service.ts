import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import {
  CategoryDto,
  CreateCategoryRequest,
  CreateImageRequest,
  CreateProductRequest,
  CreateVariantRequest,
  ErrorResponse,
  ProductCatalogQuery,
  ProductDetailDto,
  ProductImageDto,
  ProductPageDto,
  ProductVariantDto,
  UpdateStockRequest,
} from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8082/api/v1';

  getCategories(): Observable<CategoryDto[]> {
    return this.request(this.http.get<CategoryDto[]>(`${this.apiUrl}/categories`));
  }

  getCategory(categoryId: number): Observable<CategoryDto> {
    return this.request(this.http.get<CategoryDto>(`${this.apiUrl}/categories/${categoryId}`));
  }

  createCategory(request: CreateCategoryRequest): Observable<CategoryDto> {
    return this.request(this.http.post<CategoryDto>(`${this.apiUrl}/categories`, request));
  }

  getProducts(query: ProductCatalogQuery = {}): Observable<ProductPageDto> {
    let params = new HttpParams();
    if (query.categoryId !== undefined) {
      params = params.set('categoryId', query.categoryId);
    }
    if (query.search?.trim()) {
      params = params.set('search', query.search.trim());
    }
    if (query.active !== undefined) {
      params = params.set('active', query.active);
    }
    if (query.page !== undefined) {
      params = params.set('page', query.page);
    }
    if (query.size !== undefined) {
      params = params.set('size', query.size);
    }

    return this.request(this.http.get<ProductPageDto>(`${this.apiUrl}/products`, { params }));
  }

  getProduct(productId: number): Observable<ProductDetailDto> {
    return this.request(this.http.get<ProductDetailDto>(`${this.apiUrl}/products/${productId}`));
  }

  createProduct(request: CreateProductRequest): Observable<ProductDetailDto> {
    return this.request(this.http.post<ProductDetailDto>(`${this.apiUrl}/products`, request));
  }

  updateProduct(productId: number, request: CreateProductRequest): Observable<ProductDetailDto> {
    return this.request(
      this.http.put<ProductDetailDto>(`${this.apiUrl}/products/${productId}`, request),
    );
  }

  deleteProduct(productId: number): Observable<void> {
    return this.request(this.http.delete<void>(`${this.apiUrl}/products/${productId}`));
  }

  getProductVariants(productId: number): Observable<ProductVariantDto[]> {
    return this.request(
      this.http.get<ProductVariantDto[]>(`${this.apiUrl}/products/${productId}/variants`),
    );
  }

  getVariant(variantId: number): Observable<ProductVariantDto> {
    return this.request(this.http.get<ProductVariantDto>(`${this.apiUrl}/variants/${variantId}`));
  }

  createVariant(productId: number, request: CreateVariantRequest): Observable<ProductVariantDto> {
    return this.request(
      this.http.post<ProductVariantDto>(`${this.apiUrl}/products/${productId}/variants`, request),
    );
  }

  updateVariantStock(
    variantId: number,
    request: UpdateStockRequest,
  ): Observable<ProductVariantDto> {
    return this.request(
      this.http.patch<ProductVariantDto>(`${this.apiUrl}/variants/${variantId}/stock`, request),
    );
  }

  getProductImages(productId: number): Observable<ProductImageDto[]> {
    return this.request(
      this.http.get<ProductImageDto[]>(`${this.apiUrl}/products/${productId}/images`),
    );
  }

  createProductImage(productId: number, request: CreateImageRequest): Observable<ProductImageDto> {
    return this.request(
      this.http.post<ProductImageDto>(`${this.apiUrl}/products/${productId}/images`, request),
    );
  }

  private request<T>(request: Observable<T>): Observable<T> {
    return request.pipe(
      catchError((error: unknown) => throwError(() => this.toErrorResponse(error))),
    );
  }

  private toErrorResponse(error: unknown): ErrorResponse {
    const httpError = error instanceof HttpErrorResponse ? error : null;
    let payload: unknown = httpError?.error;

    if (typeof payload === 'string') {
      try {
        payload = JSON.parse(payload);
      } catch {
        payload = null;
      }
    }

    if (this.isRecord(payload) && typeof payload['message'] === 'string') {
      return {
        timestamp:
          typeof payload['timestamp'] === 'string'
            ? payload['timestamp']
            : new Date().toISOString(),
        status:
          typeof payload['status'] === 'number' ? payload['status'] : (httpError?.status ?? 0),
        error:
          typeof payload['error'] === 'string'
            ? payload['error']
            : (httpError?.statusText ?? 'Request failed'),
        message: payload['message'],
        path:
          typeof payload['path'] === 'string' ? payload['path'] : (httpError?.url ?? this.apiUrl),
      };
    }

    const status = httpError?.status ?? 0;
    return {
      timestamp: new Date().toISOString(),
      status,
      error: status === 0 ? 'Network Error' : (httpError?.statusText ?? 'Request failed'),
      message:
        status === 0
          ? 'Unable to connect to the product service. Please try again.'
          : 'The product service returned an unexpected response. Please try again.',
      path: httpError?.url ?? this.apiUrl,
    };
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }
}
