const form = document.getElementById("registerForm");
const message = document.getElementById("message");

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {

        const response = await fetch("/api/register", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                name,
                email,
                password
            })

        });

        const data = await response.json();

        if (response.ok) {

            message.style.color = "green";
            message.innerHTML = data.message;

            form.reset();

        } else {

            message.style.color = "red";
            message.innerHTML = data.error;

        }

    } catch (err) {

        message.style.color = "red";
        message.innerHTML = "Something went wrong.";

    }

});