package com.hajjtravel.eventmanagement.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "bookings")
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "event_id")
    private Event event;

    @Column(name = "product_type", nullable = false)
    private String productType;

    @Column(name = "nominal_dp")
    private BigDecimal nominalDp;

    @Column(name = "plafon_pembiayaan")
    private BigDecimal plafonPembiayaan;

    @Column(name = "tenor_pengajuan")
    private Integer tenorPengajuan;

    @Column(name = "admin_fee_status")
    private String adminFeeStatus = "BELUM";

    @Column(nullable = false)
    private String status = "PENDING";

    @Column(name = "customer_response")
    private String customerResponse = "PENDING";

    @Column(name = "response_reason", columnDefinition = "TEXT")
    private String responseReason;

    @Column(name = "responded_at")
    private LocalDateTime respondedAt;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Customer getCustomer() { return customer; }
    public void setCustomer(Customer customer) { this.customer = customer; }
    public Event getEvent() { return event; }
    public void setEvent(Event event) { this.event = event; }
    public String getProductType() { return productType; }
    public void setProductType(String productType) { this.productType = productType; }
    public BigDecimal getNominalDp() { return nominalDp; }
    public void setNominalDp(BigDecimal nominalDp) { this.nominalDp = nominalDp; }
    public BigDecimal getPlafonPembiayaan() { return plafonPembiayaan; }
    public void setPlafonPembiayaan(BigDecimal plafonPembiayaan) { this.plafonPembiayaan = plafonPembiayaan; }
    public Integer getTenorPengajuan() { return tenorPengajuan; }
    public void setTenorPengajuan(Integer tenorPengajuan) { this.tenorPengajuan = tenorPengajuan; }
    public String getAdminFeeStatus() { return adminFeeStatus; }
    public void setAdminFeeStatus(String adminFeeStatus) { this.adminFeeStatus = adminFeeStatus; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getCustomerResponse() { return customerResponse; }
    public void setCustomerResponse(String customerResponse) { this.customerResponse = customerResponse; }
    public String getResponseReason() { return responseReason; }
    public void setResponseReason(String responseReason) { this.responseReason = responseReason; }
    public LocalDateTime getRespondedAt() { return respondedAt; }
    public void setRespondedAt(LocalDateTime respondedAt) { this.respondedAt = respondedAt; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
