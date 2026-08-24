package com.hajjtravel.eventmanagement.repository;

import com.hajjtravel.eventmanagement.model.Invitation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface InvitationRepository extends JpaRepository<Invitation, Long> {

    List<Invitation> findByEventId(Long eventId);

    List<Invitation> findByCustomerId(Long customerId);

    List<Invitation> findByCustomerIdAndStatus(Long customerId, String status);

    Optional<Invitation> findByEventIdAndCustomerId(Long eventId, Long customerId);

    Optional<Invitation> findByQrToken(String qrToken);

    List<Invitation> findByStatus(String status);
}
