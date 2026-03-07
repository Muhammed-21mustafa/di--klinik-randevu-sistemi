# 🦷 Dental Clinic Appointment System

A modern **full-stack web application** designed to manage dental clinic operations and allow patients to book appointments online easily.

This system digitizes clinic workflows by providing an intuitive interface for patients and secure management tools for doctors and administrators.

---

# 📌 Project Overview

The **Dental Clinic Appointment System** allows patients to:

* View available doctors
* Check available time slots
* Book appointments online

Doctors and administrators can:

* Manage appointments
* Update appointment status
* Generate invoices
* Manage doctor profiles

The project follows a **client-server architecture** using a **React frontend** and a **Spring Boot backend REST API**.

---

# 🚀 Features

### Patient Features

* Browse clinic doctors
* Book appointments online
* Dynamic time slot availability
* Submit patient information securely

### Doctor / Admin Features

* Secure authentication
* View and manage appointments
* Update appointment status
* Invoice creation
* Doctor profile management

### System Features

* RESTful API
* Role-based authorization
* JWT authentication
* Backend validation
* Relational database structure

---

# 🛠 Technologies Used

## Frontend

* React
* Vite
* Tailwind CSS
* Framer Motion
* Axios

## Backend

* Java 17
* Spring Boot
* Spring Security
* Spring Data JPA
* Hibernate Validator
* JWT Authentication

## Database

* MySQL

---

# 🏗 System Architecture

```
Frontend (React)
       ↓
REST API
       ↓
Backend (Spring Boot)
       ↓
Database (MySQL)
```

### Backend Layers

```
Controller  → Handles HTTP requests
Service     → Business logic
Repository  → Database access
Model       → Entity classes
Security    → Authentication & authorization
```

### Frontend Structure

```
src
 ├── components
 │    ├── Hero.jsx
 │    ├── Doctors.jsx
 │    └── AppointmentForm.jsx
 │
 ├── api
 │    └── API configuration
 │
 └── App.jsx
```

---

# 🗄 Database Design

Main tables used in the system:

### Doctors

* id (Primary Key)
* ad
* soyad
* email
* uzmanlik
* deneyim
* ucret

### Appointments

* id (Primary Key)
* hasta_ad
* hasta_soyad
* tc
* telefon
* doktor_id (Foreign Key)
* tarih
* saat
* status

### Invoices

* id (Primary Key)
* appointment_id (Foreign Key)
* tutar
* tarih
* status

### Reviews

Stores patient feedback about doctors or services.

---

# 🔄 User Flow

1. Patient opens the clinic website
2. Browses available doctors
3. Selects doctor and available time slot
4. Submits appointment form
5. Backend validates the request
6. Appointment is stored in the database
7. Doctor/Admin manages appointment through the system

---

# 🔐 Security

The system uses **Spring Security with JWT authentication**:

* Stateless authentication
* Role-based authorization
* Protected endpoints
* Secure login system

---

# ⚙️ Installation

## Clone the Repository

```bash
git clone https://github.com/yourusername/dental-clinic-system.git
cd dental-clinic-system
```

---

## Backend Setup

```bash
cd backend
./mvnw spring-boot:run
```

Backend runs on:

```
http://localhost:8080
```

---

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on:

```
http://localhost:5173
```

---

# 📈 Future Improvements

* Admin dashboard interface
* Doctor dashboard interface
* Appointment calendar
* Email notifications
* Performance optimization with caching

---

# 👨‍💻 Author

Developed as a **Database Management & Web Programming project**.
