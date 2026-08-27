package com.hajjtravel.eventmanagement.dto;

public class FeedbackRequest {
    private String feedbackText;
    private Integer rating;

    public FeedbackRequest() {}

    public String getFeedbackText() { return feedbackText; }
    public void setFeedbackText(String feedbackText) { this.feedbackText = feedbackText; }
    public Integer getRating() { return rating; }
    public void setRating(Integer rating) { this.rating = rating; }
}
