import { Injectable } from '@angular/core';
import { ProductDetailDto, ProductImageDto, ProductSummaryDto } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductImageService {
  private readonly localImages: Readonly<Record<string, readonly string[]>> = {
    'Galaxy Pro 5G': ['/Galaxy-Pro-5G.jpeg', '/Galaxy-Pro-5G1.jpeg'],
    'Pixel Lite 5G': [
      '/Pixel-Lite-5G.jpeg',
      '/Pixel-Lite-5G1.jpeg',
      '/Pixel-Lite-5G2.jpeg',
      '/Pixel-Lite-5G3.jpeg',
    ],
    'UltraBook X14': ['/UltraBook-X14.jpeg', '/UltraBook-X141.jpeg'],
    'Creator Studio 16': ['/Creator-Studio-16.jpeg', '/Creator-Studio-161.jpeg'],
    'SoundMax ANC Headphones': ['/SoundMax-ANC-Headphones.jpeg', '/SoundMax-ANC-Headphones1.jpeg'],
    'USB-C Fast Charger 65W': ['/USB-C-Fast-Charger-65W.jpeg', '/USB-C-Fast-Charger-65W1.jpeg'],
  };
  private readonly localAssetPaths = new Set(Object.values(this.localImages).flat());

  catalogImage(product: ProductSummaryDto): string | null {
    const localImage = this.localImages[product.name]?.[0];
    if (localImage) {
      return localImage;
    }

    return this.normalizeUrl(product.thumbnailUrl);
  }

  detailImages(product: ProductDetailDto): ProductImageDto[] {
    const localImages = this.localImages[product.name];
    if (localImages) {
      return localImages.map((imageUrl, index) => ({
        imageId: product.images[index]?.imageId ?? index + 1,
        productId: product.productId,
        imageUrl,
        sortOrder: index + 1,
      }));
    }

    return product.images.flatMap((image) => {
      const imageUrl = this.normalizeUrl(image.imageUrl);
      return imageUrl ? [{ ...image, imageUrl }] : [];
    });
  }

  private normalizeUrl(url: string | null): string | null {
    if (!url) {
      return null;
    }

    if (/^https?:\/\/(?:www\.)?example\.com(?:\/|$)/i.test(url)) {
      return null;
    }

    if (/^\/?public\//.test(url)) {
      const localPath = url.replace(/^\/?public\//, '/');
      return this.localAssetPaths.has(localPath) ? localPath : null;
    }

    return url;
  }
}
