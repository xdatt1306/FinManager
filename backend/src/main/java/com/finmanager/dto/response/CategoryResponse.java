package com.finmanager.dto.response;

import com.finmanager.entity.Category.CategoryType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CategoryResponse {

    private Long id;
    private String name;
    private String icon;
    private String color;
    private CategoryType type;
    private Boolean isDefault;
    private Long userId;
    private LocalDateTime createdAt;
}
