import { CurrencyPipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  EMPTY,
  finalize,
  Subject,
  switchMap,
  tap,
} from 'rxjs';
import { CategoryDto, ErrorResponse, ProductSummaryDto } from '../../models/product.model';
import { ProductService } from '../../services/product.service';
import { ProductImageService } from '../../services/product-image.service';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-product-catalog',
  imports: [CurrencyPipe, RouterLink],
  styleUrl: './product-catalog.component.css',
  templateUrl: './product-catalog.component.html',
})
export class ProductCatalogComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly productImageService = inject(ProductImageService);
  private readonly router = inject(Router);
  private readonly userService = inject(UserService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchChanges = new Subject<string>();
  private readonly productRequests = new Subject<void>();

  protected readonly categories = signal<CategoryDto[]>([]);
  protected readonly products = signal<ProductSummaryDto[]>([]);
  protected readonly selectedCategoryId = signal<number | null>(null);
  protected readonly searchTerm = signal('');
  protected readonly page = signal(0);
  protected readonly size = signal(10);
  protected readonly totalElements = signal(0);
  protected readonly loading = signal(true);
  protected readonly categoriesLoading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly categoriesErrorMessage = signal<string | null>(null);
  protected readonly currentUser = this.userService.currentUser;
  protected readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.totalElements() / this.size())),
  );
  protected readonly skeletonCards = Array.from({ length: 6 });

  ngOnInit(): void {
    this.searchChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.page.set(0);
        this.productRequests.next();
      });

    this.productRequests
      .pipe(
        switchMap(() => {
          this.loading.set(true);
          this.errorMessage.set(null);

          return this.productService
            .getProducts({
              categoryId: this.selectedCategoryId() ?? undefined,
              search: this.searchTerm(),
              active: true,
              page: this.page(),
              size: this.size(),
            })
            .pipe(
              tap((result) => {
                this.products.set(result.content);
                this.totalElements.set(result.totalElements);
                this.page.set(result.page);
                this.size.set(result.size);
              }),
              catchError((error: ErrorResponse) => {
                this.errorMessage.set(error.message);
                return EMPTY;
              }),
              finalize(() => this.loading.set(false)),
            );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();

    this.loadCategories();
    this.productRequests.next();
  }

  protected updateSearch(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) {
      return;
    }

    this.searchTerm.set(target.value);
    this.searchChanges.next(target.value);
  }

  protected clearSearch(): void {
    if (!this.searchTerm()) {
      return;
    }

    this.searchTerm.set('');
    this.searchChanges.next('');
  }

  protected selectCategory(categoryId: number | null): void {
    if (this.selectedCategoryId() === categoryId) {
      return;
    }

    this.selectedCategoryId.set(categoryId);
    this.page.set(0);
    this.productRequests.next();
  }

  protected goToPage(nextPage: number): void {
    if (nextPage < 0 || nextPage >= this.pageCount() || nextPage === this.page()) {
      return;
    }

    this.page.set(nextPage);
    this.productRequests.next();
  }

  protected retryProducts(): void {
    this.productRequests.next();
  }

  protected retryCategories(): void {
    this.loadCategories();
  }

  protected logout(): void {
    this.userService.logout();
    void this.router.navigateByUrl('/');
  }

  protected productDetailsUrl(productId: number): string {
    return `/product-catalog/${productId}`;
  }

  protected productImageUrl(product: ProductSummaryDto): string | null {
    return this.productImageService.catalogImage(product);
  }

  private loadCategories(): void {
    this.categoriesLoading.set(true);
    this.categoriesErrorMessage.set(null);

    this.productService
      .getCategories()
      .pipe(
        finalize(() => this.categoriesLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (categories) => this.categories.set(categories),
        error: (error: ErrorResponse) => this.categoriesErrorMessage.set(error.message),
      });
  }
}
