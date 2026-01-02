const token = localStorage.getItem("token");
if (!token) location.href = "/";

const payload = JSON.parse(atob(token.split(".")[1]));
const role = payload.role;

const table = document.getElementById("data");
const createBtn = document.getElementById("createBtn");
const roleTitle = document.getElementById("roleTitle");

// UI by role
if (role === "admin") {
  createBtn.classList.remove("hidden");
  roleTitle.textContent = "Admin Dashboard";
} else {
  roleTitle.textContent = "User Dashboard";
}

async function loadData() {
  const res = await fetch("/api/registrations", {
    headers: { Authorization: `Bearer ${token}` }
  });

  const data = await res.json();
  table.innerHTML = "";

  data.forEach(r => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${r.id}</td>
      <td>${r.workshop_name}</td>
      <td>${r.participant_name}</td>
      <td>${r.participant_email}</td>
      <td>
        <button onclick="editRegistration(${r.id})">Edit</button>
        ${role === "admin" ? `<button onclick="deleteRegistration(${r.id})">Delete</button>` : ""}
      </td>
    `;

    table.appendChild(tr);
  });
}

function editRegistration(id) {
  localStorage.setItem("editId", id);
  location.href = "/edit.html";
}

async function deleteRegistration(id) {
  if (!confirm("Delete this registration?")) return;

  await fetch(`/api/registrations/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` }
  });

  loadData();
}

function goCreate() {
  location.href = "/create.html";
}

function goDashboard() {
  location.href = "/dashboard.html";
}

function logout() {
  localStorage.clear();
  location.href = "/";
}

loadData();
