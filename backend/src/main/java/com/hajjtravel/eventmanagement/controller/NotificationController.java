package com.hajjtravel.eventmanagement.controller;

import com.hajjtravel.eventmanagement.dto.ApiResponse;
import com.hajjtravel.eventmanagement.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping("/{customerId}")
    public ResponseEntity<ApiResponse> getNotifications(@PathVariable Long customerId) {
        return ResponseEntity.ok(ApiResponse.ok("Notifications retrieved",
            notificationService.getNotificationsByCustomer(customerId)));
    }

    @GetMapping("/{customerId}/unread")
    public ResponseEntity<ApiResponse> getUnreadNotifications(@PathVariable Long customerId) {
        return ResponseEntity.ok(ApiResponse.ok("Unread notifications",
            notificationService.getUnreadNotifications(customerId)));
    }

    @GetMapping("/{customerId}/count")
    public ResponseEntity<ApiResponse> countUnread(@PathVariable Long customerId) {
        return ResponseEntity.ok(ApiResponse.ok("Unread count",
            notificationService.countUnread(customerId)));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<ApiResponse> markAsRead(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Notification marked as read",
            notificationService.markAsRead(id)));
    }

    @PostMapping("/{id}/accept")
    public ResponseEntity<ApiResponse> acceptInvitation(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(ApiResponse.ok("Undangan diterima",
                notificationService.acceptInvitationNotification(id)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
