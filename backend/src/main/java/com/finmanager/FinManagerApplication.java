package com.finmanager;

import com.finmanager.service.CategoryService;
import com.finmanager.service.MarketService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
@EnableCaching
@RequiredArgsConstructor
@Slf4j
public class FinManagerApplication implements ApplicationRunner {

    private final CategoryService categoryService;
    private final MarketService marketService;

    public static void main(String[] args) {
        SpringApplication.run(FinManagerApplication.class, args);
    }

    @Override
    public void run(ApplicationArguments args) {
        log.info("FinManager application starting up...");

        // Initialize default categories on startup
        try {
            categoryService.initDefaultCategories();
        } catch (Exception e) {
            log.warn("Failed to initialize default categories: {}", e.getMessage());
        }

        // Seed initial market prices
        try {
            marketService.refreshPrices();
        } catch (Exception e) {
            log.warn("Failed to initialize market prices: {}", e.getMessage());
        }

        log.info("FinManager application started successfully!");
    }
}
