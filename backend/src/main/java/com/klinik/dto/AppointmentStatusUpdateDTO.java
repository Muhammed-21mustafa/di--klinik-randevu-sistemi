package com.klinik.dto;

import com.klinik.model.Appointment.AppointmentStatus;
import jakarta.validation.constraints.NotNull;

public class AppointmentStatusUpdateDTO {
    
    @NotNull(message = "Statü boş olamaz")
    private AppointmentStatus status;

    public AppointmentStatusUpdateDTO() {}

    public AppointmentStatus getStatus() {
        return status;
    }

    public void setStatus(AppointmentStatus status) {
        this.status = status;
    }
}
