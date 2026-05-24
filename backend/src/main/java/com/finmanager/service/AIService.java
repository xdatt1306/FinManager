package com.finmanager.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.finmanager.dto.response.AIInsightResponse;
import com.finmanager.dto.response.PageResponse;
import com.finmanager.entity.AIInsight;
import com.finmanager.entity.AIInsight.InsightType;
import com.finmanager.entity.Transaction.TransactionType;
import com.finmanager.entity.User;
import com.finmanager.exception.ResourceNotFoundException;
import com.finmanager.repository.AIInsightRepository;
import com.finmanager.repository.TransactionRepository;
import com.finmanager.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import okhttp3.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AIService {

    private final AIInsightRepository aiInsightRepository;
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final OkHttpClient okHttpClient;
    private final ObjectMapper objectMapper;

    @Value("${app.ai.gemini-api-key:}")
    private String geminiApiKey;

    @Value("${app.ai.gemini-url}")
    private String geminiUrl;

    @Transactional(readOnly = true)
    public PageResponse<AIInsightResponse> getInsights(String email, int page, int size) {
        User user = getUserByEmail(email);
        Pageable pageable = PageRequest.of(page, size);
        Page<AIInsight> insights = aiInsightRepository.findByUserIdOrderByCreatedAtDesc(user.getId(), pageable);
        Page<AIInsightResponse> responsePage = insights.map(this::mapToResponse);
        return PageResponse.of(responsePage);
    }

    @Transactional
    public AIInsightResponse markInsightAsRead(Long id, String email) {
        User user = getUserByEmail(email);
        AIInsight insight = aiInsightRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("AIInsight", "id", id));
        insight.setIsRead(true);
        insight = aiInsightRepository.save(insight);
        return mapToResponse(insight);
    }

    @Transactional
    public String chat(String email, String question) {
        User user = getUserByEmail(email);

        // Build financial context
        String context = buildFinancialContext(user.getId());
        String prompt = buildChatPrompt(context, question, user.getFullName());

        String aiResponse = callGeminiApi(prompt);

        // Save as an insight for reference
        AIInsight insight = AIInsight.builder()
                .user(user)
                .type(InsightType.SPENDING_ANALYSIS)
                .title("AI Chat: " + (question.length() > 50 ? question.substring(0, 50) + "..." : question))
                .content(aiResponse)
                .isRead(false)
                .build();
        aiInsightRepository.save(insight);

        return aiResponse;
    }

    @Transactional
    public void generateInsightsForUser(User user) {
        try {
            String context = buildFinancialContext(user.getId());
            if (context.isEmpty()) return;

            String prompt = "Based on this user's financial data, provide 3 actionable insights:\n" + context +
                    "\n\nFormat your response as a helpful financial advisor would. Be specific and actionable.";

            String response = callGeminiApi(prompt);

            AIInsight insight = AIInsight.builder()
                    .user(user)
                    .type(InsightType.SPENDING_ANALYSIS)
                    .title("Weekly Financial Insights")
                    .content(response)
                    .isRead(false)
                    .build();
            aiInsightRepository.save(insight);
            log.info("Generated weekly insight for user: {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to generate insight for user {}: {}", user.getEmail(), e.getMessage());
        }
    }

    @Transactional
    public void generateMonthlySummaryForUser(User user) {
        try {
            LocalDate now = LocalDate.now();
            LocalDate startOfLastMonth = now.minusMonths(1).withDayOfMonth(1);
            LocalDate endOfLastMonth = startOfLastMonth.withDayOfMonth(startOfLastMonth.lengthOfMonth());

            BigDecimal income = transactionRepository.sumAmountByUserIdAndTypeAndDateBetween(
                    user.getId(), TransactionType.INCOME, startOfLastMonth, endOfLastMonth);
            BigDecimal expenses = transactionRepository.sumAmountByUserIdAndTypeAndDateBetween(
                    user.getId(), TransactionType.EXPENSE, startOfLastMonth, endOfLastMonth);

            if (income == null) income = BigDecimal.ZERO;
            if (expenses == null) expenses = BigDecimal.ZERO;

            String content = String.format(
                    "Monthly Summary for %s %d:\n" +
                    "- Total Income: $%s\n" +
                    "- Total Expenses: $%s\n" +
                    "- Net Savings: $%s\n" +
                    "- Savings Rate: %.1f%%",
                    startOfLastMonth.getMonth(), startOfLastMonth.getYear(),
                    income.toPlainString(), expenses.toPlainString(),
                    income.subtract(expenses).toPlainString(),
                    income.compareTo(BigDecimal.ZERO) > 0
                            ? income.subtract(expenses).divide(income, 4, java.math.RoundingMode.HALF_UP)
                                    .multiply(BigDecimal.valueOf(100)).doubleValue()
                            : 0.0
            );

            AIInsight insight = AIInsight.builder()
                    .user(user)
                    .type(InsightType.MONTHLY_SUMMARY)
                    .title("Monthly Summary - " + startOfLastMonth.getMonth() + " " + startOfLastMonth.getYear())
                    .content(content)
                    .isRead(false)
                    .build();
            aiInsightRepository.save(insight);
        } catch (Exception e) {
            log.error("Failed to generate monthly summary for user {}: {}", user.getEmail(), e.getMessage());
        }
    }

    private String buildFinancialContext(Long userId) {
        LocalDate now = LocalDate.now();
        LocalDate startOfMonth = now.withDayOfMonth(1);
        LocalDate endOfMonth = now.withDayOfMonth(now.lengthOfMonth());

        BigDecimal monthlyIncome = transactionRepository.sumAmountByUserIdAndTypeAndDateBetween(
                userId, TransactionType.INCOME, startOfMonth, endOfMonth);
        BigDecimal monthlyExpenses = transactionRepository.sumAmountByUserIdAndTypeAndDateBetween(
                userId, TransactionType.EXPENSE, startOfMonth, endOfMonth);

        if (monthlyIncome == null) monthlyIncome = BigDecimal.ZERO;
        if (monthlyExpenses == null) monthlyExpenses = BigDecimal.ZERO;

        List<Object[]> spendingByCategory = transactionRepository.findSpendingByCategory(
                userId, startOfMonth, endOfMonth);

        StringBuilder ctx = new StringBuilder();
        ctx.append("Current month financial summary:\n");
        ctx.append("- Monthly Income: $").append(monthlyIncome.toPlainString()).append("\n");
        ctx.append("- Monthly Expenses: $").append(monthlyExpenses.toPlainString()).append("\n");
        ctx.append("- Net: $").append(monthlyIncome.subtract(monthlyExpenses).toPlainString()).append("\n");

        if (!spendingByCategory.isEmpty()) {
            ctx.append("- Top spending categories:\n");
            int count = Math.min(5, spendingByCategory.size());
            for (int i = 0; i < count; i++) {
                Object[] row = spendingByCategory.get(i);
                ctx.append("  * ").append(row[0]).append(": $").append(row[1]).append("\n");
            }
        }

        return ctx.toString();
    }

    private String buildChatPrompt(String context, String question, String userName) {
        return "You are a helpful personal finance assistant for " + (userName != null ? userName : "a user") + ".\n\n" +
                "Financial Context:\n" + context + "\n\n" +
                "User Question: " + question + "\n\n" +
                "Please provide a helpful, personalized financial response based on the context above. " +
                "Be specific, practical, and encouraging. Keep response under 300 words.";
    }

    private String callGeminiApi(String prompt) {
        if (geminiApiKey == null || geminiApiKey.isEmpty()) {
            return generateFallbackResponse(prompt);
        }

        try {
            String requestBody = objectMapper.writeValueAsString(new java.util.HashMap<String, Object>() {{
                put("contents", List.of(new java.util.HashMap<String, Object>() {{
                    put("parts", List.of(new java.util.HashMap<String, Object>() {{
                        put("text", prompt);
                    }}));
                }}));
            }});

            String urlWithKey = geminiUrl + "?key=" + geminiApiKey;
            Request request = new Request.Builder()
                    .url(urlWithKey)
                    .post(RequestBody.create(requestBody, MediaType.get("application/json")))
                    .build();

            try (Response response = okHttpClient.newCall(request).execute()) {
                if (!response.isSuccessful() || response.body() == null) {
                    log.warn("Gemini API error: {}", response.code());
                    return generateFallbackResponse(prompt);
                }

                JsonNode root = objectMapper.readTree(response.body().string());
                JsonNode candidates = root.get("candidates");
                if (candidates != null && candidates.isArray() && candidates.size() > 0) {
                    JsonNode content = candidates.get(0).get("content");
                    if (content != null) {
                        JsonNode parts = content.get("parts");
                        if (parts != null && parts.isArray() && parts.size() > 0) {
                            return parts.get(0).get("text").asText();
                        }
                    }
                }
            }
        } catch (Exception e) {
            log.error("Error calling Gemini API: {}", e.getMessage());
        }

        return generateFallbackResponse(prompt);
    }

    private String generateFallbackResponse(String prompt) {
        if (prompt.toLowerCase().contains("save") || prompt.toLowerCase().contains("saving")) {
            return "Based on your financial data, I recommend the 50/30/20 rule: allocate 50% of income to needs, " +
                    "30% to wants, and 20% to savings. Review your top spending categories and identify areas where " +
                    "you can reduce expenses to boost your savings rate.";
        } else if (prompt.toLowerCase().contains("budget") || prompt.toLowerCase().contains("spend")) {
            return "Looking at your spending patterns, I suggest creating category-based budgets for your top " +
                    "expense categories. Track your spending weekly to stay on target and adjust budgets as needed. " +
                    "Consider using the envelope method to control discretionary spending.";
        }
        return "Based on your financial overview, focus on maintaining a positive cash flow by keeping expenses " +
                "below income. Set specific, measurable financial goals and review your progress monthly. " +
                "Consider building an emergency fund of 3-6 months of expenses if you haven't already.";
    }

    private AIInsightResponse mapToResponse(AIInsight insight) {
        return AIInsightResponse.builder()
                .id(insight.getId())
                .userId(insight.getUser().getId())
                .type(insight.getType())
                .title(insight.getTitle())
                .content(insight.getContent())
                .data(insight.getData())
                .isRead(insight.getIsRead())
                .createdAt(insight.getCreatedAt())
                .build();
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }
}
