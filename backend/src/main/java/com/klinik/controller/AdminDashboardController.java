package com.klinik.controller;

import com.klinik.dto.AdminStatsDTO;
import com.klinik.repository.AppointmentRepository;
import com.klinik.repository.DoctorRepository;
import com.klinik.repository.InvoiceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/admin")
@CrossOrigin(origins = "*", maxAge = 3600)
public class AdminDashboardController {

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private InvoiceRepository invoiceRepository;

    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminStatsDTO> getDashboardStats() {
        long totalAppointments = appointmentRepository.count();
        Long distinctPatientsOpt = appointmentRepository.countDistinctPatients();
        long totalPatients = distinctPatientsOpt != null ? distinctPatientsOpt : 0L;
        long totalDoctors = doctorRepository.count();
        BigDecimal totalRevenue = invoiceRepository.getTotalPaidAmount();
        
        if (totalRevenue == null) {
            totalRevenue = BigDecimal.ZERO;
        }

        AdminStatsDTO stats = new AdminStatsDTO(totalAppointments, totalPatients, totalDoctors, totalRevenue);
        return ResponseEntity.ok(stats);
    }
}
