package com.finmanager.service;

import com.finmanager.dto.response.BudgetResponse;
import com.finmanager.dto.response.DashboardResponse;
import com.finmanager.dto.response.SavingsGoalResponse;
import com.finmanager.dto.response.TransactionResponse;
import com.finmanager.entity.Transaction.TransactionType;
import com.finmanager.entity.User;
import com.finmanager.exception.ResourceNotFoundException;
import com.finmanager.repository.BudgetRepository;
import com.finmanager.repository.SavingsGoalRepository;
import com.finmanager.repository.TransactionRepository;
import com.finmanager.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class DashboardService {

    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final BudgetRepository budgetRepository;
    private final SavingsGoalRepository savingsGoalRepository;
    private final TransactionService transactionService;
    private final BudgetService budgetService;
    private final SavingsGoalService savingsGoalService;

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard(String email, int month, int year) {
        User user = getUserByEmail(email);
        Long userId = user.getId();

        // Total balance = all income - all expenses ever
        BigDecimal totalIncome = transactionRepository.sumAmountByUserIdAndType(userId, TransactionType.INCOME);
        BigDecimal totalExpenses = transactionRepository.sumAmountByUserIdAndType(userId, TransactionType.EXPENSE);
        if (totalIncome == null) totalIncome = BigDecimal.ZERO;
        if (totalExpenses == null) totalExpenses = BigDecimal.ZERO;
        BigDecimal totalBalance = totalIncome.subtract(totalExpenses);

        // Monthly income and expenses
        LocalDate startOfMonth = LocalDate.of(year, month, 1);
        LocalDate endOfMonth = startOfMonth.withDayOfMonth(startOfMonth.lengthOfMonth());

        BigDecimal monthlyIncome = transactionRepository.sumAmountByUserIdAndTypeAndDateBetween(
                userId, TransactionType.INCOME, startOfMonth, endOfMonth);
        BigDecimal monthlyExpenses = transactionRepository.sumAmountByUserIdAndTypeAndDateBetween(
                userId, TransactionType.EXPENSE, startOfMonth, endOfMonth);
        if (monthlyIncome == null) monthlyIncome = BigDecimal.ZERO;
        if (monthlyExpenses == null) monthlyExpenses = BigDecimal.ZERO;

        // Total savings from active savings goals
        BigDecimal totalSavings = savingsGoalRepository.findByUserId(userId)
                .stream()
                .map(goal -> goal.getCurrentAmount())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Recent transactions (last 5)
        List<TransactionResponse> recentTransactions = transactionRepository
                .findTop5ByUserIdOrderByDateDesc(userId)
                .stream()
                .map(transactionService::mapToResponse)
                .collect(Collectors.toList());

        // Spending by category for current month
        List<Object[]> spendingData = transactionRepository.findSpendingByCategory(
                userId, startOfMonth, endOfMonth);
        Map<String, BigDecimal> spendingByCategory = new LinkedHashMap<>();
        for (Object[] row : spendingData) {
            String categoryName = (String) row[0];
            BigDecimal amount = (BigDecimal) row[1];
            spendingByCategory.put(categoryName, amount);
        }

        // Budget summary for current month
        List<BudgetResponse> budgetSummary = budgetRepository
                .findByUserIdAndMonthAndYear(userId, month, year)
                .stream()
                .map(budgetService::mapToResponse)
                .collect(Collectors.toList());

        // Savings goals
        List<SavingsGoalResponse> savingsGoals = savingsGoalRepository
                .findByUserIdAndIsCompleted(userId, false)
                .stream()
                .map(savingsGoalService::mapToResponse)
                .collect(Collectors.toList());

        return DashboardResponse.builder()
                .totalBalance(totalBalance)
                .monthlyIncome(monthlyIncome)
                .monthlyExpenses(monthlyExpenses)
                .totalSavings(totalSavings)
                .month(month)
                .year(year)
                .recentTransactions(recentTransactions)
                .spendingByCategory(spendingByCategory)
                .budgetSummary(budgetSummary)
                .savingsGoals(savingsGoals)
                .build();
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }
}
