package com.finmanager.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardResponse {

    private BigDecimal totalBalance;
    private BigDecimal monthlyIncome;
    private BigDecimal monthlyExpenses;
    private BigDecimal totalSavings;
    private int month;
    private int year;

    private List<TransactionResponse> recentTransactions;
    private Map<String, BigDecimal> spendingByCategory;
    private List<BudgetResponse> budgetSummary;
    private List<SavingsGoalResponse> savingsGoals;
}
