package com.ai.product_service.dto;

import com.ai.product_service.entity.ProductImage;

public record ProductImageDto(Integer imageId, Integer productId, String imageUrl, Integer sortOrder) {
    public static ProductImageDto from(ProductImage image) {
        return new ProductImageDto(image.getImageId(), image.getProduct().getProductId(),
                image.getImageUrl(), image.getSortOrder());
    }
}
