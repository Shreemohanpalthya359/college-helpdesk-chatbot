// Landing page JavaScript
document.addEventListener('DOMContentLoaded', function() {
  initializeScrollAnimations();
  initializeSmoothScrolling();
  initializeMobileMenu();
  initializeScrollEffects();
});

// Smooth scrolling for navigation links
function initializeSmoothScrolling() {
  const navLinks = document.querySelectorAll('.nav-link[href^="#"]');

  navLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();

      const targetId = this.getAttribute('href');
      const targetSection = document.querySelector(targetId);

      if (targetSection) {
        const offsetTop = targetSection.offsetTop - 70; // Account for fixed navbar
        window.scrollTo({
          top: offsetTop,
          behavior: 'smooth'
        });
      }
    });
  });
}

// Mobile menu toggle
function initializeMobileMenu() {
  const mobileToggle = document.querySelector('.mobile-menu-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', function() {
      navLinks.classList.toggle('mobile-menu-open');
      this.innerHTML = navLinks.classList.contains('mobile-menu-open')
        ? '<i class="fas fa-times"></i>'
        : '<i class="fas fa-bars"></i>';
    });

    // Close mobile menu when clicking a link
    const links = navLinks.querySelectorAll('.nav-link');
    links.forEach(link => {
      link.addEventListener('click', function() {
        navLinks.classList.remove('mobile-menu-open');
        mobileToggle.innerHTML = '<i class="fas fa-bars"></i>';
      });
    });
  }
}

// Scroll animations
function initializeScrollAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate');
      }
    });
  }, observerOptions);

  // Add data-scroll attribute to elements that should animate
  const animateElements = document.querySelectorAll(`
    .feature-card,
    .department-card,
    .contact-card,
    .about-content,
    .about-image,
    .section-header
  `);

  animateElements.forEach(element => {
    element.setAttribute('data-scroll', '');
    observer.observe(element);
  });
}

// Navbar scroll effects
function initializeScrollEffects() {
  const navbar = document.querySelector('.navbar');
  let lastScrollTop = 0;

  window.addEventListener('scroll', function() {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

    // Add background blur on scroll
    if (scrollTop > 50) {
      navbar.style.background = 'rgba(255, 255, 255, 0.98)';
      navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
    } else {
      navbar.style.background = 'rgba(255, 255, 255, 0.95)';
      navbar.style.boxShadow = 'none';
    }

    // Hide/show navbar on scroll (optional)
    if (scrollTop > lastScrollTop && scrollTop > 200) {
      // Scrolling down
      navbar.style.transform = 'translateY(-100%)';
    } else {
      // Scrolling up
      navbar.style.transform = 'translateY(0)';
    }

    lastScrollTop = scrollTop;
  });
}

// Chat preview animation
function initializeChatPreview() {
  const chatMessages = document.querySelectorAll('.chat-messages .message');
  let messageIndex = 0;

  function showNextMessage() {
    if (messageIndex < chatMessages.length) {
      chatMessages[messageIndex].style.opacity = '1';
      chatMessages[messageIndex].style.transform = 'translateY(0)';
      messageIndex++;
      setTimeout(showNextMessage, 1000);
    }
  }

  // Initialize message styles
  chatMessages.forEach(message => {
    message.style.opacity = '0';
    message.style.transform = 'translateY(20px)';
    message.style.transition = 'all 0.5s ease';
  });

  // Start animation after page load
  setTimeout(showNextMessage, 2000);
}

// Typing effect for hero subtitle (optional)
function initializeTypingEffect() {
  const subtitle = document.querySelector('.hero-subtitle');
  if (!subtitle) return;

  const text = subtitle.textContent;
  subtitle.textContent = '';
  subtitle.style.borderRight = '2px solid var(--accent-color)';

  let i = 0;
  const timer = setInterval(() => {
    if (i < text.length) {
      subtitle.textContent += text.charAt(i);
      i++;
    } else {
      clearInterval(timer);
      subtitle.style.borderRight = 'none';
    }
  }, 50);
}

// Stats counter animation
function initializeStatsCounter() {
  const stats = document.querySelectorAll('.stat-number');

  stats.forEach(stat => {
    const target = parseInt(stat.textContent.replace(/[^\d]/g, ''));
    if (isNaN(target)) return;

    let current = 0;
    const increment = target / 50;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        stat.textContent = target.toLocaleString();
        clearInterval(timer);
      } else {
        stat.textContent = Math.floor(current).toLocaleString();
      }
    }, 30);
  });
}

// Initialize additional features when elements are in view
const featureObserver = new IntersectionObserver(function(entries) {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const element = entry.target;

      if (element.classList.contains('hero-stats')) {
        initializeStatsCounter();
      }

      featureObserver.unobserve(element);
    }
  });
}, { threshold: 0.5 });

// Observe hero stats for counter animation
const heroStats = document.querySelector('.hero-stats');
if (heroStats) {
  featureObserver.observe(heroStats);
}

// Parallax effect for floating shapes (optional)
function initializeParallax() {
  const shapes = document.querySelectorAll('.floating-shapes .shape');

  window.addEventListener('scroll', function() {
    const scrolled = window.pageYOffset;
    const rate = scrolled * -0.5;

    shapes.forEach((shape, index) => {
      const speed = (index + 1) * 0.1;
      shape.style.transform = `translateY(${rate * speed}px)`;
    });
  });
}

// Performance optimization
let scrollTimeout;
function debounceScroll() {
  clearTimeout(scrollTimeout);
  scrollTimeout = setTimeout(() => {
    // Handle scroll-based optimizations here
  }, 16); // ~60fps
}

// Initialize all features
function initializeAll() {
  initializeScrollAnimations();
  initializeSmoothScrolling();
  initializeMobileMenu();
  initializeScrollEffects();
  initializeChatPreview();
  initializeTypingEffect();
  initializeParallax();
}

// Re-initialize on window resize (for responsive adjustments)
let resizeTimeout;
window.addEventListener('resize', function() {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(() => {
    // Re-initialize responsive features if needed
  }, 250);
});

// Error handling
window.addEventListener('error', function(e) {
  console.error('Landing page error:', e.error);
});

// Service worker registration (for PWA capabilities)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // Register service worker for offline capabilities
    // navigator.serviceWorker.register('/sw.js');
  });
}

// Accessibility improvements
document.addEventListener('keydown', function(e) {
  // Skip to main content with Tab
  if (e.key === 'Tab') {
    const focusedElement = document.activeElement;
    if (focusedElement === document.body) {
      const firstLink = document.querySelector('.nav-link');
      if (firstLink) firstLink.focus();
    }
  }
});

// Add loading animation
window.addEventListener('load', function() {
  document.body.classList.add('loaded');
});

// CSS for loading state
const loadingStyle = document.createElement('style');
loadingStyle.textContent = `
  body {
    opacity: 0;
    transition: opacity 0.3s ease;
  }

  body.loaded {
    opacity: 1;
  }

  .mobile-menu-open {
    display: flex !important;
    position: absolute;
    top: 70px;
    left: 0;
    right: 0;
    background: white;
    flex-direction: column;
    padding: 20px;
    box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
    border-top: 1px solid var(--border-color);
  }

  .mobile-menu-open .nav-link {
    padding: 12px 0;
    border-bottom: 1px solid var(--border-color);
  }

  .mobile-menu-open .nav-link:last-child {
    border-bottom: none;
  }
`;
document.head.appendChild(loadingStyle);