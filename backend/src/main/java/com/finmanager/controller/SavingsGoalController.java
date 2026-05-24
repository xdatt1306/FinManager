package com.finmanager.controller;

import com.finmanager.dto.request.ContributeRequest;
import com.finmanager.dto.request.SavingsGoalRequest;
import com.finmanager.dto.response.ApiResponse;
import com.finmanager.dto.response.SavingsGoalResponse;
import com.finmanager.service.SavingsGoalService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/savings")
@RequiredArgsConstructor
@Tag(name = "Savings Goals", description = "Savings goal management APIs")
@SecurityRequirement(name = "bearerAuth")
public class SavingsGoalController {

    private final SavingsGoalService savingsGoalService;

    @GetMapping
    @Operation(summary = "Get all savings goals")
    public ResponseEntity<ApiResponse<List<SavingsGoalResponse>>> getSavingsGoals(
            @AuthenticationPrincipal UserDetails userDetails) {
        List<SavingsGoalResponse> goals = savingsGoalService.getSavingsGoals(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success(goals));
    }

    @PostMapping
    @Operation(summary = "Create a new savings goal")
    public ResponseEntity<ApiResponse<SavingsGoalResponse>> createSavingsGoal(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody SavingsGoalRequest request) {
        SavingsGoalResponse goal = savingsGoalService.createSavingsGoal(userDetails.getUsername(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Savings goal created successfully", goal));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a savings goal")
    public ResponseEntity<ApiResponse<SavingsGoalResponse>> updateSavingsGoal(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id,
            @Valid @RequestBody SavingsGoalRequest request) {
        SavingsGoalResponse goal = savingsGoalService.updateSavingsGoal(id, userDetails.getUsername(), request);
        return ResponseEntity.ok(ApiResponse.success("Savings goal updated successfully", goal));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a savings goal")
    public ResponseEntity<ApiResponse<Void>> deleteSavingsGoal(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {
        savingsGoalService.deleteSavingsGoal(id, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Savings goal deleted successfully"));
    }

    @PostMapping("/{id}/contribute")
    @Operation(summary = "Contribute to a savings goal")
    public ResponseEntity<ApiResponse<SavingsGoalResponse>> contribute(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id,
            @Valid @RequestBody ContributeRequest request) {
        SavingsGoalResponse goal = savingsGoalService.contribute(id, userDetails.getUsername(), request.getAmount());
        return ResponseEntity.ok(ApiResponse.success("Contribution added successfully", goal));
    }
}
