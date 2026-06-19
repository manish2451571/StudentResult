const API = 'http://localhost:5001';
let activeStudent = null;

function grade(pct) {
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B';
  if (pct >= 60) return 'C';
  if (pct >= 50) return 'D';
  return 'F';
}

// ── Students ──────────────────────────────────────────────────
async function loadStudents(q = '') {
  const res  = await fetch(`${API}/students?q=${q}`);
  const data = await res.json();
  const el   = document.getElementById('students-list');
  if (!data.length) { el.innerHTML = '<div class="empty">No students found.</div>'; return; }
  el.innerHTML = data.map(s => `
    <div class="student-item" onclick="openResult(${s.id})">
      <div class="s-avatar">${s.name[0].toUpperCase()}</div>
      <div>
        <div class="s-name">${s.name}</div>
        <div class="s-meta">${s.roll} · ${s.class}</div>
      </div>
      <button class="s-del" onclick="event.stopPropagation();deleteStudent(${s.id})">
        <i class="fas fa-trash"></i>
      </button>
    </div>
  `).join('');
}

document.getElementById('student-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = {
    name:  document.getElementById('s-name').value,
    roll:  document.getElementById('s-roll').value,
    class: document.getElementById('s-class').value
  };
  const res  = await fetch(`${API}/students`, {
    method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(body)
  });
  const data = await res.json();
  const alert = document.getElementById('s-alert');
  if (!res.ok) {
    alert.textContent = data.error; alert.className = 'alert error'; return;
  }
  alert.className = 'alert hidden';
  e.target.reset();
  loadStudents();
});

async function deleteStudent(id) {
  await fetch(`${API}/students/${id}`, { method: 'DELETE' });
  if (activeStudent === id) {
    document.getElementById('result-panel').classList.add('hidden');
    activeStudent = null;
  }
  loadStudents();
}

document.getElementById('search-s').addEventListener('input', (e) => loadStudents(e.target.value));

// ── Results ───────────────────────────────────────────────────
async function openResult(sid) {
  activeStudent = sid;
  const res  = await fetch(`${API}/results/${sid}`);
  const data = await res.json();
  const panel = document.getElementById('result-panel');
  panel.classList.remove('hidden');

  document.getElementById('r-student-name').textContent = data.student.name;
  document.getElementById('r-student-info').textContent = `${data.student.roll} · ${data.student.class}`;
  document.getElementById('r-grade').textContent  = data.grade;
  document.getElementById('r-total').textContent  = `${data.total_marks}/${data.total_max}`;
  document.getElementById('r-pct').textContent    = data.percentage + '%';
  document.getElementById('r-subjects').textContent = data.results.length;

  const tbody = document.getElementById('results-body');
  if (!data.results.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty">No marks added yet.</td></tr>';
    return;
  }
  tbody.innerHTML = data.results.map(r => {
    const pct = ((r.marks / r.total) * 100).toFixed(1);
    return `<tr>
      <td>${r.subject}</td>
      <td>${r.marks}</td>
      <td>${r.total}</td>
      <td>${pct}%</td>
      <td class="grade-cell">${grade(parseFloat(pct))}</td>
      <td><button class="del-btn" onclick="deleteResult(${r.id})"><i class="fas fa-trash"></i></button></td>
    </tr>`;
  }).join('');
}

async function addResult() {
  if (!activeStudent) return;
  const body = {
    student_id: activeStudent,
    subject:    document.getElementById('r-subject').value,
    marks:      parseFloat(document.getElementById('r-marks').value),
    total:      parseFloat(document.getElementById('r-total-marks').value) || 100
  };
  if (!body.subject || isNaN(body.marks)) return;
  await fetch(`${API}/results`, {
    method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(body)
  });
  document.getElementById('r-subject').value = '';
  document.getElementById('r-marks').value   = '';
  openResult(activeStudent);
}

async function deleteResult(rid) {
  await fetch(`${API}/results/${rid}`, { method: 'DELETE' });
  openResult(activeStudent);
}

loadStudents();
