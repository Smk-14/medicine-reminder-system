# Medicine and Healthcare Reminder System

A web-based Medicine and Healthcare Reminder System developed using Python and Flask. The application helps users manage their medicines, maintain dosage schedules, and keep track of their medicine records through a simple dashboard.

## Project Overview

Managing medicines and remembering dosage schedules can be challenging. This project aims to provide a simple platform where users can add medicine details, organize schedules, and monitor their medicine records.

## Features

- **Medicine Management:** Add, view, and delete medicine records.
- **Dosage Scheduling:** Manage medicine frequency, dates, and reminder times.
- **Dashboard:** View medicine information and summary details.
- **Medicine History:** Maintain records of medicine activities.
- **Database Management:** Store medicine information using SQLite.
- **User Interface:** Simple and user-friendly web interface.

## Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| Flask | Web application framework |
| SQLite | Database management |
| HTML | Page structure |
| CSS | Styling and layout |
| JavaScript | Frontend interactions |

## Project Structure

```text
medicine-reminder-system/
│
├── app.py
├── database.py
├── requirements.txt
├── README.md
│
├── templates/
│   ├── add_medicine.html
│   ├── base.html
│   ├── dashboard.html
│   ├── history.html
│   └── schedule.html
│
└── static/
    ├── css/
    │   └── style.css
    └── js/
        └── static.js
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Smk-14/medicine-reminder-system.git
```

### 2. Open the project folder

```bash
cd medicine-reminder-system
```

### 3. Create a virtual environment

```bash
python3 -m venv env
```

### 4. Activate the virtual environment

```bash
source env/bin/activate
```

### 5. Install dependencies

```bash
pip install -r requirements.txt
```

### 6. Run the application

```bash
python3 app.py
```

### 7. Open in your browser

```text
http://127.0.0.1:5000/
```

## Project Objective

The objective of this project is to develop a simple healthcare support application that helps users organize medicine information and dosage schedules while gaining practical experience in Python, Flask, database management, and web development.

## Future Enhancements

- Improve browser-based medicine notifications.
- Add user authentication and individual accounts.
- Improve medicine tracking and reporting.
- Enhance the dashboard and user experience.

## Application Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Add Medicine
![Add Medicine](screenshots/add_medicine.png)

### Medicine Schedule
![Medicine Schedule](screenshots/medicine_schedule.png)

### Notification
![Notification](screenshots/notifications.png)

### Medicine History
![Medicine History](screenshots/medicine_history.png)

## Developer

**Sakshi Mandar Kapre**

MCA Student | Python | SQL | Web Development

GitHub: [Smk-14](https://github.com/Smk-14)

---

**Developed as an academic project to apply practical programming and web development concepts.**
