const form = document.getElementById("createForm");

form.addEventListener("submit", async (e) => {
  e.preventDefault(); // 🔥 THIS PREVENTS PAGE RELOAD

  const workshop_name = document.getElementById("workshopName").value;
  const participant_name = document.getElementById("participantName").value;
  const participant_email = document.getElementById("participantEmail").value;

  const token = localStorage.getItem("token");
  if (!token) {
    alert("Not authenticated");
    return;
  }

  try {
    const res = await fetch("api/registrations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        workshop_name,
        participant_name,
        participant_email
      })
    });

    if (!res.ok) {
      const err = await res.json();
      alert(err.message || "Failed to create");
      return;
    }

    // ONLY redirect after success
    window.location.href = "dashboard.html";

  } catch (err) {
    console.error(err);
    alert("Workshop service error");
  }
});

/* helpers */
function goDashboard() {
  window.location.href = "dashboard.html";
}

function logout() {
  localStorage.removeItem("token");
  window.location.href = "index.html";
}
