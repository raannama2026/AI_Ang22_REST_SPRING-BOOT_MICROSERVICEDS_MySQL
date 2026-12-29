package com.ai.product_service.service;

import com.ai.product_service.dto.CreateProductRequest;
import com.ai.product_service.dto.ProductDetailDto;
import com.ai.product_service.dto.ProductImageDto;
import com.ai.product_service.dto.ProductPageDto;
import com.ai.product_service.dto.ProductSummaryDto;
import com.ai.product_service.dto.ProductVariantDto;
import com.ai.product_service.entity.Category;
import com.ai.product_service.entity.Product;
import com.ai.product_service.exception.ResourceNotFoundException;
import com.ai.product_service.repository.CategoryRepository;
import com.ai.product_service.repository.ProductImageRepository;
import com.ai.product_service.repository.ProductRepository;
import com.ai.product_service.repository.ProductVariantRepository;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Timer;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductVariantRepository variantRepository;
    private final ProductImageRepository imageRepository;
    private final MeterRegistry meterRegistry;

    public ProductService(ProductRepository productRepository, CategoryRepository categoryRepository,
                          ProductVariantRepository variantRepository, ProductImageRepository imageRepository,
                          MeterRegistry meterRegistry) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.variantRepository = variantRepository;
        this.imageRepository = imageRepository;
        this.meterRegistry = meterRegistry;
    }

    @Transactional(readOnly = true)
    public ProductPageDto getProducts(Integer categoryId, String search, Boolean active, int page, int size) {
        meterRegistry.counter("product.catalog.queries").increment();
        Timer.Sample sample = Timer.start(meterRegistry);
        try {
            Page<Product> products = productRepository.search(categoryId, normalizeSearch(search), active,
                    PageRequest.of(page, size, Sort.by(Sort.Direction.ASC, "productId")));
            List<Integer> productIds = products.getContent().stream().map(Product::getProductId).toList();
            Map<Integer, String> thumbnails = new HashMap<>();
            if (!productIds.isEmpty()) {
                for (var image : imageRepository.findByProductProductIdInOrderByProductProductIdAscSortOrderAscImageIdAsc(productIds)) {
                    thumbnails.putIfAbsent(image.getProduct().getProductId(), image.getImageUrl());
                }
            }
            List<ProductSummaryDto> content = products.getContent().stream()
                    .map(product -> ProductSummaryDto.from(product, thumbnails.get(product.getProductId())))
                    .toList();
            return new ProductPageDto(content, products.getTotalElements(), products.getNumber(), products.getSize());
        } finally {
            sample.stop(meterRegistry.timer("product.catalog.query.duration"));
        }
    }

    @Transactional(readOnly = true)
    public ProductDetailDto getProduct(Integer productId) {
        Product product = findProduct(productId);
        List<ProductVariantDto> variants = variantRepository.findByProductProductIdOrderByVariantIdAsc(productId)
                .stream().map(ProductVariantDto::from).toList();
        List<ProductImageDto> images = imageRepository.findByProductProductIdOrderBySortOrderAscImageIdAsc(productId)
                .stream().map(ProductImageDto::from).toList();
        return ProductDetailDto.from(product, variants, images);
    }

    @Transactional
    public ProductDetailDto createProduct(CreateProductRequest request) {
        Category category = findCategory(request.categoryId());
        Product product = productRepository.save(new Product(category, request.name().trim(), request.description(),
                request.basePrice(), request.isActive() == null || request.isActive()));
        meterRegistry.counter("product.create.successes").increment();
        return getProduct(product.getProductId());
    }

    @Transactional
    public ProductDetailDto updateProduct(Integer productId, CreateProductRequest request) {
        Product product = findProduct(productId);
        Category category = findCategory(request.categoryId());
        product.update(category, request.name().trim(), request.description(), request.basePrice(),
                request.isActive() == null || request.isActive());
        meterRegistry.counter("product.update.successes").increment();
        return getProduct(productId);
    }

    @Transactional
    public void deleteProduct(Integer productId) {
        Product product = findProduct(productId);
        imageRepository.deleteByProductProductId(productId);
        variantRepository.deleteByProductProductId(productId);
        productRepository.delete(product);
        meterRegistry.counter("product.delete.successes").increment();
    }

    private Product findProduct(Integer productId) {
        return productRepository.findById(productId)
                .orElseThrow(() -> {
                    meterRegistry.counter("product.not_found").increment();
                    return new ResourceNotFoundException("Product not found with id: " + productId);
                });
    }

    private Category findCategory(Integer categoryId) {
        return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + categoryId));
    }

    private String normalizeSearch(String search) {
        if (search == null || search.isBlank()) {
            return null;
        }
        return search.trim();
    }
}
