
const form = document.querySelector("form");
const msg = document.getElementById("error-message");

function clearMessage() {
    msg.textContent = "";
    msg.classList.remove("success", "error");
}

form.addEventListener("submit", async function(e) {
    e.preventDefault();

    const name = document.getElementById("username").value;
    const email = document.getElementById("email").value;
    const phone = document.getElementById("phone").value;
    const password = document.getElementById("password").value;

    clearMessage();

    if ([name, email, phone, password].some((value) => !value.trim())) {
        msg.textContent = "Please fill in all fields.";
        msg.classList.add("error");
        return;
    }

    try {
        const response = await fetch("/api/students", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({name, email, phone, password})
        });

        let data;
        try {
            data = await response.json();
        } catch {
            throw new Error("Unable to process the server response. Please try again.");
        }

        if (!response.ok) {
            throw new Error(data.message || "Login failed. Please try again.");
        }

        msg.textContent = data.message;
        msg.classList.add("success");
    } catch (error) {
        msg.textContent = error.message || "Unable to log in right now. Please try again.";
        msg.classList.add("error");
    }
});

form.addEventListener("reset", clearMessage);
