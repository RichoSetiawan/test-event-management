package com.hajjtravel.eventmanagement.controller;

import com.hajjtravel.eventmanagement.dto.ApiResponse;
import com.hajjtravel.eventmanagement.dto.InvitationActionRequest;
import com.hajjtravel.eventmanagement.service.InvitationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/invitations")
public class InvitationController {

    private final InvitationService invitationService;

    public InvitationController(InvitationService invitationService) {
        this.invitationService = invitationService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse> getInvitations(@RequestParam(required = false) Long eventId,
                                                      @RequestParam(required = false) Long customerId) {
        if (eventId != null) {
            return ResponseEntity.ok(ApiResponse.ok("Invitations retrieved", invitationService.getInvitationsByEvent(eventId)));
        }
        if (customerId != null) {
            return ResponseEntity.ok(ApiResponse.ok("Invitations retrieved", invitationService.getInvitationsByCustomer(customerId)));
        }
        return ResponseEntity.ok(ApiResponse.ok("Provide eventId or customerId", null));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse> getInvitationById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Invitation retrieved", invitationService.getInvitationById(id)));
    }

    @GetMapping("/customer/{customerId}/event/{eventId}")
    public ResponseEntity<ApiResponse> getInvitationByCustomerAndEvent(
            @PathVariable Long customerId, @PathVariable Long eventId) {
        return ResponseEntity.ok(ApiResponse.ok("Invitation retrieved",
            invitationService.getInvitationByCustomerIdAndEventId(customerId, eventId)));
    }

    @PutMapping("/{id}/respond")
    public ResponseEntity<ApiResponse> respondToInvitation(
            @PathVariable Long id,
            @RequestBody InvitationActionRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Invitation updated",
            invitationService.respondToInvitation(id, request)));
    }
}
