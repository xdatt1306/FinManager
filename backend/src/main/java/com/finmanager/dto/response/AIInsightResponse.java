package com.finmanager.dto.response;

import com.finmanager.entity.AIInsight.InsightType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AIInsightResponse {

    private Long id;
    private Long userId;
    private InsightType type;
    private String title;
    private String content;
    private String data;
    private Boolean isRead;
    private LocalDateTime createdAt;
}
