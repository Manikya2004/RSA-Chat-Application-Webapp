// Function to navigate to the login page from the welcome page
function goToLogin() {
    document.getElementById("welcomePage").style.display = "none";
    document.getElementById("loginPage").style.display = "block";
}

// Function to handle login
function login() {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    if (username.trim() === "" || password.trim() === "") {
        alert("Please enter both username and password.");
        return;
    }

    // Simulate login success
    document.getElementById("loginPage").style.display = "none";
    document.getElementById("chatPage").style.display = "block";

    // Add the username to the user list
    const userList = document.querySelector(".sidebar ul");
    const newUser = document.createElement("li");
    newUser.textContent = username;
    userList.appendChild(newUser);

    alert(`Welcome, ${username}!`);
}

// Function to handle logout
function logout() {
    if (confirm("Are you sure you want to logout?")) {
        document.getElementById("chatPage").style.display = "none";
        document.getElementById("welcomePage").style.display = "block";
        resetApp();
    }
}

// Function to reset the app to its initial state
function resetApp() {
    document.getElementById("username").value = "";
    document.getElementById("password").value = "";
    document.getElementById("message").value = "";

    const userList = document.querySelector(".sidebar ul");
    while (userList.children.length > 2) {
        userList.removeChild(userList.lastChild);
    }
}

// Function to send a message
function sendMessage() {
    const messageBox = document.getElementById("messageBox");
    const messageInput = document.getElementById("message");
    const message = messageInput.value.trim();

    if (message === "") {
        alert("Message cannot be empty.");
        return;
    }

    // Create a new message element
    const newMessage = document.createElement("div");
    newMessage.textContent = message;
    newMessage.className = "message";
    messageBox.appendChild(newMessage);

    // Clear the message input
    messageInput.value = "";

    // Auto-scroll to the latest message
    messageBox.scrollTop = messageBox.scrollHeight;
}

// SOS feature - Start SOS
function startSOS() {
    const sosButton = document.getElementById("sos-button");
    const sosNotification = document.getElementById("sos-notification");
    const sosTimer = document.getElementById("sos-timer");

    sosNotification.style.display = "block";
    sosButton.disabled = true;

    let timer = 30; // SOS timer in seconds
    const interval = setInterval(() => {
        if (timer > 0) {
            timer--;
            sosTimer.textContent = timer;
        } else {
            clearInterval(interval);
            alert("Emergency SOS sent!");
            stopSOS();
        }
    }, 1000);

    // Save interval ID to clear later
    sosNotification.dataset.interval = interval;
}

// SOS feature - Stop SOS
function stopSOS() {
    const sosNotification = document.getElementById("sos-notification");
    const sosButton = document.getElementById("sos-button");
    const interval = sosNotification.dataset.interval;

    if (interval) {
        clearInterval(interval);
    }

    sosNotification.style.display = "none";
    sosButton.disabled = false;
    document.getElementById("sos-timer").textContent = "30";
}
