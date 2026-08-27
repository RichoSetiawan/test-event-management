package com.hajjtravel.eventmanagement.dto;

import java.util.List;

public class EmailBlastUploadRequest {
    private List<EmailBlastEntry> entries;

    public EmailBlastUploadRequest() {}

    public List<EmailBlastEntry> getEntries() { return entries; }
    public void setEntries(List<EmailBlastEntry> entries) { this.entries = entries; }

    public static class EmailBlastEntry {
        private String name;
        private String email;

        public EmailBlastEntry() {}

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
    }
}
