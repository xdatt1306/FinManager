package com.finmanager.scheduler;

import com.finmanager.entity.Budget;
import com.finmanager.entity.Notification.NotificationType;
import com.finmanager.entity.User;
import com.finmanager.repository.BudgetRepository;
import com.finmanager.repository.UserRepository;
import com.finmanager.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class NotificationScheduler {

    private final UserRepository userRepository;
    private final BudgetRepository budgetRepository;
    private final NotificationService notificationService;

    // Every day at 9:00 AM
    @Scheduled(cron = "0 0 9 * * *")
    public void checkBudgetsAndNotify() {
        log.info("Scheduled: Checking budgets for overspending notifications");
        LocalDate now = LocalDate.now();
        int month = now.getMonthValue();
        int year = now.getYear();

        List<User> users = userRepository.findAll();
        for (User user : users) {
            checkUserBudgets(user, month, year);
        }
    }

    private void checkUserBudgets(User user, int month, int year) {
        try {
            List<Budget> budgets = budgetRepository.findByUserIdAndMonthAndYear(user.getId(), month, year);

            for (Budget budget : budgets) {
                if (budget.getSpent().compareTo(budget.getAmount()) > 0) {
                    // Budget exceeded
                    String title = "Budget Exceeded: " + budget.getCategory().getName();
                    String message = String.format(
                            "Your %s budget of $%s has been exceeded! You've spent $%s this month.",
                            budget.getCategory().getName(),
                            budget.getAmount().toPlainString(),
                            budget.getSpent().toPlainString()
                    );
                    notificationService.createNotification(user.getId(), title, message, NotificationType.BUDGET_EXCEEDED);
                } else {
                    // Check if close to limit (90%+)
                    if (budget.getAmount().compareTo(java.math.BigDecimal.ZERO) > 0) {
                        double percentUsed = budget.getSpent()
                                .divide(budget.getAmount(), 4, java.math.RoundingMode.HALF_UP)
                                .doubleValue() * 100;

                        if (percentUsed >= 90 && percentUsed < 100) {
                            String title = "Budget Alert: " + budget.getCategory().getName();
                            String message = String.format(
                                    "You've used %.1f%% of your %s budget ($%s of $%s). Be careful!",
                                    percentUsed,
                                    budget.getCategory().getName(),
                                    budget.getSpent().toPlainString(),
                                    budget.getAmount().toPlainString()
                            );
                            notificationService.createNotification(user.getId(), title, message, NotificationType.UNUSUAL_SPENDING);
                        }
                    }
                }
            }
        } catch (Exception e) {
            log.error("Error checking budgets for user {}: {}", user.getEmail(), e.getMessage());
        }
    }
}
