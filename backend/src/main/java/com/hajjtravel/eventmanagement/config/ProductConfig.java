package com.hajjtravel.eventmanagement.config;

import java.math.BigDecimal;

public enum ProductConfig {
    UMROH("Pembiayaan Umroh", true, new BigDecimal("40000000"), 7),
    HAJI_REGULER("Haji Reguler", false, new BigDecimal("25000000"), 7),
    HAJI_KHUSUS("Haji Khusus", false, new BigDecimal("70000000"), 7),
    KEBERANGKATAN_HAJI("Keberangkatan Haji", false, new BigDecimal("35000000"), 7);

    private final String label;
    private final boolean dpRequired;
    private final BigDecimal maxPlafon;
    private final int maxTenor;

    ProductConfig(String label, boolean dpRequired, BigDecimal maxPlafon, int maxTenor) {
        this.label = label;
        this.dpRequired = dpRequired;
        this.maxPlafon = maxPlafon;
        this.maxTenor = maxTenor;
    }

    public String getLabel() { return label; }
    public boolean isDpRequired() { return dpRequired; }
    public BigDecimal getMaxPlafon() { return maxPlafon; }
    public int getMaxTenor() { return maxTenor; }

    public static ProductConfig fromCode(String code) {
        for (ProductConfig pc : values()) {
            if (pc.name().equalsIgnoreCase(code)) return pc;
        }
        return null;
    }
}
