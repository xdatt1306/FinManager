package com.finmanager.service;

import com.finmanager.dto.response.BudgetResponse;
import com.finmanager.dto.response.DashboardResponse;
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
import java.util.List;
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

        // Spending by category for current month → List<CategorySpending>
        List<Object[]> spendingData = transactionRepository.findSpendingByCategory(
                userId, startOfMonth, endOfMonth);
        BigDecimal spendingTotal = spendingData.stream()
                .map(r -> (BigDecimal) r[1]).reduce(BigDecimal.ZERO, BigDecimal::add);
        List<DashboardResponse.CategorySpending> spendingByCategory = new java.util.ArrayList<>();
        for (Object[] row : spendingData) {
            BigDecimal amt = (BigDecimal) row[1];
            double pct = spendingTotal.compareTo(BigDecimal.ZERO) == 0 ? 0.0
                    : amt.divide(spendingTotal, 4, java.math.RoundingMode.HALF_UP)
                            .multiply(BigDecimal.valueOf(100)).doubleValue();
            spendingByCategory.add(DashboardResponse.CategorySpending.builder()
                    .categoryName((String) row[0])
                    .amount(amt)
                    .percentage(pct)
                    .build());
        }

        // Budget summary for current month
        List<BudgetResponse> budgetSummary = budgetRepository
                .findByUserIdAndMonthAndYear(userId, month, year)
                .stream()
                .map(budgetService::mapToResponse)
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
                .budgets(budgetSummary)
                .build();
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }
}
