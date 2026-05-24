package com.finmanager.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "market_prices", indexes = {
        @Index(name = "idx_market_symbol", columnList = "symbol"),
        @Index(name = "idx_market_category", columnList = "category")
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
public class MarketPrice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 20)
    private String symbol;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, precision = 24, scale = 8)
    private BigDecimal price;

    @Column(length = 10)
    @Builder.Default
    private String currency = "USD";

    @Column(name = "change_24h", precision = 24, scale = 8)
    private BigDecimal change24h;

    @Column(name = "change_percent_24h", precision = 10, scale = 4)
    private BigDecimal changePercent24h;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MarketCategory category;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public enum MarketCategory {
        CRYPTO, FOREX, COMMODITY, STOCK, PRECIOUS_METAL, ENERGY
    }
}
