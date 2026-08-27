package com.hajjtravel.eventmanagement.dto;

import java.util.List;

public class EmailBlastUploadRequest {
    private List<EmailBlastEntry> entries;
    private String city;

    public EmailBlastUploadRequest() {}

    public List<EmailBlastEntry> getEntries() { return entries; }
    public void setEntries(List<EmailBlastEntry> entries) { this.entries = entries; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public static class EmailBlastEntry {
        private String name;
        private String email;
        private String phone;
        private String city;

        public EmailBlastEntry() {}

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getCity() { return city; }
        public void setCity(String city) { this.city = city; }
    }
}
