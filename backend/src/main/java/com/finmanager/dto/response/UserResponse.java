package com.finmanager.dto.response;

import com.finmanager.entity.User.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {

    private Long id;
    private String username;
    private String email;
    private String fullName;
    private String phone;
    private LocalDate dateOfBirth;
    private String gender;
    private String bio;
    private String occupation;
    private String avatarUrl;
    private String address;
    private String city;
    private String country;
    private Double latitude;
    private Double longitude;
    private String preferredCurrency;
    private String timezone;
    private Role role;
    private Boolean isEnabled;
    private Boolean isEmailVerified;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
