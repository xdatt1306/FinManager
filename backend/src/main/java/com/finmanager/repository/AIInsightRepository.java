package com.finmanager.repository;

import com.finmanager.entity.AIInsight;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AIInsightRepository extends JpaRepository<AIInsight, Long> {

    Page<AIInsight> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    List<AIInsight> findByUserIdAndIsReadFalse(Long userId);

    Optional<AIInsight> findByIdAndUserId(Long id, Long userId);
}
