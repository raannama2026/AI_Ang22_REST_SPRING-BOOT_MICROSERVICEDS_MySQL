export interface CategoryDto {
  categoryId: number;
  name: string;
}

export interface CreateCategoryRequest {
  name: string;
}

export interface ProductSummaryDto {
  productId: number;
  categoryId: number;
  categoryName: string;
  name: string;
  description: string;
  basePrice: number;
  isActive: boolean;
  thumbnailUrl: string | null;
}

export interface ProductPageDto {
  content: ProductSummaryDto[];
  totalElements: number;
  page: number;
  size: number;
}

export interface ProductDetailDto {
  productId: number;
  categoryId: number;
  categoryName: string;
  name: string;
  description: string;
  basePrice: number;
  isActive: boolean;
  variants: ProductVariantDto[];
  images: ProductImageDto[];
}

export interface CreateProductRequest {
  categoryId: number;
  name: string;
  description: string;
  basePrice: number;
  isActive: boolean;
}

export interface ProductVariantDto {
  variantId: number;
  productId: number;
  size: string;
  color: string;
  stockQuantity: number;
}

export interface CreateVariantRequest {
  size: string;
  color: string;
  stockQuantity: number;
}

export interface UpdateStockRequest {
  stockQuantity: number;
}

export interface ProductImageDto {
  imageId: number;
  productId: number;
  imageUrl: string;
  sortOrder: number;
}

export interface CreateImageRequest {
  imageUrl: string;
  sortOrder: number;
}

export interface ProductCatalogQuery {
  categoryId?: number;
  search?: string;
  active?: boolean;
  page?: number;
  size?: number;
}

export interface ErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
}
