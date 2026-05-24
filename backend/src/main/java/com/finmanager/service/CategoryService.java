package com.finmanager.service;

import com.finmanager.dto.request.UpdateProfileRequest;
import com.finmanager.dto.response.CategoryResponse;
import com.finmanager.entity.Category;
import com.finmanager.entity.Category.CategoryType;
import com.finmanager.entity.User;
import com.finmanager.exception.BadRequestException;
import com.finmanager.exception.ResourceNotFoundException;
import com.finmanager.repository.CategoryRepository;
import com.finmanager.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<CategoryResponse> getCategories(String email) {
        User user = getUserByEmail(email);
        return categoryRepository.findByUserIdOrUserIsNull(user.getId())
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public CategoryResponse createCategory(String email, CategoryRequest request) {
        User user = getUserByEmail(email);

        if (categoryRepository.existsByNameAndUserId(request.getName(), user.getId())) {
            throw new BadRequestException("Category with this name already exists");
        }

        Category category = Category.builder()
                .name(request.getName())
                .icon(request.getIcon())
                .color(request.getColor())
                .type(request.getType() != null ? request.getType() : CategoryType.BOTH)
                .isDefault(false)
                .user(user)
                .build();

        category = categoryRepository.save(category);
        return mapToResponse(category);
    }

    @Transactional
    public CategoryResponse updateCategory(Long id, String email, CategoryRequest request) {
        User user = getUserByEmail(email);
        Category category = categoryRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", id));

        if (request.getName() != null) category.setName(request.getName());
        if (request.getIcon() != null) category.setIcon(request.getIcon());
        if (request.getColor() != null) category.setColor(request.getColor());
        if (request.getType() != null) category.setType(request.getType());

        category = categoryRepository.save(category);
        return mapToResponse(category);
    }

    @Transactional
    public void deleteCategory(Long id, String email) {
        User user = getUserByEmail(email);
        Category category = categoryRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", id));

        if (Boolean.TRUE.equals(category.getIsDefault())) {
            throw new BadRequestException("Cannot delete default categories");
        }

        categoryRepository.delete(category);
    }

    @Transactional
    public void initDefaultCategories() {
        if (!categoryRepository.findByIsDefaultTrue().isEmpty()) {
            return; // Already initialized
        }

        log.info("Initializing default categories...");
        Object[][] defaults = {
            // name, icon, color, type
            {"Food & Dining", "🍔", "#FF6B6B", "EXPENSE"},
            {"Transportation", "🚗", "#4ECDC4", "EXPENSE"},
            {"Shopping", "🛍️", "#45B7D1", "EXPENSE"},
            {"Entertainment", "🎬", "#96CEB4", "EXPENSE"},
            {"Healthcare", "🏥", "#FFEAA7", "EXPENSE"},
            {"Housing & Utilities", "🏠", "#DDA0DD", "EXPENSE"},
            {"Education", "📚", "#98D8C8", "EXPENSE"},
            {"Personal Care", "💄", "#F7DC6F", "EXPENSE"},
            {"Travel", "✈️", "#BB8FCE", "EXPENSE"},
            {"Insurance", "🛡️", "#85C1E9", "EXPENSE"},
            {"Salary", "💼", "#82E0AA", "INCOME"},
            {"Freelance", "💻", "#76D7C4", "INCOME"},
            {"Investment", "📈", "#F8C471", "INCOME"},
            {"Business", "🏢", "#AED6F1", "INCOME"},
            {"Gift", "🎁", "#F1948A", "BOTH"},
            {"Other", "📋", "#BDC3C7", "BOTH"}
        };

        for (Object[] d : defaults) {
            Category cat = Category.builder()
                    .name((String) d[0])
                    .icon((String) d[1])
                    .color((String) d[2])
                    .type(CategoryType.valueOf((String) d[3]))
                    .isDefault(true)
                    .user(null)
                    .build();
            categoryRepository.save(cat);
        }
        log.info("Default categories initialized successfully");
    }

    public CategoryResponse mapToResponse(Category category) {
        return CategoryResponse.builder()
                .id(category.getId())
                .name(category.getName())
                .icon(category.getIcon())
                .color(category.getColor())
                .type(category.getType())
                .isDefault(category.getIsDefault())
                .userId(category.getUser() != null ? category.getUser().getId() : null)
                .createdAt(category.getCreatedAt())
                .build();
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }

    // Inner DTO for category requests
    @lombok.Data
    public static class CategoryRequest {
        private String name;
        private String icon;
        private String color;
        private CategoryType type;
    }
}
