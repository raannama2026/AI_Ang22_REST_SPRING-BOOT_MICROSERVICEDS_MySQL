package com.ai.user_service.dto;

import com.ai.user_service.entity.User;

public record UserResponse(Integer userId, String email, String fullName, String phone) {

    public static UserResponse from(User user) {
        return new UserResponse(user.getUserId(), user.getEmail(), user.getFullName(), user.getPhone());
    }
}
