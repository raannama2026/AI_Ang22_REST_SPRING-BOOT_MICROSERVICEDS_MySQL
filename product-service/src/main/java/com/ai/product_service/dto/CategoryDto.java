package com.ai.product_service.dto;

import com.ai.product_service.entity.Category;

public record CategoryDto(Integer categoryId, String name) {

    public static CategoryDto from(Category category) {
        return new CategoryDto(category.getCategoryId(), category.getName());
    }
}
