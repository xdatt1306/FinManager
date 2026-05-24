package com.finmanager.service;

import com.finmanager.dto.response.AnalyticsResponse;
import com.finmanager.dto.response.AnalyticsResponse.MonthlyData;
import com.finmanager.entity.Transaction.TransactionType;
import com.finmanager.entity.User;
import com.finmanager.exception.ResourceNotFoundException;
import com.finmanager.repository.TransactionRepository;
import com.finmanager.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Month;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class AnalyticsService {

    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public AnalyticsResponse getAnalytics(String email, int year) {
        User user = getUserByEmail(email);
        Long userId = user.getId();

        // Monthly income data
        List<Object[]> incomeData = transactionRepository.findMonthlyTotalByType(userId, TransactionType.INCOME, year);
        List<Object[]> expenseData = transactionRepository.findMonthlyTotalByType(userId, TransactionType.EXPENSE, year);

        Map<Integer, BigDecimal> incomeByMonth = new HashMap<>();
        Map<Integer, BigDecimal> expenseByMonth = new HashMap<>();

        for (Object[] row : incomeData) {
            incomeByMonth.put(((Number) row[0]).intValue(), (BigDecimal) row[1]);
        }
        for (Object[] row : expenseData) {
            expenseByMonth.put(((Number) row[0]).intValue(), (BigDecimal) row[1]);
        }

        List<MonthlyData> monthlyTrend = new ArrayList<>();
        BigDecimal totalIncome = BigDecimal.ZERO;
        BigDecimal totalExpenses = BigDecimal.ZERO;

        for (int m = 1; m <= 12; m++) {
            BigDecimal income = incomeByMonth.getOrDefault(m, BigDecimal.ZERO);
            BigDecimal expenses = expenseByMonth.getOrDefault(m, BigDecimal.ZERO);
            BigDecimal net = income.subtract(expenses);

            totalIncome = totalIncome.add(income);
            totalExpenses = totalExpenses.add(expenses);

            monthlyTrend.add(MonthlyData.builder()
                    .month(m)
                    .monthName(Month.of(m).name())
                    .income(income)
                    .expenses(expenses)
                    .net(net)
                    .build());
        }

        // Category breakdown for the year
        java.time.LocalDate startOfYear = java.time.LocalDate.of(year, 1, 1);
        java.time.LocalDate endOfYear = java.time.LocalDate.of(year, 12, 31);
        List<Object[]> categoryData = transactionRepository.findSpendingByCategory(userId, startOfYear, endOfYear);

        BigDecimal catTotal = categoryData.stream()
                .map(r -> (BigDecimal) r[1])
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<AnalyticsResponse.CategorySpending> categoryBreakdown = new ArrayList<>();
        for (Object[] row : categoryData) {
            BigDecimal amt = (BigDecimal) row[1];
            double pct = catTotal.compareTo(BigDecimal.ZERO) == 0 ? 0.0
                    : amt.divide(catTotal, 4, java.math.RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)).doubleValue();
            categoryBreakdown.add(AnalyticsResponse.CategorySpending.builder()
                    .categoryName((String) row[0])
                    .amount(amt)
                    .percentage(pct)
                    .build());
        }

        return AnalyticsResponse.builder()
                .year(year)
                .monthlyTrend(monthlyTrend)
                .categoryBreakdown(categoryBreakdown)
                .totalIncome(totalIncome)
                .totalExpenses(totalExpenses)
                .netSavings(totalIncome.subtract(totalExpenses))
                .build();
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }
}
