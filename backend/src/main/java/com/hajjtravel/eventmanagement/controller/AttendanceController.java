package com.hajjtravel.eventmanagement.controller;

import com.hajjtravel.eventmanagement.dto.ApiResponse;
import com.hajjtravel.eventmanagement.model.Attendance;
import com.hajjtravel.eventmanagement.repository.AttendanceRepository;
import com.hajjtravel.eventmanagement.service.RedisScanService;
import com.hajjtravel.eventmanagement.dto.QRScanRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    private final AttendanceRepository attendanceRepository;
    private final RedisScanService redisScanService;

    public AttendanceController(AttendanceRepository attendanceRepository, RedisScanService redisScanService) {
        this.attendanceRepository = attendanceRepository;
        this.redisScanService = redisScanService;
    }

    @GetMapping("/event/{eventId}")
    public ResponseEntity<ApiResponse> getAttendanceByEvent(@PathVariable Long eventId) {
        List<Attendance> records = attendanceRepository.findByEventIdOrderByScannedAtDesc(eventId);
        long total = attendanceRepository.countByEventId(eventId);
        return ResponseEntity.ok(ApiResponse.ok("Attendance retrieved", Map.of(
            "records", records,
            "total", total
        )));
    }

    @GetMapping("/event/{eventId}/exists/{customerId}")
    public ResponseEntity<ApiResponse> checkAttendance(@PathVariable Long eventId, @PathVariable Long customerId) {
        boolean exists = attendanceRepository.existsByEventIdAndCustomerId(eventId, customerId);
        return ResponseEntity.ok(ApiResponse.ok("Check complete", Map.of("exists", exists)));
    }

    @PostMapping("/manual")
    public ResponseEntity<ApiResponse> manualScan(@RequestBody QRScanRequest request) {
        Map<String, Object> result = redisScanService.processScan(request, "MANUAL_TOKEN");
        boolean success = (Boolean) result.get("success");
        String message = (String) result.get("message");

        if (success) {
            return ResponseEntity.ok(ApiResponse.ok(message, result));
        } else {
            return ResponseEntity.badRequest().body(ApiResponse.error(message));
        }
    }
}
