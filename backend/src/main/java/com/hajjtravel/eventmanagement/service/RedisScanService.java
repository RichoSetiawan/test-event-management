package com.hajjtravel.eventmanagement.service;

import com.hajjtravel.eventmanagement.dto.QRScanRequest;
import com.hajjtravel.eventmanagement.model.Attendance;
import com.hajjtravel.eventmanagement.model.Customer;
import com.hajjtravel.eventmanagement.model.Invitation;
import com.hajjtravel.eventmanagement.repository.AttendanceRepository;
import com.hajjtravel.eventmanagement.repository.CustomerRepository;
import com.hajjtravel.eventmanagement.repository.InvitationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Service
public class RedisScanService {

    private static final Logger log = LoggerFactory.getLogger(RedisScanService.class);

    private final InvitationRepository invitationRepository;
    private final CustomerRepository customerRepository;
    private final AttendanceRepository attendanceRepository;
    private final QRService qrService;
    private final StringRedisTemplate redisTemplate;

    private static final String SCAN_LOG_PREFIX = "scan:log:";

    public RedisScanService(InvitationRepository invitationRepository, CustomerRepository customerRepository,
                            AttendanceRepository attendanceRepository, QRService qrService,
                            StringRedisTemplate redisTemplate) {
        this.invitationRepository = invitationRepository;
        this.customerRepository = customerRepository;
        this.attendanceRepository = attendanceRepository;
        this.qrService = qrService;
        this.redisTemplate = redisTemplate;
    }

    public Map<String, Object> processScan(QRScanRequest request) {
        return processScan(request, "QR_CAMERA");
    }

    public Map<String, Object> processScan(QRScanRequest request, String scanMethod) {
        Map<String, Object> result = new HashMap<>();

        String customerIdStr = qrService.extractCustomerId(request.getQrToken());
        if (customerIdStr == null) {
            result.put("success", false);
            result.put("message", "QR Code tidak valid");
            return result;
        }

        Long customerId = Long.parseLong(customerIdStr);

        Invitation invitation = invitationRepository
            .findByEventIdAndCustomerId(request.getEventId(), customerId)
            .orElse(null);

        if (invitation == null) {
            result.put("success", false);
            result.put("message", "Undangan tidak ditemukan untuk event ini");
            return result;
        }

        if (!"ACCEPTED".equals(invitation.getStatus())) {
            result.put("success", false);
            result.put("message", "Status undangan: " + invitation.getStatus() + ". Hanya status ACCEPTED yang bisa di-scan.");
            result.put("customerName", invitation.getCustomer().getFullName());
            result.put("status", invitation.getStatus());
            return result;
        }

        boolean isValid = qrService.validateToken(request.getQrToken(), request.getEventId());
        if (!isValid) {
            result.put("success", false);
            result.put("message", "QR Code sudah expired atau tidak valid");
            result.put("customerName", invitation.getCustomer().getFullName());
            return result;
        }

        if (attendanceRepository.existsByEventIdAndCustomerId(request.getEventId(), customerId)) {
            result.put("success", false);
            result.put("message", invitation.getCustomer().getFullName() + " sudah tercatat hadir sebelumnya");
            result.put("customerName", invitation.getCustomer().getFullName());
            result.put("customerId", customerId);
            result.put("duplicate", true);
            return result;
        }

        Customer customer = customerRepository.findById(customerId).orElse(null);

        Attendance attendance = new Attendance();
        attendance.setEventId(request.getEventId());
        attendance.setCustomerId(customerId);
        attendance.setCustomerName(invitation.getCustomer().getFullName());
        attendance.setCustomerEmail(customer != null ? customer.getEmail() : "");
        attendance.setCustomerCity(customer != null ? customer.getCity() : "");
        attendance.setScanMethod(scanMethod);
        attendance.setStatus("HADIR");
        attendance.setScannedAt(LocalDateTime.now());
        attendanceRepository.save(attendance);

        String logKey = SCAN_LOG_PREFIX + request.getEventId() + ":" + customerId;
        redisTemplate.opsForValue().set(logKey, "SCANNED:" + System.currentTimeMillis());

        result.put("success", true);
        result.put("message", "Presensi berhasil! Selamat datang, " + invitation.getCustomer().getFullName());
        result.put("customerName", invitation.getCustomer().getFullName());
        result.put("customerEmail", customer != null ? customer.getEmail() : "");
        result.put("customerCity", customer != null ? customer.getCity() : "");
        result.put("eventId", request.getEventId());
        result.put("customerId", customerId);
        result.put("scannedAt", LocalDateTime.now().toString());
        result.put("scanMethod", scanMethod);

        log.info("ATTENDANCE RECORDED: customer={} event={} method={}", invitation.getCustomer().getFullName(), request.getEventId(), scanMethod);
        return result;
    }
}
