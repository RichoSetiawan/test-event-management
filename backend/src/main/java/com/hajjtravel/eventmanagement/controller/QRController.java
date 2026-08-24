package com.hajjtravel.eventmanagement.controller;

import com.hajjtravel.eventmanagement.dto.ApiResponse;
import com.hajjtravel.eventmanagement.dto.QRScanRequest;
import com.hajjtravel.eventmanagement.service.QRService;
import com.hajjtravel.eventmanagement.service.RedisScanService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/qr")
public class QRController {

    private final QRService qrService;
    private final RedisScanService redisScanService;

    public QRController(QRService qrService, RedisScanService redisScanService) {
        this.qrService = qrService;
        this.redisScanService = redisScanService;
    }

    @PostMapping("/generate")
    public ResponseEntity<ApiResponse> generateQR(
            @RequestParam Long eventId,
            @RequestParam Long customerId) {
        String token = qrService.generateToken(eventId, customerId);
        return ResponseEntity.ok(ApiResponse.ok("QR token generated", Map.of("token", token)));
    }

    @PostMapping("/scan")
    public ResponseEntity<ApiResponse> scanQR(@RequestBody QRScanRequest request) {
        Map<String, Object> result = redisScanService.processScan(request);
        boolean success = (Boolean) result.get("success");
        String message = (String) result.get("message");

        if (success) {
            return ResponseEntity.ok(ApiResponse.ok(message, result));
        } else {
            return ResponseEntity.badRequest().body(ApiResponse.error(message));
        }
    }
}
