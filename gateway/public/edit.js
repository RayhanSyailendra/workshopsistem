const token = localStorage.getItem("token");
const editId = localStorage.getItem("editId");

if (!token || !editId) {
  location.href = "/dashboard.html";
}

async function loadData() {
  const res = await fetch("/api/registrations", {
    headers: { Authorization: `Bearer ${token}` }
  });

  const data = await res.json();
  const item = data.find(r => r.id == editId);

  if (!item) {
    alert("Registration not found");
    goBack();
    return;
  }

  document.getElementById("workshop").value = item.workshop_name;
  document.getElementById("name").value = item.participant_name;
  document.getElementById("email").value = item.participant_email;
}

async function update() {
  await fetch(`/api/registrations/${editId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      workshop_name: document.getElementById("workshop").value,
      participant_name: document.getElementById("name").value,
      participant_email: document.getElementById("email").value
    })
  });

  localStorage.removeItem("editId");
  location.href = "/dashboard.html";
}

function goBack() {
  localStorage.removeItem("editId");
  location.href = "/dashboard.html";
}

function goDashboard() {
  location.href = "/dashboard.html";
}

function logout() {
  localStorage.clear();
  location.href = "/";
}

loadData();
