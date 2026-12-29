package com.ai.product_service.dto;

import com.ai.product_service.entity.Product;

public record ProductSummaryDto(Integer productId, String name, String description, java.math.BigDecimal basePrice,
                                boolean isActive, Integer categoryId, String categoryName, String thumbnailUrl) {
    public static ProductSummaryDto from(Product product, String thumbnailUrl) {
        return new ProductSummaryDto(product.getProductId(), product.getName(), product.getDescription(),
                product.getBasePrice(), product.isActive(), product.getCategory().getCategoryId(),
                product.getCategory().getName(), thumbnailUrl);
    }
}
