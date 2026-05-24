package com.finmanager.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BudgetResponse {

    private Long id;
    private Long userId;
    private CategoryResponse category;
    private BigDecimal amount;
    private BigDecimal spent;
    private BigDecimal remaining;
    private double percentageUsed;
    private int month;
    private int year;
    private boolean exceeded;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
