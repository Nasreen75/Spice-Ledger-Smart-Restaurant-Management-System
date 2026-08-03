async function login() {

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {

        const response = await fetch("/api/login", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email,
                password
            })

        });

        const data = await response.json();

       if (response.ok) {

    // Save login information
    localStorage.setItem("loggedIn", "true");
    localStorage.setItem("customerName", data.user.name);
    localStorage.setItem("customerEmail", data.user.email);
    localStorage.setItem("userRole", data.user.role);

    alert(data.message);

    if (data.user.role === "admin") {
        window.location.href = "admin.html";
    } else {
        window.location.href = "home.html";
    }

} else {

    alert(data.error);

}
    } catch (err) {

        alert("Server Error");

    } 

}
