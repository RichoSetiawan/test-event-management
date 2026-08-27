package com.hajjtravel.eventmanagement.dto;

public class InvitationActionRequest {
    private String action;

    public InvitationActionRequest() {}

    public InvitationActionRequest(String action) {
        this.action = action;
    }

    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }
}
