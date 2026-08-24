package com.hajjtravel.eventmanagement.dto;

public class BookingResponseRequest {
    private String response;
    private String reason;

    public BookingResponseRequest() {}

    public String getResponse() { return response; }
    public void setResponse(String response) { this.response = response; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}
