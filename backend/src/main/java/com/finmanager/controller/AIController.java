package com.finmanager.controller;

import com.finmanager.dto.request.AIQueryRequest;
import com.finmanager.dto.response.AIInsightResponse;
import com.finmanager.dto.response.ApiResponse;
import com.finmanager.dto.response.PageResponse;
import com.finmanager.service.AIService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
@Tag(name = "AI", description = "AI insights and chat APIs")
@SecurityRequirement(name = "bearerAuth")
public class AIController {

    private final AIService aiService;

    @GetMapping("/insights")
    @Operation(summary = "Get AI insights")
    public ResponseEntity<ApiResponse<PageResponse<AIInsightResponse>>> getInsights(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        PageResponse<AIInsightResponse> insights = aiService.getInsights(
                userDetails.getUsername(), page, size);
        return ResponseEntity.ok(ApiResponse.success(insights));
    }

    @PostMapping("/chat")
    @Operation(summary = "Chat with AI financial advisor")
    public ResponseEntity<ApiResponse<Map<String, String>>> chat(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody AIQueryRequest request) {
        String response = aiService.chat(userDetails.getUsername(), request.getQuestion());
        return ResponseEntity.ok(ApiResponse.success(Map.of("response", response)));
    }

    @PutMapping("/insights/{id}/read")
    @Operation(summary = "Mark insight as read")
    public ResponseEntity<ApiResponse<AIInsightResponse>> markInsightAsRead(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {
        AIInsightResponse insight = aiService.markInsightAsRead(id, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Insight marked as read", insight));
    }
}
