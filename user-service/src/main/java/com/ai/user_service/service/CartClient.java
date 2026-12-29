package com.ai.user_service.service;

import io.micrometer.core.instrument.MeterRegistry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

@Component
public class CartClient {

    private static final Logger log = LoggerFactory.getLogger(CartClient.class);

    private final RestTemplate restTemplate;
    private final String baseUrl;
    private final MeterRegistry meterRegistry;

    public CartClient(RestTemplate restTemplate, MeterRegistry meterRegistry,
                      @Value("${order-service.base-url:http://localhost:8083/api/v1}") String baseUrl) {
        this.restTemplate = restTemplate;
        this.baseUrl = baseUrl;
        this.meterRegistry = meterRegistry;
    }

    public void initializeCart(Integer userId) {
        long start = System.nanoTime();
        try {
            restTemplate.postForEntity(baseUrl + "/carts/user/{userId}", null, Void.class, userId);
            meterRegistry.counter("outbound.cart.success").increment();
        } catch (RestClientException exception) {
            meterRegistry.counter("outbound.cart.failure").increment();
            log.warn("Cart initialization failed for user {}: {}", userId, exception.getMessage());
        } finally {
            meterRegistry.timer("outbound.cart.duration").record(System.nanoTime() - start,
                    java.util.concurrent.TimeUnit.NANOSECONDS);
        }
    }
}