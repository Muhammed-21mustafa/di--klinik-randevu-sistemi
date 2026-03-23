# Technical Report: Dental Clinic Appointment System (Diş Kliniği Randevu Sistemi)

## 1. Project Overview
The **Diş Kliniği Randevu Sistemi** is a comprehensive software platform designed to manage and streamline operations for a dental clinic. 
* **What the project does:** It allows patients to view clinic services, browse dental professionals, and book appointments online. It also provides capabilities for clinic staff to manage appointments, doctors, patient reviews, and invoicing.
* **Main goal:** The primary goal is to digitize the clinic's workflow, providing an easy-to-use booking interface for patients while offering secure management tools for administrators and doctors.
* **Type of system:** A full-stack web application with a decoupled client-server architecture (React frontend, Spring Boot backend REST API).

---

## 2. Technologies Used

### Frontend Technologies
* **React 19:** The core UI library used for building interactive and component-based user interfaces.
* **Vite:** Used as the frontend build tool and development server. *Chosen for its instantaneous hot-module replacement and extremely fast build times.*
* **Tailwind CSS 4:** A utility-first CSS framework. *Used to quickly style components directly within JSX without writing custom CSS files.*
* **Framer Motion:** An animation library for React. *Used to create smooth, dynamic micro-interactions and transitions, giving the application a premium feel.*
* **Axios:** A promise-based HTTP client for making API requests to the backend.

### Backend Technologies
* **Java 17:** The core programming language for the backend, utilizing modern language features.
* **Spring Boot 3.2.0:** The primary backend framework. *Used for its auto-configuration, robust ecosystem, and ability to quickly create production-ready REST APIs.*
  * **Spring Data JPA:** Used for database interactions and object-relational mapping (ORM).
  * **Spring Security:** Used to secure the application.
* **JSON Web Token (JJWT 0.11.5):** *Used for implementing stateless, secure authentication mechanisms.*
* **Hibernate Validator:** Used for backend input validation.

### Database Systems
* **MySQL 8:** A relational database management system. *Chosen for its reliability, ACID compliance, and strong support within the Spring ecosystem.*

---

## 3. Architecture

The project follows a standard **Client-Server architecture**, consisting of a decoupled frontend and backend that communicate via a RESTful API.

### Backend Architecture
The backend is built around the **Layered MVC (Model-View-Controller) pattern** tailored for REST APIs (excluding the View layer, which is handled by React):
* **Controllers (`com.klinik.controller`):** Expose HTTP endpoints, map incoming requests, and return appropriate HTTP responses.
* **Services (`com.klinik.service`):** Contain the core business logic, orchestrating calls between repositories and providing data to controllers.
* **Repositories (`com.klinik.repository`):** Data access interfaces extending Spring Data JPA's `JpaRepository` to perform CRUD operations on the database.
* **Models / Entities (`com.klinik.model`):** Java classes representing database tables.
* **Security (`com.klinik.security`):** Contains JWT filters, user details services, and configuration for role-based access.

### Frontend Architecture
The frontend is a component-based static application located in the `frontend` directory.
* `src/components/`: Modular, reusable UI components (`Hero.jsx`, `Doctors.jsx`, `AppointmentForm.jsx`) that form sections of the site.
* `src/api/`: Centralized HTTP request configurations.
* `src/App.jsx`: Main UI aggregator acting as the landing page layout.

---

## 4. Features / Functionalities

* **Authentication & Authorization:** Secure login system using JWT. Endpoints are protected dynamically using `@PreAuthorize("hasRole('DOCTOR') or hasRole('ADMIN')")`.
* **Appointment Booking & Management:** 
  * Patient Facing: Public endpoints (`/appointments/public`) allow patients to create an appointment.
  * Internal: Doctors and Admins can view appointments by date ranges, update statuses, or delete them.
* **Dynamic Time Slot Calculation:** System dynamically checks and retrieves available appointment slots for a given doctor and date (`/appointments/public/available-slots`).
* **Invoicing System:** Every appointment can be mapped to a financial invoice with varying statuses (Pending, Paid, Cancelled).
* **Doctor Profiles:** Management of dental staff, including their specialties, working hours, pricing, and profile images.
* **Input Validation:** Both robust frontend and stringent backend validations (e.g., verifying that a Turkish ID `TC` is precisely 11 digits via Regex `@Pattern(regexp = "\\d{11}")`).

---

## 5. Database Design

The system relies on a relational database design with Hibernate/JPA mapping managing the schema dynamically.

### Core Tables & Structure
1. **`doctors`**
   * **Columns:** `id` (PK), `ad`, `soyad`, `email` (Unique), `sifre`, `uzmanlik`, `deneyim`, `ucret`, `calisma_saatleri`, etc.
2. **`appointments`**
   * **Columns:** `id` (PK), `hasta_ad`, `hasta_soyad`, `tc` (Length: 11), `telefon`, `doktor_id` (FK to `doctors`), `tarih`, `saat`, `bolum`, `status`.
