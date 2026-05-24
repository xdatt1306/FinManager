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
public class AnalyticsResponse {

    private List<MonthlyData> monthlyTrend;
    private List<CategorySpending> categoryBreakdown;
    private int year;
    private java.math.BigDecimal totalIncome;
    private java.math.BigDecimal totalExpenses;
    private java.math.BigDecimal netSavings;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MonthlyData {
        private int month;
        private String monthName;
        private BigDecimal income;
        private BigDecimal expenses;
        private BigDecimal net;
    }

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
