package com.ai.product_service.repository;

import com.ai.product_service.entity.ProductVariant;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, Integer> {
    List<ProductVariant> findByProductProductIdOrderByVariantIdAsc(Integer productId);
    void deleteByProductProductId(Integer productId);
}
