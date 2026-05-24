package com.finmanager.service;

import com.finmanager.dto.request.BudgetRequest;
import com.finmanager.dto.response.BudgetResponse;
import com.finmanager.dto.response.CategoryResponse;
import com.finmanager.entity.Budget;
import com.finmanager.entity.Category;
import com.finmanager.entity.User;
import com.finmanager.exception.BadRequestException;
import com.finmanager.exception.ResourceNotFoundException;
import com.finmanager.repository.BudgetRepository;
import com.finmanager.repository.CategoryRepository;
import com.finmanager.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;

    @Transactional(readOnly = true)
    public List<BudgetResponse> getBudgetsByMonth(String email, int month, int year) {
        User user = getUserByEmail(email);
        return budgetRepository.findByUserIdAndMonthAndYear(user.getId(), month, year)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public BudgetResponse createBudget(String email, BudgetRequest request) {
        User user = getUserByEmail(email);
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.getCategoryId()));

        // Check if budget already exists for this category/month/year
        if (budgetRepository.findByUserIdAndCategoryIdAndMonthAndYear(
                user.getId(), request.getCategoryId(), request.getMonth(), request.getYear()).isPresent()) {
            throw new BadRequestException("Budget already exists for this category and period");
        }

        Budget budget = Budget.builder()
                .user(user)
                .category(category)
                .amount(request.getAmount())
                .spent(BigDecimal.ZERO)
                .month(request.getMonth())
                .year(request.getYear())
                .build();

        budget = budgetRepository.save(budget);
        return mapToResponse(budget);
    }

    @Transactional
    public BudgetResponse updateBudget(Long id, String email, BudgetRequest request) {
        User user = getUserByEmail(email);
        Budget budget = budgetRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Budget", "id", id));

        if (request.getAmount() != null) budget.setAmount(request.getAmount());

        budget = budgetRepository.save(budget);
        return mapToResponse(budget);
    }

    @Transactional
    public void deleteBudget(Long id, String email) {
        User user = getUserByEmail(email);
        Budget budget = budgetRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Budget", "id", id));
        budgetRepository.delete(budget);
    }

    @Transactional
    public void updateSpentAmount(Long userId, Long categoryId, int month, int year, BigDecimal amount) {
        budgetRepository.findByUserIdAndCategoryIdAndMonthAndYear(userId, categoryId, month, year)
                .ifPresent(budget -> {
                    BigDecimal newSpent = budget.getSpent().add(amount);
                    budget.setSpent(newSpent.max(BigDecimal.ZERO));
                    budgetRepository.save(budget);
                });
    }

    public BudgetResponse mapToResponse(Budget budget) {
        BigDecimal remaining = budget.getAmount().subtract(budget.getSpent());
        double percentageUsed = 0.0;
        if (budget.getAmount().compareTo(BigDecimal.ZERO) > 0) {
            percentageUsed = budget.getSpent()
                    .divide(budget.getAmount(), 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100))
                    .doubleValue();
        }

        Category cat = budget.getCategory();
        CategoryResponse categoryResponse = CategoryResponse.builder()
                .id(cat.getId())
                .name(cat.getName())
                .icon(cat.getIcon())
                .color(cat.getColor())
                .type(cat.getType())
                .isDefault(cat.getIsDefault())
                .createdAt(cat.getCreatedAt())
                .build();

        return BudgetResponse.builder()
                .id(budget.getId())
                .userId(budget.getUser().getId())
                .category(categoryResponse)
                .amount(budget.getAmount())
                .spent(budget.getSpent())
                .remaining(remaining)
                .percentageUsed(percentageUsed)
                .month(budget.getMonth())
                .year(budget.getYear())
                .exceeded(budget.getSpent().compareTo(budget.getAmount()) > 0)
                .createdAt(budget.getCreatedAt())
                .updatedAt(budget.getUpdatedAt())
                .build();
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }
}
