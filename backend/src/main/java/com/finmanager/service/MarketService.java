package com.finmanager.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.finmanager.dto.response.MarketPriceResponse;
import com.finmanager.entity.MarketPrice;
import com.finmanager.entity.MarketPrice.MarketCategory;
import com.finmanager.repository.MarketPriceRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class MarketService {

    private final MarketPriceRepository marketPriceRepository;
    private final OkHttpClient okHttpClient;
    private final ObjectMapper objectMapper;

    @Value("${app.market.coingecko-url}")
    private String coingeckoUrl;

    @Value("${app.market.exchangerate-url}")
    private String exchangerateUrl;

    @Transactional(readOnly = true)
    @Cacheable("marketPrices")
    public List<MarketPriceResponse> getAllMarketPrices() {
        List<MarketPrice> prices = marketPriceRepository.findAllByOrderByCategory();
        if (prices.isEmpty()) {
            // Return default/seed data if no prices yet
            return getDefaultPrices();
        }
        return prices.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<MarketPriceResponse> getByCategory(MarketCategory category) {
        return marketPriceRepository.findByCategory(category)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    @CacheEvict(value = "marketPrices", allEntries = true)
    public void refreshPrices() {
        log.info("Refreshing market prices...");
        try {
            fetchCryptoPrices();
        } catch (Exception e) {
            log.warn("Failed to fetch crypto prices: {}", e.getMessage());
        }
        try {
            fetchForexPrices();
        } catch (Exception e) {
            log.warn("Failed to fetch forex prices: {}", e.getMessage());
        }
        seedPreciousMetals();
        log.info("Market prices refresh completed");
    }

    private void fetchCryptoPrices() throws Exception {
        String url = coingeckoUrl + "/simple/price?ids=bitcoin,ethereum,binancecoin,ripple,cardano,solana&vs_currencies=usd&include_24hr_change=true";
        Request request = new Request.Builder().url(url).build();

        try (Response response = okHttpClient.newCall(request).execute()) {
            if (!response.isSuccessful() || response.body() == null) {
                log.warn("CoinGecko API returned non-200: {}", response.code());
                return;
            }

            JsonNode root = objectMapper.readTree(response.body().string());
            String[][] cryptos = {
                {"bitcoin", "BTC", "Bitcoin"},
                {"ethereum", "ETH", "Ethereum"},
                {"binancecoin", "BNB", "BNB"},
                {"ripple", "XRP", "XRP"},
                {"cardano", "ADA", "Cardano"},
                {"solana", "SOL", "Solana"}
            };

            for (String[] crypto : cryptos) {
                JsonNode node = root.get(crypto[0]);
                if (node != null) {
                    BigDecimal price = node.has("usd") ? node.get("usd").decimalValue() : BigDecimal.ZERO;
                    BigDecimal change = node.has("usd_24h_change") ? node.get("usd_24h_change").decimalValue() : BigDecimal.ZERO;

                    saveOrUpdatePrice(crypto[1], crypto[2], price, "USD", change, null, MarketCategory.CRYPTO);
                }
            }
        }
    }

    private void fetchForexPrices() throws Exception {
        String url = exchangerateUrl + "/USD";
        Request request = new Request.Builder().url(url).build();

        try (Response response = okHttpClient.newCall(request).execute()) {
            if (!response.isSuccessful() || response.body() == null) {
                log.warn("ExchangeRate API returned non-200: {}", response.code());
                return;
            }

            JsonNode root = objectMapper.readTree(response.body().string());
            JsonNode rates = root.get("rates");
            if (rates == null) return;

            String[][] forexPairs = {
                {"EUR", "Euro"},
                {"GBP", "British Pound"},
                {"JPY", "Japanese Yen"},
                {"CAD", "Canadian Dollar"},
                {"AUD", "Australian Dollar"},
                {"CHF", "Swiss Franc"},
                {"CNY", "Chinese Yuan"},
                {"SGD", "Singapore Dollar"},
                {"VND", "Vietnamese Dong"}
            };

            for (String[] pair : forexPairs) {
                if (rates.has(pair[0])) {
                    BigDecimal rate = rates.get(pair[0]).decimalValue();
                    // Rate is USD/XXX, so price of 1 XXX in USD = 1/rate
                    BigDecimal priceInUsd = rate.compareTo(BigDecimal.ZERO) > 0
                            ? BigDecimal.ONE.divide(rate, 8, java.math.RoundingMode.HALF_UP)
                            : BigDecimal.ZERO;
                    saveOrUpdatePrice("USD/" + pair[0], pair[0] + "/USD", priceInUsd, "USD",
                            BigDecimal.ZERO, null, MarketCategory.FOREX);
                }
            }
        }
    }

    private void seedPreciousMetals() {
        // Seed with approximate values (real implementation would use a metals API)
        Object[][] metals = {
            {"XAU", "Gold", new BigDecimal("2350.00")},
            {"XAG", "Silver", new BigDecimal("28.50")},
            {"XPT", "Platinum", new BigDecimal("950.00")}
        };
        for (Object[] metal : metals) {
            MarketPrice existing = marketPriceRepository.findBySymbol((String) metal[0]).orElse(null);
            if (existing == null) {
                saveOrUpdatePrice((String) metal[0], (String) metal[1], (BigDecimal) metal[2],
                        "USD", BigDecimal.ZERO, null, MarketCategory.PRECIOUS_METAL);
            }
        }
    }

    private void saveOrUpdatePrice(String symbol, String name, BigDecimal price, String currency,
                                    BigDecimal change24h, BigDecimal changePercent24h, MarketCategory category) {
        MarketPrice marketPrice = marketPriceRepository.findBySymbol(symbol)
                .orElse(MarketPrice.builder().symbol(symbol).build());

        marketPrice.setName(name);
        marketPrice.setPrice(price);
        marketPrice.setCurrency(currency);
        marketPrice.setChange24h(change24h);
        marketPrice.setChangePercent24h(changePercent24h);
        marketPrice.setCategory(category);

        marketPriceRepository.save(marketPrice);
    }

    private MarketPriceResponse mapToResponse(MarketPrice price) {
        return MarketPriceResponse.builder()
                .id(price.getId())
                .symbol(price.getSymbol())
                .name(price.getName())
                .price(price.getPrice())
                .currency(price.getCurrency())
                .change24h(price.getChange24h())
                .changePercent24h(price.getChangePercent24h())
                .category(price.getCategory())
                .updatedAt(price.getUpdatedAt())
                .build();
    }

    private List<MarketPriceResponse> getDefaultPrices() {
        List<MarketPriceResponse> defaults = new ArrayList<>();
        defaults.add(MarketPriceResponse.builder().symbol("BTC").name("Bitcoin")
                .price(new BigDecimal("65000")).currency("USD").category(MarketCategory.CRYPTO).build());
        defaults.add(MarketPriceResponse.builder().symbol("ETH").name("Ethereum")
                .price(new BigDecimal("3500")).currency("USD").category(MarketCategory.CRYPTO).build());
        defaults.add(MarketPriceResponse.builder().symbol("XAU").name("Gold")
                .price(new BigDecimal("2350")).currency("USD").category(MarketCategory.PRECIOUS_METAL).build());
        return defaults;
    }
}
