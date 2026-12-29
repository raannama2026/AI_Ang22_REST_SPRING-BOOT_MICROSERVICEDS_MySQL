package com.ai.product_service.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateVariantRequest(
        @NotBlank @Size(max = 100) String size,
        @NotBlank @Size(max = 100) String color,
        @NotNull @Min(0) Integer stockQuantity
) {
}
