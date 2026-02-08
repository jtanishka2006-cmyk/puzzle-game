// Select form and input fields
const form = document.getElementById("contact-form");
const nameInput = document.getElementById("name-input");
const emailInput = document.getElementById("email-input");
const messageInput = document.getElementById("message-input");
const formMessage = document.getElementById("form-message");

// Event listener for form submit
form.addEventListener("submit", function(event) {
    event.preventDefault(); // Prevent page reload

    const userName = nameInput.value.trim();
    const userEmail = emailInput.value.trim();

    // Input validation
    if (userName === "") {
        alert("Please enter your name.");
        return;
    }

    if (userEmail === "") {
        alert("Please enter your email.");
        return;
    }

    // Show popup message
    alert(`Thank you, ${userName}! I'll get back to you soon.`);

    // Optional: Show message in the page
    formMessage.textContent = `Thank you, ${userName}! Your message has been sent.`;

    // Clear the form
    form.reset();
});
