package com.finmanager.service;

import com.finmanager.dto.request.TransactionRequest;
import com.finmanager.dto.response.CategoryResponse;
import com.finmanager.dto.response.PageResponse;
import com.finmanager.dto.response.TransactionResponse;
import com.finmanager.entity.Category;
import com.finmanager.entity.Transaction;
import com.finmanager.entity.Transaction.TransactionType;
import com.finmanager.entity.User;
import com.finmanager.exception.ResourceNotFoundException;
import com.finmanager.repository.CategoryRepository;
import com.finmanager.repository.TransactionRepository;
import com.finmanager.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
@Slf4j
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final BudgetService budgetService;

    @Transactional(readOnly = true)
    public PageResponse<TransactionResponse> getTransactions(String email, int page, int size,
                                                              TransactionType type, Long categoryId,
                                                              LocalDate startDate, LocalDate endDate) {
        User user = getUserByEmail(email);
        Pageable pageable = PageRequest.of(page, size, Sort.by("date").descending());
        Page<Transaction> transactions;

        boolean hasType = type != null;
        boolean hasCategory = categoryId != null;
        boolean hasDateRange = startDate != null && endDate != null;

        if (hasType && hasCategory && hasDateRange) {
            transactions = transactionRepository
                    .findByUserIdAndTypeAndCategoryIdAndDateBetweenOrderByDateDesc(
                            user.getId(), type, categoryId, startDate, endDate, pageable);
        } else if (hasType && hasCategory) {
            transactions = transactionRepository
                    .findByUserIdAndTypeAndCategoryIdOrderByDateDesc(user.getId(), type, categoryId, pageable);
        } else if (hasType && hasDateRange) {
            transactions = transactionRepository
                    .findByUserIdAndTypeAndDateBetweenOrderByDateDesc(user.getId(), type, startDate, endDate, pageable);
        } else if (hasCategory && hasDateRange) {
            transactions = transactionRepository
                    .findByUserIdAndCategoryIdAndDateBetweenOrderByDateDesc(user.getId(), categoryId, startDate, endDate, pageable);
        } else if (hasType) {
            transactions = transactionRepository.findByUserIdAndTypeOrderByDateDesc(user.getId(), type, pageable);
        } else if (hasCategory) {
            transactions = transactionRepository.findByUserIdAndCategoryIdOrderByDateDesc(user.getId(), categoryId, pageable);
        } else if (hasDateRange) {
            transactions = transactionRepository.findByUserIdAndDateBetweenOrderByDateDesc(
                    user.getId(), startDate, endDate, pageable);
        } else {
            transactions = transactionRepository.findByUserIdOrderByDateDesc(user.getId(), pageable);
        }

        Page<TransactionResponse> responsePage = transactions.map(this::mapToResponse);
        return PageResponse.of(responsePage);
    }

    @Transactional(readOnly = true)
    public TransactionResponse getById(Long id, String email) {
        User user = getUserByEmail(email);
        Transaction transaction = transactionRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Transaction", "id", id));
        return mapToResponse(transaction);
    }

    @Transactional
    public TransactionResponse create(String email, TransactionRequest request) {
        User user = getUserByEmail(email);
        Category category = null;
        if (request.getCategoryId() != null) {
            category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.getCategoryId()));
        }

        Transaction transaction = Transaction.builder()
                .user(user)
                .type(request.getType())
                .amount(request.getAmount())
                .currency(request.getCurrency() != null ? request.getCurrency() : "USD")
                .description(request.getDescription())
                .category(category)
                .date(request.getDate())
                .notes(request.getNotes())
                .receiptUrl(request.getReceiptUrl())
                .isRecurring(request.getIsRecurring() != null ? request.getIsRecurring() : false)
                .recurringPeriod(request.getRecurringPeriod())
                .build();

        transaction = transactionRepository.save(transaction);

        // Update budget spent amount for expense transactions
        if (request.getType() == TransactionType.EXPENSE && category != null) {
            budgetService.updateSpentAmount(user.getId(), category.getId(),
                    transaction.getDate().getMonthValue(), transaction.getDate().getYear(), request.getAmount());
        }

        log.info("Transaction created for user {}: {} {}", email, request.getType(), request.getAmount());
        return mapToResponse(transaction);
    }

    @Transactional
    public TransactionResponse update(Long id, String email, TransactionRequest request) {
        User user = getUserByEmail(email);
        Transaction transaction = transactionRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Transaction", "id", id));

        // If old transaction was expense, reverse the budget update
        if (transaction.getType() == TransactionType.EXPENSE && transaction.getCategory() != null) {
            budgetService.updateSpentAmount(user.getId(), transaction.getCategory().getId(),
                    transaction.getDate().getMonthValue(), transaction.getDate().getYear(),
                    transaction.getAmount().negate());
        }

        Category category = null;
        if (request.getCategoryId() != null) {
            category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.getCategoryId()));
        }

        transaction.setType(request.getType());
        transaction.setAmount(request.getAmount());
        if (request.getCurrency() != null) transaction.setCurrency(request.getCurrency());
        transaction.setDescription(request.getDescription());
        transaction.setCategory(category);
        transaction.setDate(request.getDate());
        transaction.setNotes(request.getNotes());
        transaction.setReceiptUrl(request.getReceiptUrl());
        if (request.getIsRecurring() != null) transaction.setIsRecurring(request.getIsRecurring());
        transaction.setRecurringPeriod(request.getRecurringPeriod());

        transaction = transactionRepository.save(transaction);

        // Apply new budget update
        if (request.getType() == TransactionType.EXPENSE && category != null) {
            budgetService.updateSpentAmount(user.getId(), category.getId(),
                    transaction.getDate().getMonthValue(), transaction.getDate().getYear(), request.getAmount());
        }

        return mapToResponse(transaction);
    }

    @Transactional
    public void delete(Long id, String email) {
        User user = getUserByEmail(email);
        Transaction transaction = transactionRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Transaction", "id", id));

        // Reverse budget spent amount
        if (transaction.getType() == TransactionType.EXPENSE && transaction.getCategory() != null) {
            budgetService.updateSpentAmount(user.getId(), transaction.getCategory().getId(),
                    transaction.getDate().getMonthValue(), transaction.getDate().getYear(),
                    transaction.getAmount().negate());
        }

        transactionRepository.delete(transaction);
        log.info("Transaction {} deleted for user {}", id, email);
    }

    public TransactionResponse mapToResponse(Transaction transaction) {
        CategoryResponse categoryResponse = null;
        if (transaction.getCategory() != null) {
            Category cat = transaction.getCategory();
            categoryResponse = CategoryResponse.builder()
                    .id(cat.getId())
                    .name(cat.getName())
                    .icon(cat.getIcon())
                    .color(cat.getColor())
                    .type(cat.getType())
                    .isDefault(cat.getIsDefault())
                    .createdAt(cat.getCreatedAt())
                    .build();
        }

        return TransactionResponse.builder()
                .id(transaction.getId())
                .userId(transaction.getUser().getId())
                .type(transaction.getType())
                .amount(transaction.getAmount())
                .currency(transaction.getCurrency())
                .description(transaction.getDescription())
                .category(categoryResponse)
                .date(transaction.getDate())
                .notes(transaction.getNotes())
                .receiptUrl(transaction.getReceiptUrl())
                .isRecurring(transaction.getIsRecurring())
                .recurringPeriod(transaction.getRecurringPeriod())
                .createdAt(transaction.getCreatedAt())
                .updatedAt(transaction.getUpdatedAt())
                .build();
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }
}
