package com.hajjtravel.eventmanagement.service;

import com.hajjtravel.eventmanagement.dto.EmailBlastUploadRequest;
import com.hajjtravel.eventmanagement.model.Customer;
import com.hajjtravel.eventmanagement.model.EmailBlastLog;
import com.hajjtravel.eventmanagement.model.Event;
import com.hajjtravel.eventmanagement.repository.CustomerRepository;
import com.hajjtravel.eventmanagement.repository.EmailBlastLogRepository;
import com.hajjtravel.eventmanagement.repository.EventRepository;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;
import java.util.UUID;

@Service
public class EmailBlastService {

    private static final Logger log = LoggerFactory.getLogger(EmailBlastService.class);

    private final JavaMailSender mailSender;
    private final EventRepository eventRepository;
    private final EmailBlastLogRepository emailBlastLogRepository;
    private final CustomerRepository customerRepository;

    @Value("${spring.mail.username}")
    private String mailFrom;

    public EmailBlastService(JavaMailSender mailSender, EventRepository eventRepository,
                             EmailBlastLogRepository emailBlastLogRepository,
                             CustomerRepository customerRepository) {
        this.mailSender = mailSender;
        this.eventRepository = eventRepository;
        this.emailBlastLogRepository = emailBlastLogRepository;
        this.customerRepository = customerRepository;
    }

    @Async
    @org.springframework.transaction.annotation.Transactional
    public void processBlast(Long eventId, Long syaoId, List<EmailBlastUploadRequest.EmailBlastEntry> entries) {
        Event event = eventRepository.findById(eventId)
            .orElseThrow(() -> new RuntimeException("Event not found: " + eventId));

        Customer syao = syaoId != null ? customerRepository.findById(syaoId).orElse(null) : null;
        String syaoName = syao != null ? syao.getFullName() : "Admin";
        String syaoPhone = syao != null ? syao.getPhone() : "-";

        for (EmailBlastUploadRequest.EmailBlastEntry entry : entries) {
            EmailBlastLog logEntry = new EmailBlastLog();
            logEntry.setEventId(eventId);
            logEntry.setSyaoId(syaoId);
            logEntry.setRecipientName(entry.getName());
            logEntry.setRecipientEmail(entry.getEmail());
            logEntry.setStatus("PENDING");
            emailBlastLogRepository.save(logEntry);

            try {
                String qrToken = UUID.randomUUID().toString();
                String qrTokenBase64 = Base64.getEncoder().encodeToString(qrToken.getBytes());

                String htmlContent = buildEmailHtml(
                    event.getTitle(),
                    event.getDescription(),
                    event.getLocation(),
                    event.getEventDate() != null ? event.getEventDate().toString() : "-",
                    entry.getName(),
                    syaoName,
                    syaoPhone,
                    qrToken
                );

                MimeMessage mimeMessage = mailSender.createMimeMessage();
                MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");
                helper.setFrom(mailFrom);
                helper.setTo(entry.getEmail());
                helper.setSubject("Undangan Event: " + event.getTitle());
                helper.setText(htmlContent, true);

                mailSender.send(mimeMessage);

                logEntry.setStatus("SENT");
                logEntry.setSentAt(LocalDateTime.now());
                emailBlastLogRepository.save(logEntry);

                log.info("Email blast sent to {} ({}) for event {}", entry.getName(), entry.getEmail(), event.getTitle());
            } catch (Exception e) {
                logEntry.setStatus("FAILED");
                logEntry.setErrorMessage(e.getMessage());
                emailBlastLogRepository.save(logEntry);

                log.error("Failed to send email blast to {} ({}): {}", entry.getName(), entry.getEmail(), e.getMessage());
            }
        }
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
                                   String syaoPhone, String qrToken) {
        return """
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
            </head>
            <body style="margin:0; padding:0; background-color:#f4f4f4; font-family: Arial, sans-serif;">
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f4; padding:20px;">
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
                                        <table width="100%" cellpadding="12" cellspacing="0" style="background-color:#f8f9fa; border-radius:6px; margin:20px 0; border-left:4px solid #1a5276;">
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
                                            Silakan gunakan kode QR / token berikut untuk registrasi:
                                        </p>
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td align="center" style="padding:15px;">
                                                    <div style="background-color:#eaf2f8; border:2px dashed #1a5276; border-radius:8px; padding:15px; display:inline-block;">
                                                        <code style="font-size:14px; color:#1a5276; letter-spacing:1px;">%s</code>
                                                    </div>
                                                </td>
                                            </tr>
                                        </table>
                                        <hr style="border:none; border-top:1px solid #eee; margin:25px 0;">
                                        <p style="color:#333; font-size:14px; line-height:1.6;">
                                            Hubungi kontak SYAO untuk informasi lebih lanjut:
                                        </p>
                                        <table width="100%" cellpadding="8" cellspacing="0" style="background-color:#eaf2f8; border-radius:6px;">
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
                recipientName,
                qrToken,
                syaoName,
                syaoPhone
        );
    }
}
