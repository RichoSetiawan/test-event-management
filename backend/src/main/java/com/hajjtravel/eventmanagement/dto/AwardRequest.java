package com.hajjtravel.eventmanagement.dto;

public class AwardRequest {
    private String awardTitle;
    private String awardDescription;
    private String awardIcon;

    public AwardRequest() {}

    public String getAwardTitle() { return awardTitle; }
    public void setAwardTitle(String awardTitle) { this.awardTitle = awardTitle; }
    public String getAwardDescription() { return awardDescription; }
    public void setAwardDescription(String awardDescription) { this.awardDescription = awardDescription; }
    public String getAwardIcon() { return awardIcon; }
    public void setAwardIcon(String awardIcon) { this.awardIcon = awardIcon; }
}
