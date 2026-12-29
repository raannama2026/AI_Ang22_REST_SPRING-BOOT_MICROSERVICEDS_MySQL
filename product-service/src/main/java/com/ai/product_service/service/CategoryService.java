package com.ai.product_service.service;

import com.ai.product_service.dto.CategoryDto;
import com.ai.product_service.dto.CreateCategoryRequest;
import com.ai.product_service.entity.Category;
import com.ai.product_service.exception.ResourceNotFoundException;
import com.ai.product_service.repository.CategoryRepository;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final Counter listRequests;
    private final Counter getRequests;
    private final Counter createSuccesses;
    private final Counter notFoundFailures;

    public CategoryService(CategoryRepository categoryRepository, MeterRegistry meterRegistry) {
        this.categoryRepository = categoryRepository;
        this.listRequests = meterRegistry.counter("product.category.list.requests");
        this.getRequests = meterRegistry.counter("product.category.get.requests");
        this.createSuccesses = meterRegistry.counter("product.category.create.successes");
        this.notFoundFailures = meterRegistry.counter("product.category.not_found");
    }

    @Transactional(readOnly = true)
    public List<CategoryDto> getAllCategories() {
        listRequests.increment();
        return categoryRepository.findAll(Sort.by(Sort.Direction.ASC, "categoryId"))
                .stream()
                .map(CategoryDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public CategoryDto getCategoryById(Integer categoryId) {
        getRequests.increment();
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> {
                    notFoundFailures.increment();
                    return new ResourceNotFoundException("Category not found with id: " + categoryId);
                });
        return CategoryDto.from(category);
    }

    @Transactional
    public CategoryDto createCategory(CreateCategoryRequest request) {
        Category category = categoryRepository.save(new Category(request.name().trim()));
        createSuccesses.increment();
        return CategoryDto.from(category);
    }
}
