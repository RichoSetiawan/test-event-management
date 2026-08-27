package com.hajjtravel.eventmanagement.service;

import com.hajjtravel.eventmanagement.dto.InvitationActionRequest;
import com.hajjtravel.eventmanagement.model.Invitation;
import com.hajjtravel.eventmanagement.model.Notification;
import com.hajjtravel.eventmanagement.repository.InvitationRepository;
import com.hajjtravel.eventmanagement.repository.NotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    private final NotificationRepository notificationRepository;
    private final InvitationRepository invitationRepository;
    private final InvitationService invitationService;

    public NotificationService(NotificationRepository notificationRepository,
                              InvitationRepository invitationRepository,
                              InvitationService invitationService) {
        this.notificationRepository = notificationRepository;
        this.invitationRepository = invitationRepository;
        this.invitationService = invitationService;
    }

    public List<Notification> getNotificationsByCustomer(Long customerId) {
        return notificationRepository.findByCustomerIdOrderByCreatedAtDesc(customerId);
    }

    public List<Notification> getUnreadNotifications(Long customerId) {
        return notificationRepository.findByCustomerIdAndIsReadFalse(customerId);
    }

    public long countUnread(Long customerId) {
        return notificationRepository.countByCustomerIdAndIsReadFalse(customerId);
    }

    public Notification markAsRead(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
            .orElseThrow(() -> new RuntimeException("Notification not found"));
        notification.setIsRead(true);
        return notificationRepository.save(notification);
    }

    public Invitation acceptInvitationNotification(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
            .orElseThrow(() -> new RuntimeException("Notification not found"));

        if (!"INVITATION".equals(notification.getType()) || notification.getReferenceId() == null) {
            throw new RuntimeException("Notifikasi ini bukan undangan yang bisa diterima");
        }

        Invitation invitation = invitationRepository.findById(notification.getReferenceId())
            .orElseThrow(() -> new RuntimeException("Undangan tidak ditemukan"));

        if ("PENDING".equals(invitation.getStatus())) {
            invitation = invitationService.respondToInvitation(invitation.getId(), new InvitationActionRequest("ACCEPT"));
            log.info("Invitation {} accepted via notification {}", invitation.getId(), notificationId);
        }

        notification.setIsRead(true);
        notificationRepository.save(notification);

        return invitation;
    }
}
