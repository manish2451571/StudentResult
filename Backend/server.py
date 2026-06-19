from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3, os

app = Flask(__name__)
CORS(app)

DB_PATH = os.path.join(os.path.dirname(__file__), '..', 'Database', 'results.db')

def get_db():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with get_db() as conn:
        conn.executescript('''
            CREATE TABLE IF NOT EXISTS students (
                id      INTEGER PRIMARY KEY AUTOINCREMENT,
                name    TEXT NOT NULL,
                roll    TEXT UNIQUE NOT NULL,
                class   TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS results (
                id         INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id INTEGER REFERENCES students(id),
                subject    TEXT NOT NULL,
                marks      REAL NOT NULL,
                total      REAL NOT NULL DEFAULT 100
            );
        ''')

def grade(pct):
    if pct >= 90: return 'A+'
    if pct >= 80: return 'A'
    if pct >= 70: return 'B'
    if pct >= 60: return 'C'
    if pct >= 50: return 'D'
    return 'F'

@app.route('/students', methods=['GET'])
def get_students():
    q = request.args.get('q','')
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM students WHERE name LIKE ? OR roll LIKE ? ORDER BY name",
            (f'%{q}%', f'%{q}%')
        ).fetchall()
    return jsonify([dict(r) for r in rows])

@app.route('/students', methods=['POST'])
def add_student():
    d = request.get_json()
    try:
        with get_db() as conn:
            conn.execute('INSERT INTO students (name,roll,class) VALUES (?,?,?)',
                         (d['name'], d['roll'], d['class']))
        return jsonify({'message': 'Student added'})
    except sqlite3.IntegrityError:
        return jsonify({'error': 'Roll number already exists'}), 400

@app.route('/students/<int:sid>', methods=['DELETE'])
def delete_student(sid):
    with get_db() as conn:
        conn.execute('DELETE FROM results WHERE student_id=?', (sid,))
        conn.execute('DELETE FROM students WHERE id=?', (sid,))
    return jsonify({'message': 'Deleted'})

@app.route('/results/<int:sid>', methods=['GET'])
def get_results(sid):
    with get_db() as conn:
        student = conn.execute('SELECT * FROM students WHERE id=?', (sid,)).fetchone()
        results = conn.execute('SELECT * FROM results WHERE student_id=?', (sid,)).fetchall()
    if not student:
        return jsonify({'error': 'Not found'}), 404
    data = [dict(r) for r in results]
    total_marks = sum(r['marks'] for r in data)
    total_max   = sum(r['total'] for r in data)
    pct = (total_marks / total_max * 100) if total_max else 0
    return jsonify({
        'student': dict(student),
        'results': data,
        'total_marks': total_marks,
        'total_max':   total_max,
        'percentage':  round(pct, 2),
        'grade':       grade(pct)
    })

@app.route('/results', methods=['POST'])
def add_result():
    d = request.get_json()
    with get_db() as conn:
        conn.execute(
            'INSERT INTO results (student_id,subject,marks,total) VALUES (?,?,?,?)',
            (d['student_id'], d['subject'], d['marks'], d.get('total', 100))
        )
    return jsonify({'message': 'Result added'})

@app.route('/results/<int:rid>', methods=['DELETE'])
def delete_result(rid):
    with get_db() as conn:
        conn.execute('DELETE FROM results WHERE id=?', (rid,))
    return jsonify({'message': 'Deleted'})

if __name__ == '__main__':
    init_db()
    app.run(debug=True, port=5001)
