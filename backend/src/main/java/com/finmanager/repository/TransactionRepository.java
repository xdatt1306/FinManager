package com.finmanager.repository;

import com.finmanager.entity.Transaction;
import com.finmanager.entity.Transaction.TransactionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    Page<Transaction> findByUserIdOrderByDateDesc(Long userId, Pageable pageable);

    List<Transaction> findByUserIdOrderByDateDesc(Long userId);

    Page<Transaction> findByUserIdAndDateBetweenOrderByDateDesc(
            Long userId, LocalDate startDate, LocalDate endDate, Pageable pageable);

    List<Transaction> findByUserIdAndDateBetweenOrderByDateDesc(
            Long userId, LocalDate startDate, LocalDate endDate);

    Page<Transaction> findByUserIdAndTypeOrderByDateDesc(
            Long userId, TransactionType type, Pageable pageable);

    Page<Transaction> findByUserIdAndCategoryIdOrderByDateDesc(
            Long userId, Long categoryId, Pageable pageable);

    Page<Transaction> findByUserIdAndTypeAndDateBetweenOrderByDateDesc(
            Long userId, TransactionType type, LocalDate startDate, LocalDate endDate, Pageable pageable);

    Page<Transaction> findByUserIdAndCategoryIdAndDateBetweenOrderByDateDesc(
            Long userId, Long categoryId, LocalDate startDate, LocalDate endDate, Pageable pageable);

    Page<Transaction> findByUserIdAndTypeAndCategoryIdOrderByDateDesc(
            Long userId, TransactionType type, Long categoryId, Pageable pageable);

    Page<Transaction> findByUserIdAndTypeAndCategoryIdAndDateBetweenOrderByDateDesc(
            Long userId, TransactionType type, Long categoryId, LocalDate startDate, LocalDate endDate, Pageable pageable);

    Optional<Transaction> findByIdAndUserId(Long id, Long userId);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t " +
           "WHERE t.user.id = :userId AND t.type = :type " +
           "AND t.date BETWEEN :startDate AND :endDate")
    BigDecimal sumAmountByUserIdAndTypeAndDateBetween(
            @Param("userId") Long userId,
            @Param("type") TransactionType type,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t " +
           "WHERE t.user.id = :userId AND t.type = :type")
    BigDecimal sumAmountByUserIdAndType(
            @Param("userId") Long userId,
            @Param("type") TransactionType type);

    @Query("SELECT t.category.name, SUM(t.amount) FROM Transaction t " +
           "WHERE t.user.id = :userId AND t.type = 'EXPENSE' " +
           "AND t.date BETWEEN :startDate AND :endDate " +
           "GROUP BY t.category.id, t.category.name " +
           "ORDER BY SUM(t.amount) DESC")
    List<Object[]> findSpendingByCategory(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    @Query("SELECT MONTH(t.date), SUM(t.amount) FROM Transaction t " +
           "WHERE t.user.id = :userId AND t.type = :type " +
           "AND YEAR(t.date) = :year " +
           "GROUP BY MONTH(t.date) ORDER BY MONTH(t.date)")
    List<Object[]> findMonthlyTotalByType(
            @Param("userId") Long userId,
            @Param("type") TransactionType type,
            @Param("year") int year);

    List<Transaction> findTop5ByUserIdOrderByDateDesc(Long userId);

    @Query("SELECT t FROM Transaction t WHERE t.user.id = :userId " +
           "AND t.isRecurring = true")
    List<Transaction> findRecurringByUserId(@Param("userId") Long userId);

    @Query("SELECT t.category.id, SUM(t.amount) FROM Transaction t " +
           "WHERE t.user.id = :userId AND t.type = 'EXPENSE' " +
           "AND YEAR(t.date) = :year AND MONTH(t.date) = :month " +
           "GROUP BY t.category.id")
    List<Object[]> findExpensesByCategoryForMonth(
            @Param("userId") Long userId,
            @Param("year") int year,
            @Param("month") int month);
}
