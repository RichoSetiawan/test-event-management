package com.hajjtravel.eventmanagement.service;

import com.hajjtravel.eventmanagement.model.Booking;
import com.hajjtravel.eventmanagement.model.Invitation;
import com.hajjtravel.eventmanagement.model.Notification;
import com.hajjtravel.eventmanagement.repository.BookingRepository;
import com.hajjtravel.eventmanagement.repository.InvitationRepository;
import com.hajjtravel.eventmanagement.repository.NotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.Set;

@Service
public class SchedulerService {

    private static final Logger log = LoggerFactory.getLogger(SchedulerService.class);

    private final StringRedisTemplate redisTemplate;
    private final InvitationRepository invitationRepository;
    private final NotificationRepository notificationRepository;
    private final BookingRepository bookingRepository;

    public SchedulerService(StringRedisTemplate redisTemplate, InvitationRepository invitationRepository,
                            NotificationRepository notificationRepository, BookingRepository bookingRepository) {
        this.redisTemplate = redisTemplate;
        this.invitationRepository = invitationRepository;
        this.notificationRepository = notificationRepository;
        this.bookingRepository = bookingRepository;
    }

    @Scheduled(fixedRate = 3600000)
    public void processHoldInvitations() {
        log.info("Running scheduled task: processing HOLD invitations");
        Set<String> holdKeys = redisTemplate.keys("invitation:hold:*");
        if (holdKeys == null || holdKeys.isEmpty()) return;

        for (String key : holdKeys) {
            try {
                Long invitationId = Long.parseLong(key.replace("invitation:hold:", ""));
                String timestamp = redisTemplate.opsForValue().get(key);
                if (timestamp == null) continue;

                long elapsed = System.currentTimeMillis() - Long.parseLong(timestamp);
                if (elapsed >= 5L * 24 * 60 * 60 * 1000) {
                    Invitation invitation = invitationRepository.findById(invitationId).orElse(null);
                    if (invitation != null && "HOLD".equals(invitation.getStatus())) {
                        invitation.setStatus("CANCELLED");
                        invitationRepository.save(invitation);

                        Notification n = new Notification();
                        n.setCustomerId(invitation.getCustomer().getId());
                        n.setTitle("Follow-Up: Undangan Kadaluarsa");
                        n.setMessage("Undangan ke event '" + invitation.getEvent().getTitle() + "' telah berakhir masa tenggangnya.");
                        n.setType("FOLLOW_UP");
                        notificationRepository.save(n);
                        redisTemplate.delete(key);
                        log.info("HOLD invitation {} auto-cancelled", invitationId);
                    }
                }
            } catch (Exception e) {
                log.error("Error processing HOLD key {}: {}", key, e.getMessage());
            }
        }
    }

    @Scheduled(fixedRate = 3600000)
    public void processHoldBookings() {
        log.info("Running scheduled task: processing HOLD bookings");
        Set<String> holdKeys = redisTemplate.keys("booking:hold:*");
        if (holdKeys == null || holdKeys.isEmpty()) return;

        for (String key : holdKeys) {
            try {
                Long bookingId = Long.parseLong(key.replace("booking:hold:", ""));
                String timestamp = redisTemplate.opsForValue().get(key);
                if (timestamp == null) continue;

                long elapsed = System.currentTimeMillis() - Long.parseLong(timestamp);
                if (elapsed >= 5L * 24 * 60 * 60 * 1000) {
                    Booking booking = bookingRepository.findById(bookingId).orElse(null);
                    if (booking != null && "HOLD".equals(booking.getStatus())) {
                        booking.setStatus("SENT");
                        booking.setCustomerResponse("PENDING");
                        bookingRepository.save(booking);

                        Notification n = new Notification();
                        n.setCustomerId(booking.getCustomer().getId());
                        n.setTitle("Follow-Up: Konfirmasi Booking");
                        n.setMessage("Booking " + booking.getProductType() + " masih menunggu konfirmasi Anda. Silakan pilih Ambil, Cancel, atau Others.");
                        n.setType("FOLLOW_UP");
                        notificationRepository.save(n);
                        redisTemplate.delete(key);
                        log.info("HOLD booking {} re-sent to customer", bookingId);
                    }
                }
            } catch (Exception e) {
                log.error("Error processing HOLD booking key {}: {}", key, e.getMessage());
            }
        }
    }
}
