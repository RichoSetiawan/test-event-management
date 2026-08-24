package com.hajjtravel.eventmanagement.dto;

public class BlastRequest {
    private String title;
    private String message;
    private String targetCity;
    private Boolean targetRepeatOrderOnly;

    public BlastRequest() {}

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public String getTargetCity() { return targetCity; }
    public void setTargetCity(String targetCity) { this.targetCity = targetCity; }
    public Boolean getTargetRepeatOrderOnly() { return targetRepeatOrderOnly; }
    public void setTargetRepeatOrderOnly(Boolean targetRepeatOrderOnly) { this.targetRepeatOrderOnly = targetRepeatOrderOnly; }
}
