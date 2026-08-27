package com.hajjtravel.eventmanagement.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.MultiFormatWriter;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import javax.imageio.ImageIO;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@Service
public class QRService {

    private static final Logger log = LoggerFactory.getLogger(QRService.class);

    private final StringRedisTemplate redisTemplate;

    @Value("${app.qr-secret}")
    private String qrSecret;

    private static final String QR_PREFIX = "qr:scan:";
    private static final long QR_EXPIRY_HOURS = 24;

    public QRService(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    public String generateToken(Long eventId, Long customerId) {
        String payload = eventId + ":" + customerId;
        String hmac = generateHmac(payload);

        String token = Base64.getUrlEncoder().withoutPadding()
            .encodeToString((payload + ":" + hmac).getBytes(StandardCharsets.UTF_8));

        redisTemplate.opsForValue().set(
            QR_PREFIX + token,
            payload,
            QR_EXPIRY_HOURS,
            TimeUnit.HOURS
        );

        log.info("QR token generated for event={} customer={}", eventId, customerId);
        return token;
    }

    public boolean validateToken(String token, Long eventId) {
        String redisKey = QR_PREFIX + token;
        String cachedPayload = redisTemplate.opsForValue().get(redisKey);

        if (cachedPayload == null) {
            log.warn("QR token not found in Redis: {}", token);
            return false;
        }

        String[] parts = cachedPayload.split(":");
        if (parts.length != 2) {
            return false;
        }

        long cachedEventId = Long.parseLong(parts[0]);
        if (cachedEventId != eventId) {
            log.warn("QR token event mismatch: expected={}, got={}", eventId, cachedEventId);
            return false;
        }

        redisTemplate.delete(redisKey);
        log.info("QR token validated and consumed for event={}", eventId);
        return true;
    }

    public String extractCustomerId(String token) {
        try {
            byte[] decoded = Base64.getUrlDecoder().decode(token);
            String payload = new String(decoded, StandardCharsets.UTF_8);
            String[] parts = payload.split(":");
            if (parts.length >= 2) {
                return parts[1];
            }
        } catch (Exception e) {
            log.error("Failed to extract customer ID from token", e);
        }
        return null;
    }

    public byte[] generateQrImage(String data) {
        try {
            Map<EncodeHintType, Object> hints = new HashMap<>();
            hints.put(EncodeHintType.CHARACTER_SET, "UTF-8");
            hints.put(EncodeHintType.MARGIN, 1);
            BitMatrix matrix = new MultiFormatWriter().encode(
                data, BarcodeFormat.QR_CODE, 240, 240, hints);
            BufferedImage image = MatrixToImageWriter.toBufferedImage(matrix);
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            ImageIO.write(image, "png", baos);
            return baos.toByteArray();
        } catch (Exception e) {
            log.error("Failed to generate QR image", e);
            throw new RuntimeException("Failed to generate QR image", e);
        }
    }

    private String generateHmac(String data) {        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(qrSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(hash);
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate HMAC", e);
        }
    }
}
