package com.ai.product_service.dto;

import com.ai.product_service.entity.Product;
import java.math.BigDecimal;
import java.util.List;

public record ProductDetailDto(Integer productId, String name, String description, BigDecimal basePrice,
                               boolean isActive, Integer categoryId, String categoryName,
                               List<ProductVariantDto> variants, List<ProductImageDto> images) {
    public static ProductDetailDto from(Product product, List<ProductVariantDto> variants,
                                        List<ProductImageDto> images) {
        return new ProductDetailDto(product.getProductId(), product.getName(), product.getDescription(),
                product.getBasePrice(), product.isActive(), product.getCategory().getCategoryId(),
                product.getCategory().getName(), variants, images);
    }
}
