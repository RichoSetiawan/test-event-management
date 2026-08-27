package com.hajjtravel.eventmanagement.service;

import com.hajjtravel.eventmanagement.dto.EmailBlastUploadRequest;
import com.hajjtravel.eventmanagement.model.Customer;
import com.hajjtravel.eventmanagement.model.EmailBlastLog;
import com.hajjtravel.eventmanagement.model.Event;
import com.hajjtravel.eventmanagement.model.Invitation;
import com.hajjtravel.eventmanagement.repository.CustomerRepository;
import com.hajjtravel.eventmanagement.repository.EmailBlastLogRepository;
import com.hajjtravel.eventmanagement.repository.EventRepository;
import com.hajjtravel.eventmanagement.repository.InvitationRepository;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.scheduling.annotation.Async;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class EmailBlastService {

    private static final Logger log = LoggerFactory.getLogger(EmailBlastService.class);

    private final JavaMailSender mailSender;
    private final EventRepository eventRepository;
    private final EmailBlastLogRepository emailBlastLogRepository;
    private final CustomerRepository customerRepository;
    private final InvitationRepository invitationRepository;
    private final QRService qrService;
    private final PasswordEncoder passwordEncoder;

    @Value("${spring.mail.username}")
    private String mailFrom;

    public EmailBlastService(JavaMailSender mailSender, EventRepository eventRepository,
                             EmailBlastLogRepository emailBlastLogRepository,
                             CustomerRepository customerRepository,
                             InvitationRepository invitationRepository,
                             QRService qrService,
                             PasswordEncoder passwordEncoder) {
        this.mailSender = mailSender;
        this.eventRepository = eventRepository;
        this.emailBlastLogRepository = emailBlastLogRepository;
        this.customerRepository = customerRepository;
        this.invitationRepository = invitationRepository;
        this.qrService = qrService;
        this.passwordEncoder = passwordEncoder;
    }

    @Async
    @org.springframework.transaction.annotation.Transactional
    public void processBlast(Long eventId, Long syaoId, EmailBlastUploadRequest request) {
        Event event = eventRepository.findById(eventId)
            .orElseThrow(() -> new RuntimeException("Event not found: " + eventId));

        Customer syao = syaoId != null ? customerRepository.findById(syaoId).orElse(null) : null;
        String syaoName = syao != null ? syao.getFullName() : "Admin";
        String syaoPhone = syao != null ? syao.getPhone() : "-";

        String defaultCity = request.getCity() != null && !request.getCity().isEmpty()
            ? request.getCity()
            : (event.getTargetCity() != null && !event.getTargetCity().isEmpty() ? event.getTargetCity() : "Luar Kota");

        List<EmailBlastUploadRequest.EmailBlastEntry> entries = request.getEntries();
        if (entries == null) return;

        for (EmailBlastUploadRequest.EmailBlastEntry entry : entries) {
            EmailBlastLog logEntry = new EmailBlastLog();
            logEntry.setEventId(eventId);
            logEntry.setSyaoId(syaoId);
            logEntry.setRecipientName(entry.getName());
            logEntry.setRecipientEmail(entry.getEmail());
            logEntry.setCity(entry.getCity() != null && !entry.getCity().isEmpty() ? entry.getCity() : defaultCity);
            logEntry.setStatus("PENDING");
            emailBlastLogRepository.save(logEntry);

            try {
                Customer customer = resolveOrCreateCustomer(entry, defaultCity);

                Invitation invitation = invitationRepository
                    .findByEventIdAndCustomerId(eventId, customer.getId())
                    .orElse(null);

                if (invitation == null) {
                    invitation = new Invitation();
                    invitation.setEvent(event);
                    invitation.setCustomer(customer);
                }

                invitation.setStatus("ACCEPTED");
                invitation.setRespondedAt(LocalDateTime.now());
                String qrToken = qrService.generateToken(eventId, customer.getId());
                invitation.setQrToken(qrToken);
                invitationRepository.save(invitation);

                byte[] qrImage = qrService.generateQrImage(qrToken);
                String contentId = "qr-" + UUID.randomUUID();

                MimeMessage mimeMessage = mailSender.createMimeMessage();
                MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");
                helper.setFrom(mailFrom);
                helper.setTo(entry.getEmail());
                helper.setSubject("Undangan Event: " + event.getTitle());
                helper.addInline(contentId, new ByteArrayResource(qrImage), "image/png");
                helper.setText(buildEmailHtml(
                    event.getTitle(),
                    event.getDescription(),
                    event.getLocation(),
                    event.getEventDate() != null ? event.getEventDate().toString() : "-",
                    entry.getName(),
                    syaoName,
                    syaoPhone,
                    contentId
                ), true);

                mailSender.send(mimeMessage);

                logEntry.setStatus("SENT");
                logEntry.setQrToken(qrToken);
                logEntry.setSentAt(LocalDateTime.now());
                emailBlastLogRepository.save(logEntry);

                log.info("Email blast sent to {} ({}) for event {}", entry.getName(), entry.getEmail(), event.getTitle());
            } catch (Exception e) {
                logEntry.setStatus("FAILED");
                logEntry.setErrorMessage(e.getMessage());
                emailBlastLogRepository.save(logEntry);
                log.error("Failed to send email blast to {} ({}): {}", entry.getName(), entry.getEmail(), e.getMessage(), e);
            }
        }
    }

    private Customer resolveOrCreateCustomer(EmailBlastUploadRequest.EmailBlastEntry entry, String defaultCity) {
        String email = entry.getEmail();
        if (email != null && !email.isBlank()) {
            var existing = customerRepository.findByEmail(email);
            if (existing.isPresent()) {
                return existing.get();
            }
        }

        Customer customer = new Customer();
        customer.setFullName(entry.getName() != null ? entry.getName() : email);
        customer.setEmail(email);
        customer.setPhone(entry.getPhone());
        customer.setCity(entry.getCity() != null && !entry.getCity().isEmpty() ? entry.getCity() : defaultCity);
        customer.setUsername("ext_" + UUID.randomUUID().toString().substring(0, 12));
        customer.setPasswordHash(passwordEncoder.encode(UUID.randomUUID().toString()));
        customer.setRole("CUSTOMER");
        customer.setIsRepeatOrder(false);
        customer.setPhoneVerified(false);
        return customerRepository.save(customer);
    }

    public List<EmailBlastLog> getBlastLogsByEvent(Long eventId) {
        return emailBlastLogRepository.findByEventIdOrderByCreatedAtDesc(eventId);
    }

    public List<EmailBlastLog> getBlastLogsBySyao(Long syaoId) {
        return emailBlastLogRepository.findBySyaoIdOrderByCreatedAtDesc(syaoId);
    }

    public long getBlastSentCount(Long eventId) {
        return emailBlastLogRepository.countByEventIdAndStatus(eventId, "SENT");
    }

    public long getBlastFailedCount(Long eventId) {
        return emailBlastLogRepository.countByEventIdAndStatus(eventId, "FAILED");
    }

    public long getBlastTotalCount(Long eventId) {
        return emailBlastLogRepository.countByEventId(eventId);
    }

    public List<Object[]> getBlastStatsByEvent(Long eventId) {
        return emailBlastLogRepository.countByEventIdGroupByStatus(eventId);
    }

    private String buildEmailHtml(String eventTitle, String eventDescription, String eventLocation,
                                   String eventDate, String recipientName, String syaoName,
                                   String syaoPhone, String qrContentId) {
        return """
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
            </head>
            <body style="margin:0; padding:0; background-color:#f4f4f4; font-family: Arial, sans-serif;">
                <table width="100%%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f4; padding:20px;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff; border-radius:8px; overflow:hidden;">
                                <tr>
                                    <td style="background-color:#1a5276; padding:30px; text-align:center;">
                                        <h1 style="color:#ffffff; margin:0; font-size:24px;">%s</h1>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:30px;">
                                        <p style="color:#333; font-size:16px;">Yth. <strong>%s</strong>,</p>
                                        <p style="color:#333; font-size:14px; line-height:1.6;">
                                            Kami mengundang Anda untuk bergabung dalam event berikut:
                                        </p>
                                        <table width="100%%" cellpadding="12" cellspacing="0" style="background-color:#f8f9fa; border-radius:6px; margin:20px 0; border-left:4px solid #1a5276;">
                                            <tr>
                                                <td>
                                                    <p style="margin:5px 0; color:#555;"><strong>Event:</strong> %s</p>
                                                    <p style="margin:5px 0; color:#555;"><strong>Deskripsi:</strong> %s</p>
                                                    <p style="margin:5px 0; color:#555;"><strong>Lokasi:</strong> %s</p>
                                                    <p style="margin:5px 0; color:#555;"><strong>Tanggal:</strong> %s</p>
                                                </td>
                                            </tr>
                                        </table>
                                        <p style="color:#333; font-size:14px; line-height:1.6;">
                                            Tunjukkan QR code di bawah ini kepada petugas (SYAO/Admin) saat check-in.
                                            QR akan di-scan untuk mencatat kehadiran Anda.
                                        </p>
                                        <table width="100%%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td align="center" style="padding:20px;">
                                    <img src="cid:%s" alt="QR Code Kehadiran" width="200" height="200"
                                         style="border-radius:8px; border:2px solid #1a5276; padding:8px; background:#ffffff;" />
                                                </td>
                                            </tr>
                                        </table>
                                        <hr style="border:none; border-top:1px solid #eee; margin:25px 0;">
                                        <p style="color:#333; font-size:14px; line-height:1.6;">
                                            Hubungi kontak SYAO untuk informasi lebih lanjut:
                                        </p>
                                        <table width="100%%" cellpadding="8" cellspacing="0" style="background-color:#eaf2f8; border-radius:6px;">
                                            <tr>
                                                <td>
                                                    <p style="margin:3px 0; color:#555;"><strong>Kontak SYAO:</strong> %s</p>
                                                    <p style="margin:3px 0; color:#555;"><strong>Telepon:</strong> %s</p>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="background-color:#f4f4f4; padding:20px; text-align:center;">
                                        <p style="color:#999; font-size:12px; margin:0;">
                                            &copy; 2026 Hajj Travel Event Management. All rights reserved.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
            """.formatted(
                eventTitle,
                recipientName,
                eventTitle,
                eventDescription != null ? eventDescription : "-",
                eventLocation != null ? eventLocation : "-",
                eventDate,
                qrContentId,
                syaoName,
                syaoPhone
        );
    }
}
