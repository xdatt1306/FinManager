package com.finmanager.dto.response;

import com.finmanager.entity.Transaction.TransactionType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TransactionResponse {

    private Long id;
    private Long userId;
    private TransactionType type;
    private BigDecimal amount;
    private String currency;
    private String description;
    private CategoryResponse category;
    private LocalDate date;
    private String notes;
    private String receiptUrl;
    private Boolean isRecurring;
    private String recurringPeriod;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
