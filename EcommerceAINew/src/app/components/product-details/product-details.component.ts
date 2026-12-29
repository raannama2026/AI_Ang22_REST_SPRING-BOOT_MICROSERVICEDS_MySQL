import { CurrencyPipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, EMPTY, finalize, map, switchMap, tap } from 'rxjs';
import {
  ErrorResponse,
  ProductDetailDto,
  ProductImageDto,
  ProductVariantDto,
} from '../../models/product.model';
import { ProductService } from '../../services/product.service';
import { ProductImageService } from '../../services/product-image.service';

@Component({
  selector: 'app-product-details',
  imports: [CurrencyPipe, RouterLink],
  styleUrl: './product-details.component.css',
  templateUrl: './product-details.component.html',
})
export class ProductDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly productService = inject(ProductService);
  private readonly productImageService = inject(ProductImageService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly product = signal<ProductDetailDto | null>(null);
  protected readonly selectedImage = signal<ProductImageDto | null>(null);
  protected readonly selectedVariant = signal<ProductVariantDto | null>(null);
  protected readonly quantity = signal(1);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly images = computed(() => {
    const product = this.product();
    return product ? this.productImageService.detailImages(product) : [];
  });

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        map((params) => Number(params.get('productId'))),
        switchMap((productId) => {
          if (!Number.isSafeInteger(productId) || productId <= 0) {
            this.product.set(null);
            this.loading.set(false);
            this.errorMessage.set('The requested product ID is invalid.');
            return EMPTY;
          }

          this.loading.set(true);
          this.errorMessage.set(null);

          return this.productService.getProduct(productId).pipe(
            tap((product) => {
              this.product.set(product);
              this.selectedImage.set(this.productImageService.detailImages(product)[0] ?? null);
              this.selectedVariant.set(product.variants[0] ?? null);
              this.quantity.set(1);
            }),
            catchError((error: ErrorResponse) => {
              this.product.set(null);
              this.errorMessage.set(error.message);
              return EMPTY;
            }),
            finalize(() => this.loading.set(false)),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  protected selectImage(image: ProductImageDto): void {
    this.selectedImage.set(image);
  }

  protected selectVariant(variant: ProductVariantDto): void {
    this.selectedVariant.set(variant);
    this.quantity.set(variant.stockQuantity > 0 ? 1 : 0);
  }

  protected decreaseQuantity(): void {
    this.quantity.update((quantity) => Math.max(1, quantity - 1));
  }

  protected increaseQuantity(): void {
    const stock = this.selectedVariant()?.stockQuantity ?? 0;
    this.quantity.update((quantity) => Math.min(stock, quantity + 1));
  }

  protected retry(): void {
    const productId = Number(this.route.snapshot.paramMap.get('productId'));
    if (!Number.isSafeInteger(productId) || productId <= 0) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);
    this.productService
      .getProduct(productId)
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (product) => {
          this.product.set(product);
          this.selectedImage.set(this.productImageService.detailImages(product)[0] ?? null);
          this.selectedVariant.set(product.variants[0] ?? null);
          this.quantity.set(1);
        },
        error: (error: ErrorResponse) => {
          this.product.set(null);
          this.errorMessage.set(error.message);
        },
      });
  }
}
