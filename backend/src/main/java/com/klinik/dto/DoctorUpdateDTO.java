package com.klinik.dto;

import java.math.BigDecimal;

public class DoctorUpdateDTO {
    private BigDecimal price;       // Maps to Entity's 'ucret'
    private Integer experience;     // Maps to Entity's 'deneyim'
    private String specialty;       // Maps to Entity's 'uzmanlik'
    private String about;           // Maps to Entity's 'hakkinda'

    public DoctorUpdateDTO() {}

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public Integer getExperience() {
        return experience;
    }

    public void setExperience(Integer experience) {
        this.experience = experience;
    }

    public String getSpecialty() {
        return specialty;
    }

    public void setSpecialty(String specialty) {
        this.specialty = specialty;
    }

    public String getAbout() {
        return about;
    }

    public void setAbout(String about) {
        this.about = about;
    }
}
