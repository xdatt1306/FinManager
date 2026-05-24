package com.finmanager.controller;

import com.finmanager.dto.response.AnalyticsResponse;
import com.finmanager.dto.response.ApiResponse;
import com.finmanager.service.AnalyticsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
@Tag(name = "Analytics", description = "Financial analytics APIs")
@SecurityRequirement(name = "bearerAuth")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping
    @Operation(summary = "Get financial analytics for a year")
    public ResponseEntity<ApiResponse<AnalyticsResponse>> getAnalytics(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(required = false) Integer year) {

        int resolvedYear = year != null ? year : LocalDate.now().getYear();
        AnalyticsResponse analytics = analyticsService.getAnalytics(userDetails.getUsername(), resolvedYear);
        return ResponseEntity.ok(ApiResponse.success(analytics));
    }
}
