package com.hajjtravel.eventmanagement.dto;

import java.math.BigDecimal;

public class BookingRequest {
    private Long customerId;
    private Long eventId;
    private String productType;
    private BigDecimal nominalDp;
    private BigDecimal plafonPembiayaan;
    private Integer tenorPengajuan;
    private String notes;

    public BookingRequest() {}

    public Long getCustomerId() { return customerId; }
    public void setCustomerId(Long customerId) { this.customerId = customerId; }
    public Long getEventId() { return eventId; }
    public void setEventId(Long eventId) { this.eventId = eventId; }
    public String getProductType() { return productType; }
    public void setProductType(String productType) { this.productType = productType; }
    public BigDecimal getNominalDp() { return nominalDp; }
    public void setNominalDp(BigDecimal nominalDp) { this.nominalDp = nominalDp; }
    public BigDecimal getPlafonPembiayaan() { return plafonPembiayaan; }
    public void setPlafonPembiayaan(BigDecimal plafonPembiayaan) { this.plafonPembiayaan = plafonPembiayaan; }
    public Integer getTenorPengajuan() { return tenorPengajuan; }
    public void setTenorPengajuan(Integer tenorPengajuan) { this.tenorPengajuan = tenorPengajuan; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
