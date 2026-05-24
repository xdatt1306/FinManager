package com.finmanager.dto.request;

import com.finmanager.entity.Transaction.TransactionType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class TransactionRequest {

    @NotNull(message = "Transaction type is required")
    private TransactionType type;

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.0001", message = "Amount must be greater than 0")
    private BigDecimal amount;

    private String currency = "USD";

    @NotBlank(message = "Description is required")
    private String description;

    private Long categoryId;

    @NotNull(message = "Date is required")
    private LocalDate date;

    private String notes;
    private String receiptUrl;
    private Boolean isRecurring = false;
    private String recurringPeriod;
}
