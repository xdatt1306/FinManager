package com.finmanager.dto.response;

import com.finmanager.entity.MarketPrice.MarketCategory;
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
public class MarketPriceResponse {

    private Long id;
    private String symbol;
    private String name;
    private BigDecimal price;
    private String currency;
    private BigDecimal change24h;
    private BigDecimal changePercent24h;
    private MarketCategory category;
    private LocalDateTime updatedAt;
}
