import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/login/login').then((module) => module.LoginComponent),
  },
  {
    path: 'product-catalog',
    loadComponent: () =>
      import('./components/product-catalog/product-catalog.component').then(
        (module) => module.ProductCatalogComponent,
      ),
  },
  {
    path: 'product-catalog/:productId',
    loadComponent: () =>
      import('./components/product-details/product-details.component').then(
        (module) => module.ProductDetailsComponent,
      ),
  },
  {
    path: 'products',
    redirectTo: 'product-catalog',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
