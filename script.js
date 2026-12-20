const form = document.getElementById("student-form");
const message = document.getElementById("error-message");
const studentsGrid = document.getElementById("students-grid");
const listMessage = document.getElementById("list-message");

form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const name = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const password = document.getElementById("password").value;

    try {
        const response = await fetch("/api/students", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, phone, password })
        });
        const data = await response.json();
        message.textContent = data.message || "Something went wrong.";
        message.style.color = response.ok ? "green" : "red";

        if (response.ok) {
            form.reset();
            await loadStudents();
        }
    } catch (error) {
        message.textContent = "Unable to register student. Please try again.";
        message.style.color = "red";
    }
});

async function loadStudents() {
    listMessage.textContent = "Loading students...";
    studentsGrid.replaceChildren();

    try {
        const response = await fetch("/api/students");
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Could not load students.");

        if (data.length === 0) {
            listMessage.textContent = "No students registered yet.";
            return;
        }

        data.forEach((student, index) => {
            const row = document.createElement("tr");
            [index + 1, student.name, student.email, student.phone].forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value ?? "";
                row.appendChild(cell);
            });
            studentsGrid.appendChild(row);
        });
        listMessage.textContent = `Total students: ${data.length}`;
    } catch (error) {
        listMessage.textContent = error.message || "Unable to fetch students.";
    }
}

document.getElementById("load-students").addEventListener("click", loadStudents);
