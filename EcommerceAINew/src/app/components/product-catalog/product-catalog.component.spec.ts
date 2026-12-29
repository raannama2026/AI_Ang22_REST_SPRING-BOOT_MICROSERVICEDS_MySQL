import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ProductCatalogComponent } from './product-catalog.component';

describe('ProductCatalogComponent', () => {
  let httpTestingController: HttpTestingController;
  const apiUrl = 'http://localhost:8082/api/v1';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ProductCatalogComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('loads categories and products, then debounces catalog searches', async () => {
    const fixture = TestBed.createComponent(ProductCatalogComponent);
    fixture.detectChanges();

    httpTestingController
      .expectOne(`${apiUrl}/categories`)
      .flush([{ categoryId: 1, name: 'Smartphones' }]);

    const initialProducts = httpTestingController.expectOne(
      (request) =>
        request.url === `${apiUrl}/products` &&
        request.params.get('active') === 'true' &&
        request.params.get('page') === '0' &&
        request.params.get('size') === '10',
    );
    initialProducts.flush({
      content: [],
      totalElements: 0,
      page: 0,
      size: 10,
    });

    fixture.detectChanges();
    const search = fixture.nativeElement.querySelector('input[type="search"]') as HTMLInputElement;
    search.value = 'Galaxy';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    httpTestingController.expectNone(
      (request) =>
        request.url === `${apiUrl}/products` && request.params.get('search') === 'Galaxy',
    );

    await new Promise((resolve) => setTimeout(resolve, 350));

    const searchRequest = httpTestingController.expectOne(
      (request) =>
        request.url === `${apiUrl}/products` && request.params.get('search') === 'Galaxy',
    );
    searchRequest.flush({
      content: [],
      totalElements: 0,
      page: 0,
      size: 10,
    });

    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No products found');
  });

  it('links each catalog card to that product details route', () => {
    const fixture = TestBed.createComponent(ProductCatalogComponent);
    fixture.detectChanges();

    httpTestingController
      .expectOne(`${apiUrl}/categories`)
      .flush([{ categoryId: 1, name: 'Smartphones' }]);
    httpTestingController
      .expectOne(
        (request) =>
          request.url === `${apiUrl}/products` && request.params.get('active') === 'true',
      )
      .flush({
        content: [
          {
            productId: 42,
            categoryId: 1,
            categoryName: 'Smartphones',
            name: 'Galaxy Pro 5G',
            description: 'Everyday phone',
            basePrice: 69999,
            isActive: true,
            thumbnailUrl: null,
          },
        ],
        totalElements: 1,
        page: 0,
        size: 10,
      });

    fixture.detectChanges();
    const card = fixture.nativeElement.querySelector('.product-card') as HTMLAnchorElement;
    expect(card.getAttribute('href')).toBe('/product-catalog/42');
    expect(card.textContent).toContain('View details');
    expect(card.querySelector('.product-image img')?.getAttribute('src')).toBe(
      '/Galaxy-Pro-5G.jpeg',
    );
  });
});
