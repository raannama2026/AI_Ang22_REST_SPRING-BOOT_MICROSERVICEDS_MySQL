package com.ai.product_service.dto;

import java.util.List;

public record ProductPageDto(List<ProductSummaryDto> content, long totalElements, int page, int size) {
}
