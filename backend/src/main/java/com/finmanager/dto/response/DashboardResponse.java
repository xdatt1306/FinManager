package com.finmanager.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardResponse {

    private BigDecimal totalBalance;
    private BigDecimal monthlyIncome;
    private BigDecimal monthlyExpenses;
    private BigDecimal totalSavings;
    private List<TransactionResponse> recentTransactions;
    private List<CategorySpending> spendingByCategory;
    private List<BudgetResponse> budgets;
    private List<MarketPriceResponse> topMarketPrices;
    private int month;
    private int year;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CategorySpending {
        private String categoryName;
        private String categoryColor;
        private BigDecimal amount;
        private double percentage;
    }
}
