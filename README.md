
# CareerTrack – Job Application Tracker

**A MERN Stack Application for Managing Job Applications and Interview Schedules**

CareerTrack is a full-stack web application designed to help job seekers organize their job applications, track recruitment progress, manage interview schedules, and receive automated in-app interview reminders.

**GitHub Repository:** https://github.com/hasithaallam/CareerTrack

---

## Features

### 1. User Authentication
- User registration and login
- JWT-based authentication
- Secure HTTP-only cookies
- Protected routes

### 2. Job Application Management
- Add new job applications
- View all saved applications
- Edit application details
- Delete applications
- Track application status
- Store company, role, location, and job type

### 3. Dashboard
- Total applications overview
- Application status statistics
- Success rate
- Monthly application statistics
- Recent applications

### 4. Interview Calendar
- Schedule interviews
- Day, Week, and Month calendar views
- Filter interviews by All, Online, and Offline
- Edit scheduled interviews
- Delete interviews

### 5. Notification and Reminder System
- Automatic 1-day interview reminders
- Automatic 1-hour interview reminders
- Test reminder functionality
- In-app notification bell
- Mark individual notifications as read
- Mark all notifications as read
- Delete notifications

### 6. Settings
- View profile information
- Edit profile interface
- Account management
- Logout functionality

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, HTTP-only Cookies |
| API Communication | Axios |
| Scheduling | Node-cron |
| Development Tools | VS Code, Git, GitHub, Code0 |

---

## Project Architecture

```text
CareerTrack/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── validators/
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
│
├── docs/
│   └── screenshots/
│
├── .gitignore
└── README.md
```

---

## Installation and Setup

### Prerequisites

Make sure the following tools are installed:

- Node.js
- npm
- MongoDB
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/hasithaallam/CareerTrack.git
cd CareerTrack
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory.

Configure the environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_secret
CLIENT_URL=http://localhost:5173
```

Start the backend server:

```bash
npm run dev
```

Expected backend address:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the application in your browser:

```text
http://localhost:5173
```

---

## Testing and Verification

The following workflows were manually tested during development.

| Test Scenario | Result |
|---|---|
| User registration and login | Passed |
| Invalid email validation | Passed |
| Incorrect password handling | Passed |
| Required-field validation | Passed |
| Add job application | Passed |
| Edit job application | Passed |
| Delete job application | Passed |
| Dashboard statistics | Passed |
| Recent applications display | Passed |
| Interview scheduling | Passed |
| Day / Week / Month calendar views | Passed |
| All / Online / Offline filters | Passed |
| Edit and delete interviews | Passed |
| 1-day reminder scheduling | Passed |
| 1-hour reminder scheduling | Passed |
| Test reminder notification | Passed |
| Mark notification as read | Passed |
| Mark all notifications as read | Passed |
| Delete notification | Passed |

---

## Screenshots

### 1. User Authentication

**Login Page**

![Login Page](docs/screenshots/Login.png)

**Registration Page**

![Registration Page](docs/screenshots/register.png)

### 2. Dashboard

**Dashboard Overview**

![Dashboard Overview](docs/screenshots/dashboard-overview.png)

**Dashboard Charts**

![Dashboard Charts](docs/screenshots/dashboard-charts.png)

**Application Pipeline**

![Dashboard Pipeline](docs/screenshots/dashboard-pipeline.png)

### 3. Job Application Management

**Applications List**

![Applications List](docs/screenshots/Applications%20List.png)

**Add Application**

![Add Application](docs/screenshots/Add-application-list.png)

**Edit Application**

![Edit Application](docs/screenshots/Edit-Application-List.png)

### 4. Interview Management

**Interview Calendar**

![Interview Calendar](docs/screenshots/Interview-Calendar.png)

**Interview Details**

![Interview Details](docs/screenshots/Interview-Details.png)

**Add Interview**

![Add Interview](docs/screenshots/Add-Details-Interview-.png)

**Edit Interview**

![Edit Interview](docs/screenshots/Edit-Interview-Details.png)

### 5. Notifications and Reminders

**Test Interview Reminder**

![Test Interview Reminder](docs/screenshots/notifications.png)

**Reminder Scheduling**

![Reminder Scheduling](docs/screenshots/set-Timer.png)

### 6. Account Settings

**Settings Page**

![Settings Page](docs/screenshots/Settings.png)

---

## AI Tools Experience

AI tools were used as development assistance during the project for:

- Understanding implementation approaches
- Debugging and resolving development issues
- Improving code organization
- Reviewing backend and frontend workflows
- Preparing project documentation

All suggested changes were reviewed and manually tested before being included in the project.

---

## Code0 Usage

The Code0 VS Code extension was used as a development assistance tool.

The following section documents actual Code0-assisted development activities.

For each activity, include:

- **Task:** What was requested from Code0.
- **Assistance:** How Code0 helped.
- **Verification:** How the implementation was independently checked.
- **Outcome:** The final result.

### Activity 1
Add the actual first Code0-assisted task and its outcome here.

### Activity 2
Add the actual second Code0-assisted task and its outcome here.

### Activity 3
Add the actual third Code0-assisted task and its outcome here.

Additional activities can be documented if genuinely performed, up to five activities.

---

## Known Limitations

- Notifications are delivered through the in-app notification system.
- Actual browser push notifications and email notifications are not implemented.
- The reminder scheduler checks for due notifications periodically.
- Profile update functionality is pending verification.
- The application requires a running backend and MongoDB connection.

---

## Future Enhancements

- Browser push notifications
- Email interview reminders
- Job application analytics improvements
- Additional dashboard visualizations
- Complete profile management functionality

---

## Author

**Allam Hasitha**

GitHub Profile: https://github.com/hasithaallam

Project Repository: https://github.com/hasithaallam/CareerTrack

---

**CareerTrack – Organize Applications. Track Progress. Prepare for Success.**