package com.ai.product_service.controller;

import com.ai.product_service.dto.CategoryDto;
import com.ai.product_service.dto.CreateCategoryRequest;
import com.ai.product_service.exception.GlobalExceptionHandler;
import com.ai.product_service.exception.ResourceNotFoundException;
import com.ai.product_service.service.CategoryService;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.validation.beanvalidation.LocalValidatorFactoryBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;

class CategoryControllerTests {

    private static final LocalValidatorFactoryBean VALIDATOR = new LocalValidatorFactoryBean();

    static {
        VALIDATOR.afterPropertiesSet();
    }
    private final CategoryService categoryService = mock(CategoryService.class);
    private final SimpleMeterRegistry meterRegistry = new SimpleMeterRegistry();
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(new CategoryController(categoryService))
                .setControllerAdvice(new GlobalExceptionHandler(meterRegistry))
                .setValidator(VALIDATOR)
                .build();
    }

    @AfterAll
    static void closeValidatorFactory() {
        VALIDATOR.destroy();
    }

    @Test
    void listsCategories() throws Exception {
        when(categoryService.getAllCategories()).thenReturn(List.of(new CategoryDto(1, "Books")));

        mockMvc.perform(get("/api/v1/categories"))
                .andExpect(status().isOk())
                .andExpect(content().json("[{\"categoryId\":1,\"name\":\"Books\"}]"));
    }

    @Test
    void getsCategoryById() throws Exception {
        when(categoryService.getCategoryById(1)).thenReturn(new CategoryDto(1, "Books"));

        mockMvc.perform(get("/api/v1/categories/1"))
                .andExpect(status().isOk())
                .andExpect(content().json("{\"categoryId\":1,\"name\":\"Books\"}"));
    }

    @Test
    void returnsJsonNotFoundForUnknownCategory() throws Exception {
        when(categoryService.getCategoryById(404)).thenThrow(new ResourceNotFoundException("Category not found with id: 404"));

        mockMvc.perform(get("/api/v1/categories/404"))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith("application/json"))
                .andExpect(content().json("{\"status\":404,\"error\":\"Not Found\",\"message\":\"Category not found with id: 404\",\"path\":\"/api/v1/categories/404\"}"));
    }

    @Test
    void createsCategoryAndReturnsLocation() throws Exception {
        when(categoryService.createCategory(any(CreateCategoryRequest.class)))
                .thenReturn(new CategoryDto(7, "Books"));

        mockMvc.perform(post("/api/v1/categories")
                        .contentType("application/json")
                        .content("{\"name\":\"Books\"}"))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "/api/v1/categories/7"))
                .andExpect(content().json("{\"categoryId\":7,\"name\":\"Books\"}"));
    }

    @Test
    void rejectsBlankCategoryNameAsJsonBadRequest() throws Exception {
        mockMvc.perform(post("/api/v1/categories")
                        .contentType("application/json")
                        .content("{\"name\":\"   \"}"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith("application/json"))
                .andExpect(content().json("{\"status\":400,\"error\":\"Bad Request\",\"path\":\"/api/v1/categories\"}"));
    }
}