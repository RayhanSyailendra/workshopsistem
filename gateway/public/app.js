let token = "";

async function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const res = await fetch("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();

  if (data.token) {
    token = data.token;
    alert("Login success");
  } else {
    alert("Login failed");
  }
}

async function loadRegistrations() {
  const res = await fetch("/registrations", {
    headers: {
      Authorization: "Bearer " + token
    }
  });

  const data = await res.json();
  const list = document.getElementById("list");
  list.innerHTML = "";

  data.forEach(r => {
    const li = document.createElement("li");
    li.innerText = `${r.workshop_name} - ${r.participant_name}`;
    list.appendChild(li);
  });
}
