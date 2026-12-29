package com.ai.product_service.dto;

import com.ai.product_service.entity.ProductVariant;

public record ProductVariantDto(Integer variantId, Integer productId, String size, String color, Integer stockQuantity) {
    public static ProductVariantDto from(ProductVariant variant) {
        return new ProductVariantDto(variant.getVariantId(), variant.getProduct().getProductId(),
                variant.getSize(), variant.getColor(), variant.getStockQuantity());
    }
}
