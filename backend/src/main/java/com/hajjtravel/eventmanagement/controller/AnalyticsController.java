package com.hajjtravel.eventmanagement.controller;

import com.hajjtravel.eventmanagement.dto.ApiResponse;
import com.hajjtravel.eventmanagement.service.AnalyticsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/performance")
    public ResponseEntity<ApiResponse> getPerformanceMetrics() {
        return ResponseEntity.ok(ApiResponse.ok("Performance metrics", analyticsService.getPerformanceMetrics()));
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<ApiResponse> getLeaderboard() {
        return ResponseEntity.ok(ApiResponse.ok("Leaderboard", analyticsService.getLeaderboard()));
    }

    @GetMapping("/trends")
    public ResponseEntity<ApiResponse> getTrendData() {
        return ResponseEntity.ok(ApiResponse.ok("Trend data", analyticsService.getTrendData()));
    }

    @GetMapping("/event/{eventId}")
    public ResponseEntity<ApiResponse> getEventPerformance(@PathVariable Long eventId) {
        try {
            return ResponseEntity.ok(ApiResponse.ok("Event performance", analyticsService.getEventPerformance(eventId)));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/syao-dashboard")
    public ResponseEntity<ApiResponse> getSyaoDashboard(@RequestParam String city) {
        return ResponseEntity.ok(ApiResponse.ok("SYAO dashboard", analyticsService.getSyaoDashboard(city)));
    }
}
