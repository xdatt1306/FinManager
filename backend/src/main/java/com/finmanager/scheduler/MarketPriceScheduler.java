package com.finmanager.scheduler;

import com.finmanager.service.MarketService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class MarketPriceScheduler {

    private final MarketService marketService;

    @Scheduled(fixedRate = 300000) // Every 5 minutes
    public void refreshMarketPrices() {
        log.debug("Scheduled: Refreshing market prices");
        marketService.refreshPrices();
    }
}
