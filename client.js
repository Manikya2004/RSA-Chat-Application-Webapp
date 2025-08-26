// client.js
const socket = io(); // Connect to the Socket.IO server
const chat = document.getElementById('chat');
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const userId = '<%= user.username %>'; // Get user ID from the server-side rendering
let selectedUser  = null; // Store the selected user to chat with

function selectUser (id) {
    selectedUser  = id;
    chat.innerHTML = ''; // Clear the chat area when a new user is selected
    console.log(`Connected with user: ${selectedUser }`); // Log the connection to the console
}

// Function to send a message
sendButton.addEventListener('click', () => {
    const messageText = messageInput.value.trim();
    if (messageText && selectedUser ) {
        const message = {
            senderId: userId,
            receiverId: selectedUser ,
            message: messageText
        };
        socket.emit('send message', message);
        appendMessage('sent', messageText);
        messageInput.value = ''; // Clear the input after sending
    }
});

// Listen for incoming messages
socket.on('receive message', (data) => {
    if (data.receiverId === userId || data.senderId === userId) {
        appendMessage('received', data.message);
    }
});

function appendMessage(type, message) {
    const messageElement = document.createElement('div');
    messageElement.classList.add('message', type);
    messageElement.textContent = message;
    chat.appendChild(messageElement);
    chat.scrollTop = chat.scrollHeight; // Scroll to the bottom
}
