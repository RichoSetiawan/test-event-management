package com.hajjtravel.eventmanagement.controller;

import com.hajjtravel.eventmanagement.dto.ApiResponse;
import com.hajjtravel.eventmanagement.service.AnalyticsService;
import com.hajjtravel.eventmanagement.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;
    private final AnalyticsService analyticsService;

    public DashboardController(DashboardService dashboardService, AnalyticsService analyticsService) {
        this.dashboardService = dashboardService;
        this.analyticsService = analyticsService;
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse> getStats() {
        return ResponseEntity.ok(ApiResponse.ok("Dashboard stats", dashboardService.getDashboardStats()));
    }

    @GetMapping("/syao-stats")
    public ResponseEntity<ApiResponse> getSyaoStats(@RequestParam String city) {
        return ResponseEntity.ok(ApiResponse.ok("SYAO stats", analyticsService.getSyaoDashboard(city)));
    }
}
