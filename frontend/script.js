let messageCount = 0;

// Send message function
async function sendMessage() {
  const input = document.getElementById("userInput");
  const chatBody = document.getElementById("chatBody");
  const message = input.value.trim();

  if (!message) return;

  // Remove welcome message if it exists
  const welcomeMsg = document.querySelector(".welcome-message");
  if (welcomeMsg) {
    welcomeMsg.remove();
  }

  // Add user message with animation
  const userMsgDiv = document.createElement("div");
  userMsgDiv.className = "user-msg";
  userMsgDiv.textContent = message;
  chatBody.appendChild(userMsgDiv);

  input.value = "";
  chatBody.scrollTop = chatBody.scrollHeight;

  // Update message count
  messageCount++;
  updateMessageCount();

  // Show typing indicator
  const typingIndicator = document.getElementById("typingIndicator");
  typingIndicator.style.display = "flex";
  chatBody.scrollTop = chatBody.scrollHeight;

  try {
    // Make API call
    const response = await fetch("http://127.0.0.1:8000/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message })
    });

    const data = await response.json();

    // Hide typing indicator
    typingIndicator.style.display = "none";

    // Add bot message with animation
    const botMsgDiv = document.createElement("div");
    botMsgDiv.className = "bot-msg";
    botMsgDiv.textContent = data.reply;
    chatBody.appendChild(botMsgDiv);

    chatBody.scrollTop = chatBody.scrollHeight;

    // Update message count
    messageCount++;
    updateMessageCount();

  } catch (error) {
    // Hide typing indicator
    typingIndicator.style.display = "none";

    // Show error message
    const errorMsgDiv = document.createElement("div");
    errorMsgDiv.className = "bot-msg";
    errorMsgDiv.textContent = "Sorry, I'm having trouble connecting. Please make sure the server is running.";
    errorMsgDiv.style.background = "#fee";
    errorMsgDiv.style.color = "#c33";
    chatBody.appendChild(errorMsgDiv);

    chatBody.scrollTop = chatBody.scrollHeight;

    console.error("Error:", error);
  }
}

// Handle Enter key press
function handleKeyPress(event) {
  if (event.key === "Enter") {
    sendMessage();
  }
}

// Quick ask function for quick action buttons
function quickAsk(topic) {
  const input = document.getElementById("userInput");
  input.value = topic;
  sendMessage();
}

// Clear chat function
function clearChat() {
  const chatBody = document.getElementById("chatBody");
  
  // Confirmation
  if (messageCount > 0) {
    if (!confirm("Are you sure you want to clear the chat?")) {
      return;
    }
  }

  chatBody.innerHTML = `
    <div class="welcome-message">
      <div class="welcome-icon">👋</div>
      <h3>Welcome to College Help Desk!</h3>
      <p>I'm your AI-powered assistant ready to help you with:</p>
      <div class="feature-tags">
        <span class="tag">📚 Admissions</span>
        <span class="tag">🎯 Departments</span>
        <span class="tag">💼 Placements</span>
        <span class="tag">🏠 Hostels</span>
        <span class="tag">💰 Fees</span>
        <span class="tag">📖 Library</span>
        <span class="tag">🎉 Events</span>
      </div>
    </div>
  `;

  messageCount = 0;
  updateMessageCount();
}

// Toggle info panel
function toggleInfo() {
  const infoPanel = document.getElementById("infoPanel");
  if (infoPanel) {
    if (infoPanel.style.display === "none") {
      infoPanel.style.display = "block";
    } else {
      infoPanel.style.display = "none";
    }
  }
}

// Update message count in info panel
function updateMessageCount() {
  const msgCountElement = document.getElementById("msgCount");
  if (msgCountElement) {
    msgCountElement.textContent = messageCount;
  }
}

// Initialize
document.addEventListener("DOMContentLoaded", function() {
  // Focus on input
  const input = document.getElementById("userInput");
  input.focus();

  // Add smooth scroll behavior
  const chatBody = document.getElementById("chatBody");
  chatBody.style.scrollBehavior = "smooth";
});