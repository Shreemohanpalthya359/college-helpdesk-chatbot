// Global variables
let messageCount = 0;
let isRecording = false;
let recognition = null;
let isDarkTheme = false;

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
  initializeTheme();
  initializeVoiceRecognition();
  updateMessageCount();
});

// Theme management
function initializeTheme() {
  const savedTheme = localStorage.getItem('chatbot-theme');
  if (savedTheme === 'dark') {
    toggleTheme();
  }
}

function toggleTheme() {
  isDarkTheme = !isDarkTheme;
  document.documentElement.setAttribute('data-theme', isDarkTheme ? 'dark' : 'light');
  document.body.classList.toggle('dark-theme', isDarkTheme);
  localStorage.setItem('chatbot-theme', isDarkTheme ? 'dark' : 'light');

  // Update theme toggle button
  const themeBtn = document.querySelector('.icon-btn[onclick="toggleTheme()"] i');
  if (themeBtn) {
    themeBtn.className = isDarkTheme ? 'fas fa-sun' : 'fas fa-moon';
  }
}

// Time formatting
function getTime() {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Message creation and management
function createMessageElement(content, type, timestamp = null) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${type}`;

  const messageContent = document.createElement('div');
  messageContent.className = 'message-content';
  
  // Parse markdown for bot messages
  if (type === 'bot') {
    messageContent.innerHTML = marked.parse(content);
  } else {
    messageContent.innerHTML = content;
  }

  // Add message actions for bot messages
  if (type === 'bot') {
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'message-actions';

    const copyBtn = document.createElement('button');
    copyBtn.className = 'message-action-btn';
    copyBtn.title = 'Copy message';
    copyBtn.innerHTML = '<i class="fas fa-copy"></i>';
    copyBtn.onclick = () => copyMessage(content);

    actionsDiv.appendChild(copyBtn);
    messageDiv.appendChild(actionsDiv);
  }

  const timeSpan = document.createElement('span');
  timeSpan.className = 'msg-time';
  timeSpan.textContent = timestamp || getTime();

  messageContent.appendChild(timeSpan);
  messageDiv.appendChild(messageContent);

  return messageDiv;
}

function copyMessage(content) {
  // Remove HTML tags and time from content
  const textContent = content.replace(/<span class="msg-time">.*<\/span>/, '').replace(/<[^>]*>/g, '');
  navigator.clipboard.writeText(textContent).then(() => {
    showToast('Message copied to clipboard!');
  }).catch(() => {
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = textContent;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    showToast('Message copied to clipboard!');
  });
}

function showToast(message) {
  // Create toast notification
  const toast = document.createElement('div');
  toast.className = 'toast-notification';
  toast.innerHTML = `
    <i class="fas fa-check-circle"></i>
    <span>${message}</span>
  `;

  // Add toast styles
  toast.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: var(--success-color);
    color: white;
    padding: 12px 16px;
    border-radius: 8px;
    box-shadow: var(--shadow-lg);
    z-index: 1000;
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    animation: slideInRight 0.3s ease;
  `;

  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'slideOutRight 0.3s ease';
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  }, 3000);
}

// Voice recognition
function initializeVoiceRecognition() {
  if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      isRecording = true;
      updateVoiceButton();
    };

    recognition.onend = () => {
      isRecording = false;
      updateVoiceButton();
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      document.getElementById('userInput').value = transcript;
      sendMessage();
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      showToast('Voice recognition failed. Please try again.');
    };
  }
}

function toggleVoice() {
  if (!recognition) {
    showToast('Voice recognition not supported in this browser.');
    return;
  }

  if (isRecording) {
    recognition.stop();
  } else {
    recognition.start();
  }
}

function updateVoiceButton() {
  const voiceBtn = document.querySelector('.voice-btn');
  if (voiceBtn) {
    voiceBtn.classList.toggle('recording', isRecording);
    voiceBtn.innerHTML = `<i class="fas fa-${isRecording ? 'stop' : 'microphone'}"></i>`;
  }
}

