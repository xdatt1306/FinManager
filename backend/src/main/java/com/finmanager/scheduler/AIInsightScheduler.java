package com.finmanager.scheduler;

import com.finmanager.entity.User;
import com.finmanager.repository.UserRepository;
import com.finmanager.service.AIService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class AIInsightScheduler {

    private final AIService aiService;
    private final UserRepository userRepository;

    // Every Monday at 8:00 AM
    @Scheduled(cron = "0 0 8 * * MON")
    public void generateWeeklyInsights() {
        log.info("Scheduled: Generating weekly AI insights for all users");
        List<User> users = userRepository.findAll();
        for (User user : users) {
            try {
                aiService.generateInsightsForUser(user);
            } catch (Exception e) {
                log.error("Failed to generate weekly insight for user {}: {}", user.getEmail(), e.getMessage());
            }
        }
        log.info("Weekly AI insights generation completed for {} users", users.size());
    }

    // First day of each month at midnight
    @Scheduled(cron = "0 0 0 1 * *")
    public void generateMonthlySummaries() {
        log.info("Scheduled: Generating monthly summaries for all users");
        List<User> users = userRepository.findAll();
        for (User user : users) {
            try {
                aiService.generateMonthlySummaryForUser(user);
            } catch (Exception e) {
                log.error("Failed to generate monthly summary for user {}: {}", user.getEmail(), e.getMessage());
            }
        }
        log.info("Monthly summaries generated for {} users", users.size());
    }
}
