package com.klinik.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.klinik.model.Appointment;

import java.time.LocalDate;
import java.time.LocalTime;

public class AppointmentDTO {

    private Long id;
    private String hastaAd;
    private String hastaSoyad;
    private String tc;
    private String telefon;
    
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate tarih;
    
    @JsonFormat(pattern = "HH:mm")
    private LocalTime saat;
    
    private String bolum;
    private String status;
    private Long doctorId;
    private String doctorAdi;
    private String doctorSoyadi;
    private String uzmanlik;

    public AppointmentDTO() {}

    public static AppointmentDTO fromEntity(Appointment appointment) {
        if (appointment == null) return null;
        
        AppointmentDTO dto = new AppointmentDTO();
        dto.setId(appointment.getId());
        dto.setHastaAd(appointment.getHastaAd());
        dto.setHastaSoyad(appointment.getHastaSoyad());
        dto.setTc(appointment.getTc());
        dto.setTelefon(appointment.getTelefon());
        dto.setTarih(appointment.getTarih());
        dto.setSaat(appointment.getSaat());
        dto.setBolum(appointment.getBolum());
        if (appointment.getStatus() != null) {
            dto.setStatus(appointment.getStatus().name());
        }
        
        if (appointment.getDoctor() != null) {
            dto.setDoctorId(appointment.getDoctor().getId());
            dto.setDoctorAdi(appointment.getDoctor().getAd());
            dto.setDoctorSoyadi(appointment.getDoctor().getSoyad());
            dto.setUzmanlik(appointment.getDoctor().getUzmanlik());
        }
        
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getHastaAd() { return hastaAd; }
    public void setHastaAd(String hastaAd) { this.hastaAd = hastaAd; }

    public String getHastaSoyad() { return hastaSoyad; }
    public void setHastaSoyad(String hastaSoyad) { this.hastaSoyad = hastaSoyad; }

    public String getTc() { return tc; }
    public void setTc(String tc) { this.tc = tc; }

    public String getTelefon() { return telefon; }
    public void setTelefon(String telefon) { this.telefon = telefon; }

    public LocalDate getTarih() { return tarih; }
    public void setTarih(LocalDate tarih) { this.tarih = tarih; }

    public LocalTime getSaat() { return saat; }
    public void setSaat(LocalTime saat) { this.saat = saat; }

    public String getBolum() { return bolum; }
    public void setBolum(String bolum) { this.bolum = bolum; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Long getDoctorId() { return doctorId; }
    public void setDoctorId(Long doctorId) { this.doctorId = doctorId; }

    public String getDoctorAdi() { return doctorAdi; }
    public void setDoctorAdi(String doctorAdi) { this.doctorAdi = doctorAdi; }

    public String getDoctorSoyadi() { return doctorSoyadi; }
    public void setDoctorSoyadi(String doctorSoyadi) { this.doctorSoyadi = doctorSoyadi; }

    public String getUzmanlik() { return uzmanlik; }
    public void setUzmanlik(String uzmanlik) { this.uzmanlik = uzmanlik; }
}
