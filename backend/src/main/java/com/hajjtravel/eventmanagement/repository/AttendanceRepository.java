package com.hajjtravel.eventmanagement.repository;

import com.hajjtravel.eventmanagement.model.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    List<Attendance> findByEventIdOrderByScannedAtDesc(Long eventId);

    List<Attendance> findByCustomerId(Long customerId);

    Optional<Attendance> findByEventIdAndCustomerId(Long eventId, Long customerId);

    boolean existsByEventIdAndCustomerId(Long eventId, Long customerId);

    long countByEventId(Long eventId);
}
