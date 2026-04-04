# 🏠 Smart Hostel Complaint & Issue Tracking System

A sophisticated full-stack solution designed to streamline the management of maintenance issues in a hostel environment. The system bridges the gap between students, technical staff, and administration through a unified digital platform.

---

## 🎯 Project Objective

The primary goal of the **Smart Hostel Complaint System** is to automate and organize the lifecycle of maintenance requests. It eliminates traditional paper-based tracking, providing transparency, accountability, and data-driven insights for hostel management.

---

## 👥 Target Audience & Personas

### 1. Students (The Requesters)
- **Need**: A quick way to report issues (leaks, power failures, broken furniture).
- **Control**: Submit without login, track status using a unique ID or phone number, and confirm once resolved.

### 2. Technicians (The Solvers)
- **Need**: A clear list of pending tasks relevant to their expertise (Electricity, Plumbing, etc.).
- **Action**: Update task status from "Pending" to "In Progress" and finally "Resolved".

### 3. Admins (The Managers)
- **Need**: Oversee all operations, manage staff, and analyze performance.
- **Action**: Assign technicians, monitor SLA breaches, and view analytics on issue trends and staff efficiency.

---

## ✨ Core Features & Workflows

### 🛠️ Student Workflow
- **Verification**: Only verified students (based on enrollment number) can file complaints.
- **Dynamic Submission**: Categorized issue selection (Category → Specific Issue) for precise reporting.
- **Multi-Tab Tracking**: Track complaints via **Tracking ID**, **Enrollment Number**, or **Phone Number**.
- **Resolution Loop**: Complaints remain "Resolved" until the student confirms, ensuring actual satisfaction.

### 👨‍🔧 Technician Dashboard
- **Role-Based Views**: Technicians see complaints filtered by their specialization.
- **Interactive Status Updates**: Simple buttons to transition complaints through their lifecycle.

### 📊 Admin Control Center
- **Smart Assignment**: Manually assign or re-assign technicians to specific complaints.
- **Analytics Powered by Recharts**:
    - Issue Distribution by Category.
    - Status Breakdown (Pending vs. Resolved).
    - Daily Complaint Trends.
    - Staff Performance Metrics.
- **SLA Monitoring**: Real-time tracking of complaint age with color-coded alerts.

---

## ⚡ Technical Stack

| Layer | Technology | Key Use Case |
| :--- | :--- | :--- |
| **Frontend** | React (Vite) | Modern, fast UI with dynamic components. |
| **Styling** | Tailwind CSS v4 | Utility-first, high-performance styling. |
| **State/API** | Axios | Robust HTTP client for backend communication. |
| **Backend** | Node.js + Express | Scalable REST API layer. |
| **ORM** | Prisma | Type-safe database access and migrations. |
| **Database** | PostgreSQL | Relational storage for complex data consistency. |
| **Auth** | JWT & bcrypt | Secure authenticated access for staff only. |
| **Visualization** | Recharts | Interactive dashboards and charts. |

---

## 📐 System Architecture & Workflow

```mermaid
graph TD
    A[Student] --> B{Verification}
    B -- Valid --> C[Submit Complaint]
    C --> D[System Generates ID]
    D --> E[Technician Assigned]
    E --> F[Work Started]
    F --> G[Resolved by Technician]
    G --> H[Student Confirms]
    H --> I[Archive/Completed]
    
    J[Admin] --> K[Monitor Issues]
    K --> L[Assign/Recall Staff]
    K --> M[View Analytics]
    
    subgraph "Escalation Logic"
    E -- >24h --> N[Yellow Alert]
    N -- >48h --> O[Red Alert]
    O -- >72h --> P[Auto Escalated Status]
    end
```

---

## 📑 Database Schema (High-Level)

### **Student**
- `enrollmentNumber` (Unique ID)
- `name`, `hostel`, `roomNumber`, `phoneNumber`

### **User (Staff)**
- `name`, `email`, `role` (ADMIN, TECHNICIAN)
- `category_specialization` (ELECTRICITY, PLUMBING, GENERAL)

### **Complaint**
- `trackingId` (Public identifier)
- `status` (PENDING, IN_PROGRESS, RESOLVED, CONFIRMED, ESCALATED)
- `priorityScore` (Dynamic ranking)
- `assignedTechnicianId` (FK)

---

## ⏳ SLA & Escalation Logic

The system maintains a strict Service Level Agreement (SLA) to ensure timely resolution:

- 🟢 **Green (0-24h)**: Within standard response time.
- 🟡 **Yellow (24-48h)**: Approaching deadline.
- 🔴 **Red (48-72h)**: SLA Breach.
- 🚀 **ESCALATED (72h+)**: Automatically moved to "Escalated" status for immediate Admin intervention.

---

## 🎨 UI/UX Design Principles

- **Accessibility**: Simple, high-contrast interfaces for students.
- **Efficiency**: One-click status updates for technicians.
- **Insights**: Clean, data-rich dashboards for administrators using modern glassmorphism and Tailwind's latest design system.
