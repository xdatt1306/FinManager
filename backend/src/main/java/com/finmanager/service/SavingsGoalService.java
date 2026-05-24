package com.finmanager.service;

import com.finmanager.dto.request.SavingsGoalRequest;
import com.finmanager.dto.response.SavingsGoalResponse;
import com.finmanager.entity.SavingsGoal;
import com.finmanager.entity.User;
import com.finmanager.exception.BadRequestException;
import com.finmanager.exception.ResourceNotFoundException;
import com.finmanager.repository.SavingsGoalRepository;
import com.finmanager.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class SavingsGoalService {

    private final SavingsGoalRepository savingsGoalRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<SavingsGoalResponse> getSavingsGoals(String email) {
        User user = getUserByEmail(email);
        return savingsGoalRepository.findByUserId(user.getId())
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public SavingsGoalResponse createSavingsGoal(String email, SavingsGoalRequest request) {
        User user = getUserByEmail(email);

        BigDecimal currentAmount = request.getCurrentAmount() != null
                ? request.getCurrentAmount() : BigDecimal.ZERO;

        SavingsGoal goal = SavingsGoal.builder()
                .user(user)
                .name(request.getName())
                .targetAmount(request.getTargetAmount())
                .currentAmount(currentAmount)
                .deadline(request.getDeadline())
                .description(request.getDescription())
                .isCompleted(currentAmount.compareTo(request.getTargetAmount()) >= 0)
                .build();

        goal = savingsGoalRepository.save(goal);
        log.info("Savings goal created for user {}: {}", email, request.getName());
        return mapToResponse(goal);
    }

    @Transactional
    public SavingsGoalResponse updateSavingsGoal(Long id, String email, SavingsGoalRequest request) {
        User user = getUserByEmail(email);
        SavingsGoal goal = savingsGoalRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("SavingsGoal", "id", id));

        if (request.getName() != null) goal.setName(request.getName());
        if (request.getTargetAmount() != null) goal.setTargetAmount(request.getTargetAmount());
        if (request.getDeadline() != null) goal.setDeadline(request.getDeadline());
        if (request.getDescription() != null) goal.setDescription(request.getDescription());

        // Check completion
        if (goal.getCurrentAmount().compareTo(goal.getTargetAmount()) >= 0) {
            goal.setIsCompleted(true);
        }

        goal = savingsGoalRepository.save(goal);
        return mapToResponse(goal);
    }

    @Transactional
    public void deleteSavingsGoal(Long id, String email) {
        User user = getUserByEmail(email);
        SavingsGoal goal = savingsGoalRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("SavingsGoal", "id", id));
        savingsGoalRepository.delete(goal);
    }

    @Transactional
    public SavingsGoalResponse contribute(Long id, String email, BigDecimal amount) {
        User user = getUserByEmail(email);
        SavingsGoal goal = savingsGoalRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("SavingsGoal", "id", id));

        if (Boolean.TRUE.equals(goal.getIsCompleted())) {
            throw new BadRequestException("This savings goal is already completed");
        }

        BigDecimal newAmount = goal.getCurrentAmount().add(amount);
        goal.setCurrentAmount(newAmount);

        if (newAmount.compareTo(goal.getTargetAmount()) >= 0) {
            goal.setIsCompleted(true);
            log.info("Savings goal '{}' completed for user {}", goal.getName(), email);
        }

        goal = savingsGoalRepository.save(goal);
        return mapToResponse(goal);
    }

    public SavingsGoalResponse mapToResponse(SavingsGoal goal) {
        BigDecimal remaining = goal.getTargetAmount().subtract(goal.getCurrentAmount());
        remaining = remaining.max(BigDecimal.ZERO);

        double progressPercent = 0.0;
        if (goal.getTargetAmount().compareTo(BigDecimal.ZERO) > 0) {
            progressPercent = goal.getCurrentAmount()
                    .divide(goal.getTargetAmount(), 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100))
                    .min(BigDecimal.valueOf(100))
                    .doubleValue();
        }

        return SavingsGoalResponse.builder()
                .id(goal.getId())
                .userId(goal.getUser().getId())
                .name(goal.getName())
                .targetAmount(goal.getTargetAmount())
                .currentAmount(goal.getCurrentAmount())
                .remaining(remaining)
                .progressPercent(progressPercent)
                .deadline(goal.getDeadline())
                .description(goal.getDescription())
                .isCompleted(goal.getIsCompleted())
                .createdAt(goal.getCreatedAt())
                .updatedAt(goal.getUpdatedAt())
                .build();
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }
}
