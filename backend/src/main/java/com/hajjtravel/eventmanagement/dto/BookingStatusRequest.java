package com.hajjtravel.eventmanagement.dto;

public class BookingStatusRequest {
    private String status;
    private String adminFeeStatus;

    public BookingStatusRequest() {}

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getAdminFeeStatus() { return adminFeeStatus; }
    public void setAdminFeeStatus(String adminFeeStatus) { this.adminFeeStatus = adminFeeStatus; }
}
