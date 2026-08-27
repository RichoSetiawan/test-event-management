package com.hajjtravel.eventmanagement.repository;

import com.hajjtravel.eventmanagement.model.EmailBlastLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EmailBlastLogRepository extends JpaRepository<EmailBlastLog, Long> {

    List<EmailBlastLog> findByEventIdOrderByCreatedAtDesc(Long eventId);

    List<EmailBlastLog> findBySyaoIdOrderByCreatedAtDesc(Long syaoId);

    long countByEventIdAndStatus(Long eventId, String status);

    long countByEventId(Long eventId);

    @Query("SELECT e.status, COUNT(e) FROM EmailBlastLog e WHERE e.eventId = :eventId GROUP BY e.status")
    List<Object[]> countByEventIdGroupByStatus(@Param("eventId") Long eventId);

    @Query("SELECT e.recipientEmail FROM EmailBlastLog e WHERE e.eventId = :eventId")
    List<String> findEmailsByEventId(@Param("eventId") Long eventId);
}
