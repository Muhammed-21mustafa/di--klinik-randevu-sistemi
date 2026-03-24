package com.klinik.service;

import com.klinik.model.Appointment;
import com.klinik.model.Doctor;
import com.klinik.model.Invoice;
import com.klinik.repository.AppointmentRepository;
import com.klinik.repository.DoctorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@Service
public class AppointmentService {

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private InvoiceService invoiceService;

    @Autowired
    private com.klinik.repository.DoctorAvailabilityRepository doctorAvailabilityRepository;

    public List<Appointment> getAllAppointments() {
        return appointmentRepository.findAll();
    }

    public Optional<Appointment> getAppointmentById(Long id) {
        return appointmentRepository.findById(id);
    }

    public List<Appointment> getAppointmentsByDoctor(Long doctorId) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new RuntimeException("Doktor bulunamadı: " + doctorId));
        return appointmentRepository.findByDoctor(doctor);
    }

    public List<Appointment> getAppointmentsByPatient(String tc, String hastaAd, String hastaSoyad) {
        return appointmentRepository.findByTcAndHastaAdAndHastaSoyad(tc, hastaAd, hastaSoyad);
    }

    public List<Appointment> getAppointmentsByDateRange(LocalDate startDate, LocalDate endDate) {
        return appointmentRepository.findByTarihBetween(startDate, endDate);
    }

    public List<Appointment> getDoctorAppointmentsByDateRange(Long doctorId, LocalDate startDate, LocalDate endDate) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new RuntimeException("Doktor bulunamadı: " + doctorId));
        return appointmentRepository.findByDoctorAndTarihBetween(doctor, startDate, endDate);
    }

    @Transactional
    public Appointment createAppointment(Appointment appointment) {
        // Validate doctor exists
        if (appointment.getDoctor() == null || appointment.getDoctor().getId() == null) {
            throw new RuntimeException("Doktor seçimi yapılmalıdır");
        }

        Doctor doctor = doctorRepository.findById(appointment.getDoctor().getId())
                .orElseThrow(() -> new RuntimeException("Doktor bulunamadı"));

        // Check for appointment conflicts
        if (hasConflict(doctor, appointment.getTarih(), appointment.getSaat())) {
            throw new RuntimeException("Bu tarih ve saatte zaten bir randevu mevcut");
        }

        // Check if time is within doctor's working hours
        if (!isWithinWorkingHours(doctor, appointment.getTarih(), appointment.getSaat())) {
            throw new RuntimeException("Seçilen gün ve saat doktorun çalışma takvimine uygun değil (veya doktor o gün çalışmıyor)");
        }

        // Save appointment
        Appointment savedAppointment = appointmentRepository.save(appointment);

        // Create invoice automatically
        Invoice invoice = new Invoice();
        invoice.setAppointment(savedAppointment);
        invoice.setTutar(doctor.getUcret());
        invoice.setAciklama(doctor.getUzmanlik() + " muayenesi - " + doctor.getFullName());
        invoiceService.createInvoice(invoice);

        return savedAppointment;
    }

    public Appointment updateAppointment(Long id, Appointment appointmentDetails) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Randevu bulunamadı: " + id));

        // Check for conflicts if date/time is being changed
        if (!appointment.getTarih().equals(appointmentDetails.getTarih()) ||
                !appointment.getSaat().equals(appointmentDetails.getSaat())) {

            if (hasConflict(appointment.getDoctor(), appointmentDetails.getTarih(), appointmentDetails.getSaat())) {
                throw new RuntimeException("Bu tarih ve saatte zaten bir randevu mevcut");
            }
        }

        appointment.setHastaAd(appointmentDetails.getHastaAd());
        appointment.setHastaSoyad(appointmentDetails.getHastaSoyad());
        appointment.setTc(appointmentDetails.getTc());
        appointment.setTelefon(appointmentDetails.getTelefon());
        appointment.setTarih(appointmentDetails.getTarih());
        appointment.setSaat(appointmentDetails.getSaat());
        appointment.setBolum(appointmentDetails.getBolum());
        appointment.setStatus(appointmentDetails.getStatus());

        return appointmentRepository.save(appointment);
    }

    public Appointment updateAppointmentStatus(Long id, Appointment.AppointmentStatus newStatus) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Randevu bulunamadı: " + id));

        appointment.setStatus(newStatus);
        return appointmentRepository.save(appointment);
    }

    public void deleteAppointment(Long id) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Randevu bulunamadı: " + id));
        appointmentRepository.delete(appointment);
    }

    public boolean hasConflict(Doctor doctor, LocalDate tarih, LocalTime saat) {
        List<Appointment> conflictingAppointments = appointmentRepository
                .findByDoctorAndTarihAndSaat(doctor, tarih, saat);
        return !conflictingAppointments.isEmpty();
    }

    private boolean isWithinWorkingHours(Doctor doctor, LocalDate date, LocalTime appointmentTime) {
        List<com.klinik.model.DoctorAvailability> availabilities = doctorAvailabilityRepository
                .findByDoctorAndDayOfWeek(doctor, date.getDayOfWeek());
        
        if (availabilities.isEmpty()) {
            return false; // No availability on this day
        }

        for (com.klinik.model.DoctorAvailability avail : availabilities) {
            if (!appointmentTime.isBefore(avail.getStartTime()) && appointmentTime.isBefore(avail.getEndTime())) {
                return true; // The appointment time falls within an available slot
            }
        }
        return false;
    }

    public List<LocalTime> getAvailableTimeSlots(Long doctorId, LocalDate date) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new RuntimeException("Doktor bulunamadı: " + doctorId));

        List<Appointment> existingAppointments = appointmentRepository.findByTarihAndDoctor(date, doctor);
        List<com.klinik.model.DoctorAvailability> availabilities = doctorAvailabilityRepository
                .findByDoctorAndDayOfWeek(doctor, date.getDayOfWeek());

        java.util.List<LocalTime> allSlots = new java.util.ArrayList<>();
        
        // Generate 30-minute slots based on the doctor's real availabilities for that day
        for (com.klinik.model.DoctorAvailability avail : availabilities) {
            LocalTime currentSlot = avail.getStartTime();
            while (currentSlot.isBefore(avail.getEndTime())) {
                allSlots.add(currentSlot);
                currentSlot = currentSlot.plusMinutes(30);
            }
        }

        return allSlots.stream()
                .filter(slot -> existingAppointments.stream()
                        .noneMatch(app -> app.getSaat().equals(slot)))
                .toList();
    }
}