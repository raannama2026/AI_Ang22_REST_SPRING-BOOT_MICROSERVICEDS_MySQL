package com.ai.product_service.service;

import com.ai.product_service.dto.CreateImageRequest;
import com.ai.product_service.dto.CreateVariantRequest;
import com.ai.product_service.dto.ProductImageDto;
import com.ai.product_service.dto.ProductVariantDto;
import com.ai.product_service.dto.UpdateStockRequest;
import com.ai.product_service.entity.Product;
import com.ai.product_service.entity.ProductImage;
import com.ai.product_service.entity.ProductVariant;
import com.ai.product_service.exception.ResourceNotFoundException;
import com.ai.product_service.repository.ProductImageRepository;
import com.ai.product_service.repository.ProductRepository;
import com.ai.product_service.repository.ProductVariantRepository;
import io.micrometer.core.instrument.MeterRegistry;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class VariantAndImageService {

    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final ProductImageRepository imageRepository;
    private final MeterRegistry meterRegistry;

    public VariantAndImageService(ProductRepository productRepository,
                                  ProductVariantRepository variantRepository,
                                  ProductImageRepository imageRepository,
                                  MeterRegistry meterRegistry) {
        this.productRepository = productRepository;
        this.variantRepository = variantRepository;
        this.imageRepository = imageRepository;
        this.meterRegistry = meterRegistry;
    }

    @Transactional(readOnly = true)
    public List<ProductVariantDto> getVariants(Integer productId) {
        findProduct(productId);
        meterRegistry.counter("product.variant.list.requests").increment();
        return variantRepository.findByProductProductIdOrderByVariantIdAsc(productId)
                .stream().map(ProductVariantDto::from).toList();
    }

    @Transactional(readOnly = true)
    public ProductVariantDto getVariant(Integer variantId) {
        ProductVariant variant = variantRepository.findById(variantId)
                .orElseThrow(() -> notFound("product.variant.not_found", "Variant", variantId));
        return ProductVariantDto.from(variant);
    }

    @Transactional
    public ProductVariantDto createVariant(Integer productId, CreateVariantRequest request) {
        Product product = findProduct(productId);
        ProductVariant variant = variantRepository.save(new ProductVariant(product, request.size().trim(),
                request.color().trim(), request.stockQuantity()));
        meterRegistry.counter("product.variant.create.successes").increment();
        return ProductVariantDto.from(variant);
    }

    @Transactional
    public ProductVariantDto updateStock(Integer variantId, UpdateStockRequest request) {
        ProductVariant variant = variantRepository.findById(variantId)
                .orElseThrow(() -> notFound("product.variant.not_found", "Variant", variantId));
        variant.updateStock(request.stockQuantity());
        meterRegistry.counter("product.variant.stock.update.successes").increment();
        return ProductVariantDto.from(variant);
    }

    @Transactional(readOnly = true)
    public List<ProductImageDto> getImages(Integer productId) {
        findProduct(productId);
        meterRegistry.counter("product.image.list.requests").increment();
        return imageRepository.findByProductProductIdOrderBySortOrderAscImageIdAsc(productId)
                .stream().map(ProductImageDto::from).toList();
    }

    @Transactional
    public ProductImageDto createImage(Integer productId, CreateImageRequest request) {
        Product product = findProduct(productId);
        ProductImage image = imageRepository.save(new ProductImage(product, request.imageUrl().trim(),
                request.sortOrder()));
        meterRegistry.counter("product.image.create.successes").increment();
        return ProductImageDto.from(image);
    }

    private Product findProduct(Integer productId) {
        return productRepository.findById(productId)
                .orElseThrow(() -> notFound("product.not_found", "Product", productId));
    }

    private ResourceNotFoundException notFound(String metricName, String resource, Integer id) {
        meterRegistry.counter(metricName).increment();
        return new ResourceNotFoundException(resource + " not found with id: " + id);
    }
}