// Message sending
async function sendMessage() {
  const input = document.getElementById('userInput');
  const chatBody = document.getElementById('chatBody');
  const typingIndicator = document.getElementById('typingIndicator');
  const sendBtn = document.getElementById('sendBtn');

  const message = input.value.trim();
  if (!message) return;

  // Remove welcome message
  document.querySelector('.welcome-message')?.remove();

  // Create and add user message
  const userMessage = createMessageElement(message, 'user');
  chatBody.appendChild(userMessage);

  input.value = '';
  messageCount++;
  updateMessageCount();
  updateSendButton();

  // Show typing indicator
  typingIndicator.style.display = 'flex';
  sendBtn.disabled = true;

  try {
    const response = await fetch('http://127.0.0.1:8001/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });

    const data = await response.json();

    // Hide typing indicator
    typingIndicator.style.display = 'none';

    // Create and add bot message
    const botMessage = createMessageElement(
      getCollegeGreeting(message) + data.reply,
      'bot'
    );
    chatBody.appendChild(botMessage);
    messageCount++;
    updateMessageCount();

  } catch (error) {
    typingIndicator.style.display = 'none';

    const errorMessage = createMessageElement(
      '<i class="fas fa-exclamation-triangle"></i> College Help Desk is temporarily unavailable. Please try again later.',
      'bot'
    );
    chatBody.appendChild(errorMessage);
  }

  sendBtn.disabled = false;
  chatBody.scrollTop = chatBody.scrollHeight;
}

function getCollegeGreeting(message) {
  return `<div style="font-weight: 600; margin-bottom: 8px; color: var(--primary-color);">
    <i class="fas fa-graduation-cap"></i> College Help Desk Assistant
  </div>
  <div style="font-size: 13px; opacity: 0.8; margin-bottom: 12px;">
    You asked: "${message}"
  </div>`;
}

// Quick actions
function quickAsk(type) {
  const questions = {
    admissions: 'What is the admission process?',
    placements: 'What are the placement statistics?',
    hostel: 'Tell me about hostel facilities.',
    fees: 'What is the fee structure?',
    departments: 'What departments are available?',
    facilities: 'What facilities does the college offer?'
  };

  document.getElementById('userInput').value = questions[type] || '';
  sendMessage();
}

// UI controls
function clearChat() {
  if (messageCount && !confirm('Clear all messages? This action cannot be undone.')) return;

  const chatBody = document.getElementById('chatBody');
  const welcomeMessage = document.createElement('div');
  welcomeMessage.className = 'welcome-message';
  welcomeMessage.innerHTML = `
    <div class="welcome-icon">
      <i class="fas fa-robot"></i>
    </div>
    <h3>Welcome to College Help Desk</h3>
    <p>I'm here to help you with all your college-related questions. Choose a quick question below or ask me anything!</p>
    <div class="feature-highlights">
      <div class="highlight-item">
        <i class="fas fa-clock"></i>
        <span>24/7 Available</span>
      </div>
      <div class="highlight-item">
        <i class="fas fa-shield-alt"></i>
        <span>Official Info</span>
      </div>
      <div class="highlight-item">
        <i class="fas fa-bolt"></i>
        <span>Instant Answers</span>
      </div>
    </div>
  `;

  chatBody.innerHTML = '';
  chatBody.appendChild(welcomeMessage);
  messageCount = 0;
  updateMessageCount();
}

function toggleInfo() {
  const panel = document.getElementById('infoPanel');
  const isVisible = panel.style.display !== 'none';
  panel.style.display = isVisible ? 'none' : 'block';

  // Animate panel
  if (!isVisible) {
    panel.style.animation = 'slideInRight 0.3s ease';
  }
}

function updateMessageCount() {
  const counter = document.getElementById('msgCount');
  if (counter) {
    counter.textContent = messageCount;
  }
}

function updateSendButton() {
  const input = document.getElementById('userInput');
  const sendBtn = document.getElementById('sendBtn');
  if (sendBtn) {
    sendBtn.disabled = !input.value.trim();
  }
}

// Input handling
function handleKeyPress(event) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
}

// Input validation and updates
document.addEventListener('input', function(e) {
  if (e.target.id === 'userInput') {
    updateSendButton();
  }
});

// Add CSS animations for toast
const style = document.createElement('style');
style.textContent = `
  @keyframes slideInRight {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }

  @keyframes slideOutRight {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(100%); opacity: 0; }
  }

  .toast-notification {
    backdrop-filter: blur(10px);
  }
`;
document.head.appendChild(style);

// Error handling
window.addEventListener('unhandledrejection', function(event) {
  console.error('Unhandled promise rejection:', event.reason);
  showToast('An unexpected error occurred. Please try again.');
});

window.addEventListener('error', function(event) {
  console.error('JavaScript error:', event.error);
  showToast('An unexpected error occurred. Please refresh the page.');
});

// Performance optimization
let scrollTimeout;
function debounceScroll() {
  clearTimeout(scrollTimeout);
  scrollTimeout = setTimeout(() => {
    // Lazy load visible messages if needed
  }, 100);
}

document.getElementById('chatBody').addEventListener('scroll', debounceScroll);

// Accessibility improvements
document.addEventListener('keydown', function(e) {
  // Close info panel with Escape
  if (e.key === 'Escape') {
    const panel = document.getElementById('infoPanel');
    if (panel.style.display !== 'none') {
      toggleInfo();
    }
  }
});

// Service worker registration (for PWA capabilities)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // Register service worker for offline capabilities
    // navigator.serviceWorker.register('/sw.js');
  });
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("userInput").focus();
});
