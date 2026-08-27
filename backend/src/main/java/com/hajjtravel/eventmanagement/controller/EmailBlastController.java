package com.hajjtravel.eventmanagement.controller;

import com.hajjtravel.eventmanagement.dto.ApiResponse;
import com.hajjtravel.eventmanagement.dto.EmailBlastUploadRequest;
import com.hajjtravel.eventmanagement.service.EmailBlastService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/blast")
public class EmailBlastController {

    private final EmailBlastService emailBlastService;

    public EmailBlastController(EmailBlastService emailBlastService) {
        this.emailBlastService = emailBlastService;
    }

    @PostMapping("/{eventId}/send")
    public ResponseEntity<ApiResponse> sendBlast(
            @PathVariable Long eventId,
            @RequestBody EmailBlastUploadRequest request) {
        try {
            Long syaoId = null;
            Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            if (principal instanceof Long) {
                syaoId = (Long) principal;
            }

            emailBlastService.processBlast(eventId, syaoId, request.getEntries());
            return ResponseEntity.ok(ApiResponse.ok("Email blast processing started for " + request.getEntries().size() + " recipients", null));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/{eventId}/stats")
    public ResponseEntity<ApiResponse> getBlastStats(@PathVariable Long eventId) {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalCount", emailBlastService.getBlastTotalCount(eventId));
        stats.put("sentCount", emailBlastService.getBlastSentCount(eventId));
        stats.put("failedCount", emailBlastService.getBlastFailedCount(eventId));
        stats.put("statusBreakdown", emailBlastService.getBlastStatsByEvent(eventId));
        return ResponseEntity.ok(ApiResponse.ok("Blast stats", stats));
    }

    @GetMapping("/{eventId}/logs")
    public ResponseEntity<ApiResponse> getBlastLogs(@PathVariable Long eventId) {
        return ResponseEntity.ok(ApiResponse.ok("Blast logs", emailBlastService.getBlastLogsByEvent(eventId)));
    }
}
