# Medical Appointment Scheduler

A web-based Medical Appointment Scheduler that helps patients book doctor appointments and enables doctors to manage appointment requests. The system supports doctor availability, appointment scheduling, room allocation, and patient reviews.

The project is organized into three stages: **CE1 (original implementation), CE2 (enhanced implementation with backend integration), and FE (React frontend).**

## Live Demo

**Final Application (React Frontend):** [https://medical-appointment-react.onrender.com](https://medical-appointment-react.onrender.com)

## Project Structure

```text
Medical_appointment/
|
|-- CE1/
|   |-- html/
|   |-- css/
|   |-- js/
|
|-- CE2/
|   |-- frontend/
|   |   |-- html/
|   |   |-- css/
|   |   |-- js/
|   |
|   |-- express/
|       |-- config/
|       |-- controllers/
|       |-- middleware/
|       |-- models/
|       |-- routes/
|       |-- scripts/
|       |-- services/
|       |-- tests/
|       |-- package.json
|       |-- server.js
|
|-- FE/
|   |-- src/
|   |   |-- components/
|   |   |-- context/
|   |   |-- hooks/
|   |   |-- pages/
|   |   |-- services/
|   |   |-- styles/
|   |   |-- utils/
|   |-- index.html
|   |-- package.json
|   |-- vite.config.js
|
|-- README.md
|-- .gitignore
```

## Project Versions

### CE1 – Original Implementation
- HTML, CSS and JavaScript.
- LocalStorage-based data handling.
- Patient and doctor interfaces.
- Appointment scheduling and management.

### CE2 – Enhanced Implementation
- Enhanced HTML, CSS and JavaScript frontend.
- Node.js and Express.js backend.
- REST API integration.
- MongoDB database with Mongoose.
- Authentication and role-based authorization.
- Appointment scheduling and room allocation.
- Doctor availability and appointment conflict validation.
- Patient reviews and ratings.

### FE – React Frontend
- React-based user interface.
- Vite development and build tooling.
- Reusable components and page-based structure.
- Authentication context and protected routes.
- Appointment, doctor, patient and admin interfaces.
- Shared styling, animations and utility functions.

## Features

### Patient Features
- View available doctors and their specialties.
- Book appointments by selecting a doctor, date and time.
- View upcoming and previous appointments.
- Cancel or reschedule appointments.
- Track appointment status.
- Submit ratings and reviews after completed consultations.

### Doctor Features
- View appointment requests.
- Approve or reject appointments.
- Manage appointment status.
- View scheduled and completed consultations.

### Admin and Scheduling Features
- Manage doctors, rooms and appointment records.
- Check doctor availability and scheduling conflicts.
- Support consultation room allocation.
- Suggest available appointment slots.
- Validate appointment requests.

### Reviews
- View patient reviews and ratings.
- Filter reviews by doctor.
- Allow eligible patients to submit feedback after completed consultations.
- Prevent duplicate reviews for the same appointment.

## Technology Stack

**Frontend**
- HTML, CSS and JavaScript
- React
- Vite

**Backend**
- Node.js
- Express.js
- REST APIs

**Database**
- MongoDB
- Mongoose

**Other Tools and Libraries**
- JWT for authentication
- bcryptjs for password hashing
- dotenv for environment variables
- cookie-parser and CORS for request handling

## Prerequisites

Install the following before running the project:

- Node.js and npm
- MongoDB local installation or a MongoDB Atlas database
- Git (optional)

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Prabhleen006/Multi-Doctor-Appointment-Scheduler.git
cd Multi-Doctor-Appointment-Scheduler
```

### 2. Run CE1

Open the following file in a browser:

```text
CE1/html/index.html
```

CE1 is the original frontend implementation and uses browser LocalStorage.

### 3. Run CE2

Navigate to the backend folder:

```bash
cd CE2/express
npm install
```

Create a `.env` file inside `CE2/express/` using the following configuration:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/medical_scheduler
```

For MongoDB Atlas, replace the local MongoDB URI with your Atlas connection string. Keep credentials private and never commit your `.env` file.

Start the backend:

```bash
npm start
```

For development with automatic server restarts:

```bash
npm run dev
```

The backend provides the application and API endpoints.

- Website: http://localhost:5000
- API health check: http://localhost:5000/api/health
- Doctors API: http://localhost:5000/api/doctors

The database must be accessible before the backend can connect successfully.

### 4. Run the React Frontend (FE)

Open a separate terminal from the repository root:

```bash
cd FE
npm install
npm run dev
```

Vite will display the local development URL in the terminal.

For a production build:

```bash
npm run build
```

The production build is generated in the `FE/dist/` directory.

Configure the frontend API base URL according to the backend environment before deployment.

## Sample Data

The backend includes a seed script for creating sample rooms, users, doctors, appointments and reviews.

Run it from `CE2/express/`:

```bash
npm run seed
```

**Warning:** The seed script clears existing records in several database collections before inserting sample data. Use it only with a disposable development database or after backing up important data.

## Testing

Run the automated backend tests from `CE2/express/`:

```bash
npm test
```

## API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check backend status |
| GET | `/api/doctors` | Retrieve available doctors |
| GET | `/api/doctors/:id` | Retrieve a doctor by ID |
| GET | `/api/doctors/:id/availability` | Check doctor availability |
| GET | `/api/doctors/:id/next-available` | Find a suggested available slot |
| GET | `/api/reviews` | Retrieve patient reviews |
| POST | `/api/reviews` | Submit a patient review |

Appointment and authentication endpoints are also available through their respective route files. Protected endpoints require the appropriate authentication and authorization.

## How It Works

1. The patient opens the application and selects a doctor.
2. The patient chooses a suitable appointment date and time.
3. The backend validates the request and checks scheduling constraints.
4. Valid appointment details are saved in MongoDB.
5. The patient can track appointment status through the dashboard.
6. The doctor can review and update appointment requests.
7. Eligible patients can submit a review after their consultation is completed.

## Future Enhancements

- Email and SMS appointment reminders.
- Online payment integration.
- Real-time notifications.
- Improved reporting and analytics.
- Additional accessibility and user-experience improvements.

## Contributors

Developed as a collaborative academic project.

## License

This project is intended for educational and demonstration purposes.
