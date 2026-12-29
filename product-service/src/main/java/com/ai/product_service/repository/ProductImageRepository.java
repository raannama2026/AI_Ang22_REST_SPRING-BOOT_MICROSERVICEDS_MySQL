package com.ai.product_service.repository;

import com.ai.product_service.entity.ProductImage;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductImageRepository extends JpaRepository<ProductImage, Integer> {
    List<ProductImage> findByProductProductIdInOrderByProductProductIdAscSortOrderAscImageIdAsc(List<Integer> productIds);
    List<ProductImage> findByProductProductIdOrderBySortOrderAscImageIdAsc(Integer productId);
    void deleteByProductProductId(Integer productId);
}
