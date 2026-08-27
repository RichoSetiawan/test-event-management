package com.hajjtravel.eventmanagement.repository;

import com.hajjtravel.eventmanagement.model.SyaoFeedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SyaoFeedbackRepository extends JpaRepository<SyaoFeedback, Long> {
    List<SyaoFeedback> findBySyaoIdOrderByCreatedAtDesc(Long syaoId);
}
