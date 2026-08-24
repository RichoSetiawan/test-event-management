package com.hajjtravel.eventmanagement.dto;

public class EventRequest {
    private String title;
    private String description;
    private String eventDate;
    private String location;
    private String targetCity;
    private Boolean targetRepeatOrderOnly;

    public EventRequest() {}

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getEventDate() { return eventDate; }
    public void setEventDate(String eventDate) { this.eventDate = eventDate; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getTargetCity() { return targetCity; }
    public void setTargetCity(String targetCity) { this.targetCity = targetCity; }
    public Boolean getTargetRepeatOrderOnly() { return targetRepeatOrderOnly; }
    public void setTargetRepeatOrderOnly(Boolean targetRepeatOrderOnly) { this.targetRepeatOrderOnly = targetRepeatOrderOnly; }
}
