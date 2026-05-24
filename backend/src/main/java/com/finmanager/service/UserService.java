package com.finmanager.service;

import com.finmanager.dto.request.ChangePasswordRequest;
import com.finmanager.dto.request.UpdateProfileRequest;
import com.finmanager.dto.response.UserResponse;
import com.finmanager.entity.User;
import com.finmanager.exception.BadRequestException;
import com.finmanager.exception.ResourceNotFoundException;
import com.finmanager.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.upload.avatar-dir:uploads/avatars}")
    private String avatarDir;

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(String email) {
        User user = getUserByEmail(email);
        return mapToUserResponse(user);
    }

    @Transactional
    public UserResponse updateProfile(String email, UpdateProfileRequest request) {
        User user = getUserByEmail(email);

        if (request.getFullName() != null) user.setFullName(request.getFullName());
        if (request.getPhone() != null) user.setPhone(request.getPhone());
        if (request.getDateOfBirth() != null) user.setDateOfBirth(request.getDateOfBirth());
        if (request.getGender() != null) user.setGender(request.getGender());
        if (request.getBio() != null) user.setBio(request.getBio());
        if (request.getOccupation() != null) user.setOccupation(request.getOccupation());
        if (request.getAddress() != null) user.setAddress(request.getAddress());
        if (request.getCity() != null) user.setCity(request.getCity());
        if (request.getCountry() != null) user.setCountry(request.getCountry());
        if (request.getLatitude() != null) user.setLatitude(request.getLatitude());
        if (request.getLongitude() != null) user.setLongitude(request.getLongitude());
        if (request.getPreferredCurrency() != null) user.setPreferredCurrency(request.getPreferredCurrency());
        if (request.getTimezone() != null) user.setTimezone(request.getTimezone());

        user = userRepository.save(user);
        log.info("Profile updated for user: {}", email);
        return mapToUserResponse(user);
    }

    @Transactional
    public UserResponse uploadAvatar(String email, MultipartFile file) {
        User user = getUserByEmail(email);

        if (file.isEmpty()) {
            throw new BadRequestException("Avatar file is empty");
        }

        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new BadRequestException("Only image files are allowed");
        }

        try {
            Path uploadPath = Paths.get(avatarDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Delete old avatar if exists
            if (user.getAvatarUrl() != null) {
                deleteOldAvatar(user.getAvatarUrl());
            }

            String extension = getFileExtension(file.getOriginalFilename());
            String fileName = "avatar_" + user.getId() + "_" + UUID.randomUUID() + "." + extension;
            Path filePath = uploadPath.resolve(fileName);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            String avatarUrl = "/uploads/avatars/" + fileName;
            user.setAvatarUrl(avatarUrl);
            user = userRepository.save(user);

            log.info("Avatar uploaded for user: {}", email);
            return mapToUserResponse(user);

        } catch (IOException e) {
            log.error("Failed to upload avatar for user {}: {}", email, e.getMessage());
            throw new BadRequestException("Failed to upload avatar: " + e.getMessage());
        }
    }

    @Transactional
    public void deleteAvatar(String email) {
        User user = getUserByEmail(email);
        if (user.getAvatarUrl() != null) {
            deleteOldAvatar(user.getAvatarUrl());
            user.setAvatarUrl(null);
            userRepository.save(user);
            log.info("Avatar deleted for user: {}", email);
        }
    }

    @Transactional
    public void changePassword(String email, ChangePasswordRequest request) {
        User user = getUserByEmail(email);

        if (!passwordEncoder.matches(request.getOldPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }

        if (request.getOldPassword().equals(request.getNewPassword())) {
            throw new BadRequestException("New password must be different from the current password");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        log.info("Password changed for user: {}", email);
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }

    private void deleteOldAvatar(String avatarUrl) {
        try {
            String fileName = avatarUrl.replace("/uploads/avatars/", "");
            Path oldFile = Paths.get(avatarDir, fileName);
            Files.deleteIfExists(oldFile);
        } catch (IOException e) {
            log.warn("Could not delete old avatar: {}", e.getMessage());
        }
    }

    private String getFileExtension(String filename) {
        if (filename == null || !filename.contains(".")) return "jpg";
        return filename.substring(filename.lastIndexOf('.') + 1).toLowerCase();
    }

    public UserResponse mapToUserResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .dateOfBirth(user.getDateOfBirth())
                .gender(user.getGender())
                .bio(user.getBio())
                .occupation(user.getOccupation())
                .avatarUrl(user.getAvatarUrl())
                .address(user.getAddress())
                .city(user.getCity())
                .country(user.getCountry())
                .latitude(user.getLatitude())
                .longitude(user.getLongitude())
                .preferredCurrency(user.getPreferredCurrency())
                .timezone(user.getTimezone())
                .role(user.getRole())
                .isEnabled(user.getIsEnabled())
                .isEmailVerified(user.getIsEmailVerified())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }
}
