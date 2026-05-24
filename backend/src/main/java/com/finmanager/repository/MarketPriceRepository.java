package com.finmanager.repository;

import com.finmanager.entity.MarketPrice;
import com.finmanager.entity.MarketPrice.MarketCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MarketPriceRepository extends JpaRepository<MarketPrice, Long> {

    Optional<MarketPrice> findBySymbol(String symbol);

    List<MarketPrice> findByCategory(MarketCategory category);

    List<MarketPrice> findAllByOrderByCategory();
}
