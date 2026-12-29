package com.ai.product_service.controller;

import com.ai.product_service.dto.CreateImageRequest;
import com.ai.product_service.dto.CreateVariantRequest;
import com.ai.product_service.dto.ProductImageDto;
import com.ai.product_service.dto.ProductVariantDto;
import com.ai.product_service.dto.UpdateStockRequest;
import com.ai.product_service.service.VariantAndImageService;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class VariantImageController {

    private final VariantAndImageService variantAndImageService;

    public VariantImageController(VariantAndImageService variantAndImageService) {
        this.variantAndImageService = variantAndImageService;
    }

    @GetMapping("/products/{productId}/variants")
    public ResponseEntity<List<ProductVariantDto>> getVariants(@PathVariable Integer productId) {
        return ResponseEntity.ok(variantAndImageService.getVariants(productId));
    }

    @GetMapping("/variants/{variantId}")
    public ResponseEntity<ProductVariantDto> getVariant(@PathVariable Integer variantId) {
        return ResponseEntity.ok(variantAndImageService.getVariant(variantId));
    }

    @PostMapping("/products/{productId}/variants")
    public ResponseEntity<ProductVariantDto> createVariant(@PathVariable Integer productId,
                                                            @Valid @RequestBody CreateVariantRequest request) {
        ProductVariantDto created = variantAndImageService.createVariant(productId, request);
        return ResponseEntity.created(URI.create("/api/v1/variants/" + created.variantId())).body(created);
    }

    @PatchMapping("/variants/{variantId}/stock")
    public ResponseEntity<ProductVariantDto> updateStock(@PathVariable Integer variantId,
                                                          @Valid @RequestBody UpdateStockRequest request) {
        return ResponseEntity.ok(variantAndImageService.updateStock(variantId, request));
    }

    @GetMapping("/products/{productId}/images")
    public ResponseEntity<List<ProductImageDto>> getImages(@PathVariable Integer productId) {
        return ResponseEntity.ok(variantAndImageService.getImages(productId));
    }

    @PostMapping("/products/{productId}/images")
    public ResponseEntity<ProductImageDto> createImage(@PathVariable Integer productId,
                                                        @Valid @RequestBody CreateImageRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(variantAndImageService.createImage(productId, request));
    }
}
