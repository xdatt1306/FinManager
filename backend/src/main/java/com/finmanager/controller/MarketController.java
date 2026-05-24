package com.finmanager.controller;

import com.finmanager.dto.response.ApiResponse;
import com.finmanager.dto.response.MarketPriceResponse;
import com.finmanager.entity.MarketPrice.MarketCategory;
import com.finmanager.service.MarketService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/market")
@RequiredArgsConstructor
@Tag(name = "Market", description = "Market data APIs (public)")
public class MarketController {

    private final MarketService marketService;

    @GetMapping("/public/prices")
    @Operation(summary = "Get all market prices (public)")
    public ResponseEntity<ApiResponse<List<MarketPriceResponse>>> getAllPrices() {
        List<MarketPriceResponse> prices = marketService.getAllMarketPrices();
        return ResponseEntity.ok(ApiResponse.success(prices));
    }

    @GetMapping("/public/prices/{category}")
    @Operation(summary = "Get market prices by category (public)")
    public ResponseEntity<ApiResponse<List<MarketPriceResponse>>> getPricesByCategory(
            @PathVariable MarketCategory category) {
        List<MarketPriceResponse> prices = marketService.getByCategory(category);
        return ResponseEntity.ok(ApiResponse.success(prices));
    }
}
