package com.ai.product_service.repository;

import com.ai.product_service.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductRepository extends JpaRepository<Product, Integer> {

    @Query("select p from Product p where (:categoryId is null or p.category.categoryId = :categoryId) "
            + "and (:search is null or lower(p.name) like lower(concat('%', :search, '%')) "
            + "or lower(coalesce(p.description, '')) like lower(concat('%', :search, '%'))) "
            + "and (:active is null or p.active = :active)")
    Page<Product> search(@Param("categoryId") Integer categoryId, @Param("search") String search,
                         @Param("active") Boolean active, Pageable pageable);
}
