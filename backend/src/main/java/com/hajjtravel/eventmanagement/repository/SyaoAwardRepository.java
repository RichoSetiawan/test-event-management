package com.hajjtravel.eventmanagement.repository;

import com.hajjtravel.eventmanagement.model.SyaoAward;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SyaoAwardRepository extends JpaRepository<SyaoAward, Long> {
    List<SyaoAward> findBySyaoIdOrderByCreatedAtDesc(Long syaoId);
    List<SyaoAward> findByIsVisibleTrueOrderByCreatedAtDesc();
}
