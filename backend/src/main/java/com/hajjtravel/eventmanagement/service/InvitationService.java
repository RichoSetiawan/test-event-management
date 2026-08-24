package com.hajjtravel.eventmanagement.service;

import com.hajjtravel.eventmanagement.dto.InvitationActionRequest;
import com.hajjtravel.eventmanagement.model.Invitation;
import com.hajjtravel.eventmanagement.repository.InvitationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Service
public class InvitationService {

    private static final Logger log = LoggerFactory.getLogger(InvitationService.class);

    private final InvitationRepository invitationRepository;
    private final StringRedisTemplate redisTemplate;
    private final QRService qrService;

    public InvitationService(InvitationRepository invitationRepository, StringRedisTemplate redisTemplate,
                             QRService qrService) {
        this.invitationRepository = invitationRepository;
        this.redisTemplate = redisTemplate;
        this.qrService = qrService;
    }

    public List<Invitation> getInvitationsByEvent(Long eventId) {
        return invitationRepository.findByEventId(eventId);
    }

    public List<Invitation> getInvitationsByCustomer(Long customerId) {
        return invitationRepository.findByCustomerId(customerId);
    }

    public Invitation getInvitationById(Long id) {
        return invitationRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Invitation not found: " + id));
    }

    @Transactional
    public Invitation respondToInvitation(Long id, InvitationActionRequest request) {
        Invitation invitation = getInvitationById(id);
        String action = request.getAction();

        switch (action.toUpperCase()) {
            case "ACCEPT":
                invitation.setStatus("ACCEPTED");
                invitation.setRespondedAt(LocalDateTime.now());
                String qrToken = qrService.generateToken(invitation.getEvent().getId(), invitation.getCustomer().getId());
                invitation.setQrToken(qrToken);
                log.info("Invitation {} ACCEPTED, QR token generated", id);
                break;

            case "CANCEL":
                invitation.setStatus("CANCELLED");
                invitation.setRespondedAt(LocalDateTime.now());
                log.info("Invitation {} CANCELLED", id);
                break;

            case "HOLD":
                invitation.setStatus("HOLD");
                invitation.setRespondedAt(LocalDateTime.now());
                redisTemplate.opsForValue().set(
                    "invitation:hold:" + id,
                    String.valueOf(System.currentTimeMillis()),
                    120, TimeUnit.HOURS
                );
                log.info("Invitation {} set to HOLD, scheduler set for 5 days", id);
                break;

            default:
                throw new RuntimeException("Invalid action: " + action);
        }

        return invitationRepository.save(invitation);
    }

    public Invitation getInvitationByCustomerIdAndEventId(Long customerId, Long eventId) {
        return invitationRepository.findByEventIdAndCustomerId(eventId, customerId)
            .orElseThrow(() -> new RuntimeException("Invitation not found"));
    }
}
