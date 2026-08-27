package com.hajjtravel.eventmanagement.controller;

import com.hajjtravel.eventmanagement.dto.ApiResponse;
import com.hajjtravel.eventmanagement.dto.AwardRequest;
import com.hajjtravel.eventmanagement.dto.FeedbackRequest;
import com.hajjtravel.eventmanagement.service.SyaoService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/syao")
public class SyaoController {

    private final SyaoService syaoService;

    public SyaoController(SyaoService syaoService) {
        this.syaoService = syaoService;
    }

    @PostMapping("/{syaoId}/feedback")
    public ResponseEntity<ApiResponse> giveFeedback(
            @PathVariable Long syaoId,
            @RequestBody FeedbackRequest request) {
        try {
            Long adminId = (Long) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            return ResponseEntity.ok(ApiResponse.ok("Feedback given", syaoService.giveFeedback(syaoId, adminId, request)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/{syaoId}/award")
    public ResponseEntity<ApiResponse> giveAward(
            @PathVariable Long syaoId,
            @RequestBody AwardRequest request) {
        try {
            Long adminId = (Long) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            return ResponseEntity.ok(ApiResponse.ok("Award given", syaoService.giveAward(syaoId, adminId, request)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/{syaoId}/feedback")
    public ResponseEntity<ApiResponse> getFeedbackForSyao(@PathVariable Long syaoId) {
        return ResponseEntity.ok(ApiResponse.ok("Feedback retrieved", syaoService.getFeedbackForSyao(syaoId)));
    }

    @GetMapping("/{syaoId}/awards")
    public ResponseEntity<ApiResponse> getAwardsForSyao(@PathVariable Long syaoId) {
        return ResponseEntity.ok(ApiResponse.ok("Awards retrieved", syaoService.getAwardsForSyao(syaoId)));
    }

    @GetMapping("/awards")
    public ResponseEntity<ApiResponse> getAllVisibleAwards() {
        return ResponseEntity.ok(ApiResponse.ok("All visible awards", syaoService.getAllVisibleAwards()));
    }

    @GetMapping("/{syaoId}/performance")
    public ResponseEntity<ApiResponse> getSyaoPerformance(@PathVariable Long syaoId) {
        return ResponseEntity.ok(ApiResponse.ok("SYAO performance", syaoService.getSyaoPerformance(syaoId)));
    }
}
