package com.ai.product_service.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "product_variants")
public class ProductVariant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "variant_id")
    private Integer variantId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(nullable = false)
    private String size;

    @Column(nullable = false)
    private String color;

    @Column(name = "stock_quantity", nullable = false)
    private Integer stockQuantity;

    protected ProductVariant() {
    }

    public ProductVariant(Product product, String size, String color, Integer stockQuantity) {
        this.product = product;
        this.size = size;
        this.color = color;
        this.stockQuantity = stockQuantity;
    }

    public Integer getVariantId() { return variantId; }
    public Product getProduct() { return product; }
    public String getSize() { return size; }
    public String getColor() { return color; }
    public Integer getStockQuantity() { return stockQuantity; }

    public void updateStock(Integer stockQuantity) { this.stockQuantity = stockQuantity; }
}
