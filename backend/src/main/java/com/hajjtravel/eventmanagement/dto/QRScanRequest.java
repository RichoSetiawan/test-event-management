package com.hajjtravel.eventmanagement.dto;

public class QRScanRequest {
    private String qrToken;
    private Long eventId;

    public QRScanRequest() {}

    public String getQrToken() { return qrToken; }
    public void setQrToken(String qrToken) { this.qrToken = qrToken; }
    public Long getEventId() { return eventId; }
    public void setEventId(Long eventId) { this.eventId = eventId; }
}
