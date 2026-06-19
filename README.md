# 🎓 Student Result Management System

A web app to manage students, add subject marks, calculate grades and percentage — built with HTML, CSS, JavaScript and Python Flask.

---

## 📁 Project Structure

```
StudentResult/
├── Frontend/
│   ├── index.html      # Main UI (add students + view results)
│   ├── script.js       # All frontend logic
│   └── style.css       # Styling
├── Backend/
│   └── server.py       # Flask REST API
├── Database/
│   └── results.db      # SQLite database (auto-created)
└── README.md
```

---

## ⚙️ Tech Stack

| Layer    | Technology            |
|----------|-----------------------|
| Frontend | HTML, CSS, JavaScript |
| Backend  | Python, Flask         |
| Database | SQLite                |
| Icons    | Font Awesome          |

---

## 🚀 How to Run

### Step 1 — Install dependencies
```bash
pip install flask flask-cors
```

### Step 2 — Start the backend
```bash
cd rtp/StudentResult/Backend
python server.py
```
Server runs on: `http://127.0.0.1:5001`

### Step 3 — Open frontend
Right-click `Frontend/index.html` → **Open with Live Server**

---

## 📊 Features

- ✅ Add students (name, roll number, class)
- ✅ Search students by name or roll number
- ✅ Add subject marks per student
- ✅ Auto-calculate total marks and percentage
- ✅ Auto-assign grade (A+, A, B, C, D, F)
- ✅ Delete individual subject marks
- ✅ Delete students (removes all their marks too)
- ✅ Result panel with stats (total marks, percentage, subjects count)

---

## 🏆 Grading System

| Percentage | Grade |
|------------|-------|
| 90% and above | A+ |
| 80% – 89% | A |
| 70% – 79% | B |
| 60% – 69% | C |
| 50% – 59% | D |
| Below 50% | F |

---

## 🌐 API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/students` | List all students |
| POST | `/students` | Add a student |
| DELETE | `/students/<id>` | Delete student + their marks |
| GET | `/results/<student_id>` | Get results for a student |
| POST | `/results` | Add a subject mark |
| DELETE | `/results/<id>` | Delete a subject mark |

---

## 🗄️ Database Tables

### students
| Column | Type    | Description       |
|--------|---------|-------------------|
| id     | INTEGER | Primary key       |
| name   | TEXT    | Student full name |
| roll   | TEXT    | Unique roll number|
| class  | TEXT    | Class / grade     |

### results
| Column     | Type    | Description          |
|------------|---------|----------------------|
| id         | INTEGER | Primary key          |
| student_id | INTEGER | FK → students.id     |
| subject    | TEXT    | Subject name         |
| marks      | REAL    | Marks obtained       |
| total      | REAL    | Total marks (default 100) |

---

## ⚠️ Common Issues

| Problem | Solution |
|---------|----------|
| Cannot connect to server | Make sure `python server.py` is running on port 5001 |
| Roll number error | Roll numbers must be unique per student |
| Grade showing F | Check if marks entered are correct (marks cannot exceed total) |
