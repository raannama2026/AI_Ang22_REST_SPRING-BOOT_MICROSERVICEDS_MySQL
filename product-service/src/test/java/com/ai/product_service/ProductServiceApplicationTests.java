package com.ai.product_service;

import com.ai.product_service.repository.CategoryRepository;
import com.ai.product_service.entity.Product;
import com.ai.product_service.entity.ProductImage;
import com.ai.product_service.entity.ProductVariant;
import com.ai.product_service.repository.ProductImageRepository;
import com.ai.product_service.repository.ProductRepository;
import com.ai.product_service.repository.ProductVariantRepository;
import com.ai.product_service.entity.Category;
import java.math.BigDecimal;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@AutoConfigureMockMvc
@SpringBootTest(properties = {
	"spring.datasource.url=jdbc:h2:mem:productdb;MODE=MySQL;DB_CLOSE_DELAY=-1",
	"spring.datasource.driver-class-name=org.h2.Driver",
	"spring.jpa.hibernate.ddl-auto=create-drop"
})
class ProductServiceApplicationTests {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private CategoryRepository categoryRepository;

	@Autowired
	private ProductRepository productRepository;

	@Autowired
	private ProductVariantRepository productVariantRepository;

	@Autowired
	private ProductImageRepository productImageRepository;

	@Test
	void contextLoads() {
	}

	@Test
	void createsListsAndRetrievesCategory() throws Exception {
		categoryRepository.deleteAll();

		MvcResult createResult = mockMvc.perform(post("/api/v1/categories")
					.contentType(MediaType.APPLICATION_JSON)
					.content("{\"name\":\"Books\"}"))
				.andExpect(status().isCreated())
				.andExpect(header().exists("Location"))
				.andExpect(jsonPath("$.name").value("Books"))
				.andReturn();

		int categoryId = com.jayway.jsonpath.JsonPath.read(
				createResult.getResponse().getContentAsString(), "$.categoryId");

		mockMvc.perform(get("/api/v1/categories"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[0].categoryId").value(categoryId))
				.andExpect(jsonPath("$[0].name").value("Books"));

		mockMvc.perform(get("/api/v1/categories/{categoryId}", categoryId))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.categoryId").value(categoryId))
				.andExpect(jsonPath("$.name").value("Books"));
	}

	@Test
	void supportsProductCatalogDetailsAndCrud() throws Exception {
		productImageRepository.deleteAll();
		productVariantRepository.deleteAll();
		productRepository.deleteAll();
		categoryRepository.deleteAll();
		var category = categoryRepository.save(new com.ai.product_service.entity.Category("Clothing"));

		MvcResult createResult = mockMvc.perform(post("/api/v1/products")
					.contentType(MediaType.APPLICATION_JSON)
					.content("{\"categoryId\":" + category.getCategoryId()
							+ ",\"name\":\"Blue Shirt\",\"description\":\"Cotton shirt\","
							+ "\"basePrice\":29.99,\"isActive\":true}"))
				.andExpect(status().isCreated())
				.andExpect(header().exists("Location"))
				.andExpect(jsonPath("$.name").value("Blue Shirt"))
				.andReturn();
		int productId = com.jayway.jsonpath.JsonPath.read(
				createResult.getResponse().getContentAsString(), "$.productId");
		Product product = productRepository.findById(productId).orElseThrow();
		productImageRepository.save(new ProductImage(product, "https://example.test/second.jpg", 2));
		productImageRepository.save(new ProductImage(product, "https://example.test/first.jpg", 1));
		productVariantRepository.save(new ProductVariant(product, "M", "Blue", 4));

		mockMvc.perform(get("/api/v1/products").param("search", "shirt"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.totalElements").value(1))
				.andExpect(jsonPath("$.content[0].categoryName").value("Clothing"))
				.andExpect(jsonPath("$.content[0].thumbnailUrl").value("https://example.test/first.jpg"));

		mockMvc.perform(get("/api/v1/products/{productId}", productId))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.variants[0].size").value("M"))
				.andExpect(jsonPath("$.images[0].imageUrl").value("https://example.test/first.jpg"));

		mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put(
					"/api/v1/products/{productId}", productId)
				.contentType(MediaType.APPLICATION_JSON)
				.content("{\"categoryId\":" + category.getCategoryId()
						+ ",\"name\":\"Blue Shirt Updated\",\"description\":\"Cotton shirt\","
						+ "\"basePrice\":31.00,\"isActive\":false}"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.name").value("Blue Shirt Updated"));

		mockMvc.perform(get("/api/v1/products").param("active", "false"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.totalElements").value(1));

		mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete(
					"/api/v1/products/{productId}", productId))
				.andExpect(status().isNoContent());
		mockMvc.perform(get("/api/v1/products/{productId}", productId))
				.andExpect(status().isNotFound());
	}

	@Test
	void managesVariantsAndImages() throws Exception {
		productImageRepository.deleteAll();
		productVariantRepository.deleteAll();
		productRepository.deleteAll();
		categoryRepository.deleteAll();
		Category category = categoryRepository.save(new Category("Accessories"));
		Product product = productRepository.save(new Product(category, "Travel Bag", "Canvas bag",
				new BigDecimal("45.00"), true));

		MvcResult createVariantResult = mockMvc.perform(post("/api/v1/products/{productId}/variants", product.getProductId())
					.contentType(MediaType.APPLICATION_JSON)
					.content("{\"size\":\"Large\",\"color\":\"Green\",\"stockQuantity\":3}"))
				.andExpect(status().isCreated())
				.andExpect(header().exists("Location"))
				.andExpect(jsonPath("$.size").value("Large"))
				.andReturn();
		int variantId = com.jayway.jsonpath.JsonPath.read(
				createVariantResult.getResponse().getContentAsString(), "$.variantId");

		mockMvc.perform(get("/api/v1/products/{productId}/variants", product.getProductId()))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[0].variantId").value(variantId));
		mockMvc.perform(get("/api/v1/variants/{variantId}", variantId))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.stockQuantity").value(3));
		mockMvc.perform(patch("/api/v1/variants/{variantId}/stock", variantId)
					.contentType(MediaType.APPLICATION_JSON)
					.content("{\"stockQuantity\":8}"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.stockQuantity").value(8));
		mockMvc.perform(patch("/api/v1/variants/{variantId}/stock", variantId)
					.contentType(MediaType.APPLICATION_JSON)
					.content("{\"stockQuantity\":-1}"))
				.andExpect(status().isBadRequest());

		mockMvc.perform(post("/api/v1/products/{productId}/images", product.getProductId())
					.contentType(MediaType.APPLICATION_JSON)
					.content("{\"imageUrl\":\"https://example.test/second.jpg\",\"sortOrder\":2}"))
				.andExpect(status().isCreated());
		mockMvc.perform(post("/api/v1/products/{productId}/images", product.getProductId())
					.contentType(MediaType.APPLICATION_JSON)
					.content("{\"imageUrl\":\"https://example.test/first.jpg\",\"sortOrder\":1}"))
				.andExpect(status().isCreated());
		mockMvc.perform(get("/api/v1/products/{productId}/images", product.getProductId()))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[0].imageUrl").value("https://example.test/first.jpg"))
				.andExpect(jsonPath("$[1].imageUrl").value("https://example.test/second.jpg"));
		mockMvc.perform(get("/api/v1/products/999999/images"))
				.andExpect(status().isNotFound());
	}

}