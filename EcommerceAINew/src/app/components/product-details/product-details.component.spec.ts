import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { ProductDetailsComponent } from './product-details.component';

describe('ProductDetailsComponent', () => {
  let httpTestingController: HttpTestingController;
  const apiUrl = 'http://localhost:8082/api/v1';

  beforeEach(() => {
    const paramMap = convertToParamMap({ productId: '5' });
    TestBed.configureTestingModule({
      imports: [ProductDetailsComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(paramMap), snapshot: { paramMap } },
        },
      ],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('loads details, shows ordered images and variants, and caps quantity at stock', () => {
    const fixture = TestBed.createComponent(ProductDetailsComponent);
    fixture.detectChanges();

    const request = httpTestingController.expectOne(`${apiUrl}/products/5`);
    expect(request.request.method).toBe('GET');
    request.flush({
      productId: 5,
      categoryId: 1,
      categoryName: 'Smartphones',
      name: 'Galaxy Pro 5G',
      description: 'A powerful everyday phone.',
      basePrice: 69999,
      isActive: true,
      variants: [
        {
          variantId: 12,
          productId: 5,
          size: '128GB',
          color: 'Phantom Black',
          stockQuantity: 2,
        },
        {
          variantId: 13,
          productId: 5,
          size: '256GB',
          color: 'Titanium Blue',
          stockQuantity: 0,
        },
      ],
      images: [
        {
          imageId: 21,
          productId: 5,
          imageUrl: 'https://example.com/front.jpg',
          sortOrder: 1,
        },
        {
          imageId: 22,
          productId: 5,
          imageUrl: 'https://example.com/back.jpg',
          sortOrder: 2,
        },
      ],
    });

    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Galaxy Pro 5G');
    expect(compiled.querySelectorAll('.thumbnail')).toHaveLength(2);
    expect(compiled.textContent).toContain('Low stock · 2 available');

    const increase = compiled.querySelector(
      'button[aria-label="Increase quantity"]',
    ) as HTMLButtonElement;
    increase.click();
    fixture.detectChanges();
    expect(compiled.querySelector('.quantity-control')?.textContent).toContain('2');
    expect(increase.disabled).toBe(true);

    const unavailableVariant = compiled.querySelectorAll('.variant-option')[1] as HTMLButtonElement;
    expect(unavailableVariant.disabled).toBe(true);

    const thumbnail = compiled.querySelectorAll('.thumbnail')[1] as HTMLButtonElement;
    thumbnail.click();
    fixture.detectChanges();
    expect(compiled.querySelector('.hero-image img')?.getAttribute('src')).toBe(
      '/Galaxy-Pro-5G1.jpeg',
    );
  });
});
