package com.klinik;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.klinik.model.Admin;
import com.klinik.model.Doctor;
import com.klinik.repository.AdminRepository;
import com.klinik.repository.DoctorRepository;

import java.math.BigDecimal;

@SpringBootApplication
public class KlinikApplication {

    public static void main(String[] args) {
        SpringApplication.run(KlinikApplication.class, args);
    }

    @Bean
    public CommandLineRunner initData(AdminRepository adminRepository, DoctorRepository doctorRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            String newHash = passwordEncoder.encode("123456");

            // update admin
            Admin admin = adminRepository.findByUsername("admin").orElse(new Admin());
            admin.setUsername("admin");
            admin.setPassword(newHash);
            adminRepository.save(admin);

            // update all doctors
            java.util.List<Doctor> doctors = doctorRepository.findAll();
            if (doctors.isEmpty()) {
                Doctor doctor = new Doctor();
                doctor.setAd("Test");
                doctor.setSoyad("Doktor");
                doctor.setEmail("dr@klinik.com");
                doctor.setSifre(newHash);
                doctor.setUzmanlik("Genel Diş");
                doctor.setDeneyim(5);
                doctor.setUcret(new java.math.BigDecimal("500.00"));
                doctorRepository.save(doctor);
            } else {
                for (Doctor d : doctors) {
                    d.setSifre(newHash);
                    doctorRepository.save(d);
                }
            }
        };
    }
}