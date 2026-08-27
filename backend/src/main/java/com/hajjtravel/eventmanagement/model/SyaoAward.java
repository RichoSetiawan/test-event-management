package com.hajjtravel.eventmanagement.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "syao_awards")
public class SyaoAward {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "syao_id", nullable = false)
    private Long syaoId;

    @Column(name = "admin_id", nullable = false)
    private Long adminId;

    @Column(name = "award_title", nullable = false)
    private String awardTitle;

    @Column(name = "award_description", columnDefinition = "TEXT")
    private String awardDescription;

    @Column(name = "award_icon")
    private String awardIcon = "trophy";

    @Column(name = "is_visible")
    private Boolean isVisible = true;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getSyaoId() { return syaoId; }
    public void setSyaoId(Long syaoId) { this.syaoId = syaoId; }
    public Long getAdminId() { return adminId; }
    public void setAdminId(Long adminId) { this.adminId = adminId; }
    public String getAwardTitle() { return awardTitle; }
    public void setAwardTitle(String awardTitle) { this.awardTitle = awardTitle; }
    public String getAwardDescription() { return awardDescription; }
    public void setAwardDescription(String awardDescription) { this.awardDescription = awardDescription; }
    public String getAwardIcon() { return awardIcon; }
    public void setAwardIcon(String awardIcon) { this.awardIcon = awardIcon; }
    public Boolean getIsVisible() { return isVisible; }
    public void setIsVisible(Boolean isVisible) { this.isVisible = isVisible; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
