package com.ai.user_service.service;

import com.ai.user_service.dto.CreateUserRequest;
import com.ai.user_service.dto.UserResponse;
import com.ai.user_service.entity.User;
import com.ai.user_service.exception.DuplicateEmailException;
import com.ai.user_service.exception.ResourceNotFoundException;
import com.ai.user_service.repository.UserRepository;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final Counter loginSuccess;
    private final Counter loginFailure;
    private final Counter registrationSuccess;
    private final Counter registrationDuplicate;

    public UserService(UserRepository userRepository, MeterRegistry meterRegistry) {
        this.userRepository = userRepository;
        this.loginSuccess = meterRegistry.counter("user.login.success");
        this.loginFailure = meterRegistry.counter("user.login.failure");
        this.registrationSuccess = meterRegistry.counter("user.registration.success");
        this.registrationDuplicate = meterRegistry.counter("user.registration.duplicate");
    }

    @Transactional(readOnly = true)
    public UserResponse login(String email) {
        String normalized = normalize(email);
        try {
            User user = userRepository.findByEmailIgnoreCase(normalized)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + normalized));
            loginSuccess.increment();
            return UserResponse.from(user);
        } catch (ResourceNotFoundException exception) {
            loginFailure.increment();
            throw exception;
        }
    }

    @Transactional
    public UserResponse register(CreateUserRequest request) {
        String normalizedEmail = normalize(request.email());
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            registrationDuplicate.increment();
            throw new DuplicateEmailException("Email is already registered: " + normalizedEmail);
        }

        String fullName = request.fullName().trim();
        String phone = request.phone() == null ? null : request.phone().trim();
        User saved = userRepository.save(new User(normalizedEmail, fullName,
                phone == null || phone.isBlank() ? null : phone));
        registrationSuccess.increment();
        return UserResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public UserResponse getUserById(Integer userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        return UserResponse.from(user);
    }

    private String normalize(String value) {
        return value == null ? "" : value.trim().toLowerCase();
    }
}