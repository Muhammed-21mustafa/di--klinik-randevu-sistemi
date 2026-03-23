package com.klinik.dto;

import java.math.BigDecimal;

public class AdminStatsDTO {
    private long totalAppointments;
    private long totalPatients;
    private long totalDoctors;
    private BigDecimal totalRevenue;

    public AdminStatsDTO() {}

    public AdminStatsDTO(long totalAppointments, long totalPatients, long totalDoctors, BigDecimal totalRevenue) {
        this.totalAppointments = totalAppointments;
        this.totalPatients = totalPatients;
        this.totalDoctors = totalDoctors;
        this.totalRevenue = totalRevenue;
    }

    public long getTotalAppointments() {
        return totalAppointments;
    }

    public void setTotalAppointments(long totalAppointments) {
        this.totalAppointments = totalAppointments;
    }

    public long getTotalPatients() {
        return totalPatients;
    }

    public void setTotalPatients(long totalPatients) {
        this.totalPatients = totalPatients;
    }

    public long getTotalDoctors() {
        return totalDoctors;
    }

    public void setTotalDoctors(long totalDoctors) {
        this.totalDoctors = totalDoctors;
    }

    public BigDecimal getTotalRevenue() {
        return totalRevenue;
    }

    public void setTotalRevenue(BigDecimal totalRevenue) {
        this.totalRevenue = totalRevenue;
    }
}