3. **`invoices`**
   * **Columns:** `id` (PK), `appointment_id` (FK to `appointments`, Unique), `tutar`, `aciklama`, `tarih`, `status`.
4. **`reviews`**
   * Used to record feedback regarding services or doctors.

### ER Relationship Structure
* **Doctor to Appointments:** `One-to-Many` relationship. A single doctor (`doctor`) can have multiple appointments mapped to them (`List<Appointment> appointments`).
* **Appointment to Invoice:** `One-to-One` relationship. An appointment is tied to exactly one financial invoice record via the `appointment_id` foreign key.

---

## 6. Important Code Components

* **`SecurityConfig.java` (`backend/src/main/java/com/klinik/security/SecurityConfig.java`):**
  This crucial configuration file establishes the security perimeter. It configures the JWT authentication filters, explicit CORS definitions (managing allowed headers, credentials, and methods), and HTTP request authorization strings. Public paths are explicitly permitted (`/auth/**`, `/public/**`), while others require specific roles.
* **`AppointmentController.java`:**
  A multifaceted REST controller handling both public patient inputs and secure administrative actions (like fetching doctor-specific tasks). It bridges the gap between the `AppointmentService` data logic and HTTP clients.
* **`Appointment.java` (Model):**
  This entity is central to the system, weaving together the `Doctor` relationship and `Invoice` relationship while holding rigorous JPA validation logic constraints (`@NotBlank`, `@NotNull`, `@Pattern`).
* **`App.jsx` (`frontend/src/App.jsx`):**
  The entry point of the React app that orchestrates the navigation bar, `Hero`, `Doctors`, and `AppointmentForm` components, providing the primary user interface.

---

## 7. User Flow

1. **Discovery (Patient):** The patient navigates to the clinic's landing page (rendered by `App.jsx`). The `Hero.jsx` component provides immediate visual engagement.
2. **Browsing:** The user scrolls down to view clinic professionals in the `Doctors.jsx` component. 
3. **Booking:** The patient decides to book a service and interacts with the `AppointmentForm.jsx`. They provide personal data (Name, Surname, TC, Phone), select a doctor, and choose an available date and time.
4. **Data Submission:** Upon form submission, Axios sends a `POST` request to the backend's `/appointments/public` endpoint.
5. **Backend Processing:** `AppointmentController` catches the request. The data is validated by Hibernate. If successful, `AppointmentService` executes the persistence logic to the MySQL database.
6. **Internal Management:** A Doctor or Admin logs in via the UI/API (receiving a JWT token) to monitor their daily queue, update the status of the appointment (e.g., to "Completed"), and issue a corresponding `Invoice`.

---

## 8. Strengths of the Project

* **Robust Security Implementation:** Using Spring Security with stateless JWT tokens prevents session hijacking and cleanly segregates Admin and Doctor administrative access.
* **Excellent Backend Validation:** Rather than solely relying on the frontend, the backend mandates strict data formats (e.g., Turkish ID length, email structural checks, and precise timestamp formats) via `jakarta.validation`.
* **Clean API Design:** Endpoints are intelligently segmented (e.g., separating `/public/` actions from secured `/doctor/{id}/` endpoints).
* **Modern UI Stack:** Implementation of React alongside Tailwind CSS and Framer Motion sets the foundation for high aesthetics, responsive layouts, and strong front-end performance.

---

## 9. Possible Improvements

* **Frontend Dashboard Completion:** While the backend fully supports role-based administration for doctors and admins, the frontend repository appears visually tailored primarily for patients (missing explicit routing maps for Dashboard components). Creating `AdminDashboard.jsx` and `DoctorDashboard.jsx` using React Router would bring feature parity between the API and UI.
* **Code Quality / DTO Implementation:** Models like `Doctor.java` expose entities directly to the controller layer. Fortunately, passwords are protected via `@JsonIgnore`, but migrating to a strict Request/Response DTO (Data Transfer Object) pattern will prevent future data leakages.
* **Performance / Scalability:**
  * Add database indexing to frequently searched columns like `tarih` (Date) and `doktor_id` in the `appointments` table.
  * Implement Redis caching to prevent database hits on highly queried but infrequently changed endpoints, like getting the full list of Doctors.
* **Security Enhancements:** Implement rate-limiting on public API endpoints (like appointment creation and login) to prevent automated DDoS actions or brute force attacks.

---

## 10. Summary

The **Diş Kliniği Randevu Sistemi** is a highly capable, modern full-stack web application tailored for the healthcare sector. By combining the rigid, enterprise-grade safety of a Java Spring Boot backend with the dynamic, reactive nature of a React frontend, the system guarantees both reliability and a premier user-experience. The backend sets an excellent example of a RESTful architectural pattern, incorporating layered security, precise relational database structures, and comprehensive data validation. With minor additions to the frontend management interfaces and database-level query optimization, this application is a production-ready, highly scalable solution for clinical operations.
