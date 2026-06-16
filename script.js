document.addEventListener('DOMContentLoaded', () => {
  /* =========================================
     1. Theme Toggle (Web Storage API)
     ========================================= */
  const themeToggleBtn = document.querySelector('.theme-toggle');
  const rootElement = document.documentElement;
  
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark') {
    rootElement.classList.add('dark-theme');
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      rootElement.classList.toggle('dark-theme');
      if (rootElement.classList.contains('dark-theme')) {
        localStorage.setItem('theme', 'dark');
      } else {
        localStorage.setItem('theme', 'light');
      }
    });
  }

  /* =========================================
     2. Mobile Menu Toggle
     ========================================= */
  const hamburgerBtn = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');

  if (hamburgerBtn && navLinks) {
    hamburgerBtn.addEventListener('click', () => {
      navLinks.classList.toggle('active');
    });
  }

  /* =========================================
     3. Intersection Observer (Scroll Animations)
     ========================================= */
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  const animateElements = document.querySelectorAll('.service-card, .about-img, .about-text');
  animateElements.forEach(el => {
    el.classList.add('fade-in');
    observer.observe(el);
  });

  /* =========================================
     4. Modal Logic (<dialog>)
     ========================================= */
  const modalTriggers = document.querySelectorAll('[data-modal-target]');
  const closeButtons = document.querySelectorAll('[data-modal-close]');

  modalTriggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const modalId = trigger.getAttribute('data-modal-target');
      const modal = document.getElementById(modalId);
      if (modal) modal.showModal();
    });
  });

  closeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('dialog');
      if (modal) modal.close();
    });
  });

  const dialogs = document.querySelectorAll('dialog');
  dialogs.forEach(dialog => {
    dialog.addEventListener('click', (e) => {
      const rect = dialog.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
        dialog.close();
      }
    });
  });

  /* =========================================
     5. Form Drafts (Web Storage API)
     ========================================= */
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    const inputs = contactForm.querySelectorAll('input, textarea');
    
    // Load drafts
    inputs.forEach(input => {
      if (input.id) {
        const draft = localStorage.getItem(`draft_${input.id}`);
        if (draft) input.value = draft;
      }
    });

    // Save drafts on input
    inputs.forEach(input => {
      input.addEventListener('input', () => {
        if (input.id) {
          localStorage.setItem(`draft_${input.id}`, input.value);
        }
      });
    });

    /* =========================================
       6. Drag and Drop API
       ========================================= */
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-upload');
    const dropZoneText = document.getElementById('drop-zone-text');

    if (dropZone && fileInput) {
      dropZone.addEventListener('click', () => fileInput.click());

      ['dragover', 'dragenter'].forEach(evt => {
        dropZone.addEventListener(evt, (e) => {
          e.preventDefault();
          dropZone.classList.add('active');
        });
      });

      ['dragleave', 'dragend', 'drop'].forEach(evt => {
        dropZone.addEventListener(evt, (e) => {
          e.preventDefault();
          dropZone.classList.remove('active');
        });
      });

      dropZone.addEventListener('drop', (e) => {
        if (e.dataTransfer.files.length) {
          fileInput.files = e.dataTransfer.files;
          dropZoneText.textContent = `Selected: ${fileInput.files[0].name}`;
        }
      });

      fileInput.addEventListener('change', () => {
        if (fileInput.files.length) {
          dropZoneText.textContent = `Selected: ${fileInput.files[0].name}`;
        }
      });
    }

    /* =========================================
       7. Notification API
       ========================================= */
    const submitBtn = document.getElementById('submit-contact');
    if (submitBtn) {
      submitBtn.addEventListener('click', () => {
        // Clear drafts
        inputs.forEach(input => {
          if (input.id) localStorage.removeItem(`draft_${input.id}`);
          input.value = '';
        });
        if (dropZoneText) dropZoneText.textContent = 'Drag & drop a file here or click to upload';

        // Show Modal
        const successModal = document.getElementById('contactModal');
        if (successModal) successModal.showModal();

        // Trigger Notification
        if ('Notification' in window) {
          if (Notification.permission === 'granted') {
            new Notification('Message Sent!', { body: 'We have received your message and will reply soon.' });
          } else if (Notification.permission !== 'denied') {
            Notification.requestPermission().then(permission => {
              if (permission === 'granted') {
                new Notification('Message Sent!', { body: 'We have received your message and will reply soon.' });
              }
            });
          }
        }
      });
    }
  }

  /* =========================================
     8. Geolocation API
     ========================================= */
  const locateBtn = document.getElementById('locate-btn');
  const locationBadge = document.getElementById('location-badge');

  if (locateBtn && locationBadge) {
    locateBtn.addEventListener('click', () => {
      locateBtn.textContent = 'Locating...';
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            locationBadge.textContent = `📍 ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
            locationBadge.style.display = 'inline-block';
            locateBtn.textContent = 'Locate Me';
          },
          (error) => {
            console.error('Geolocation error:', error);
            locationBadge.textContent = 'Location access denied/failed';
            locationBadge.style.display = 'inline-block';
            locateBtn.textContent = 'Locate Me';
          }
        );
      } else {
        locationBadge.textContent = 'Geolocation not supported';
        locationBadge.style.display = 'inline-block';
        locateBtn.textContent = 'Locate Me';
      }
    });
  }

  /* =========================================
     9. WebSocket API (Chatbot)
     ========================================= */
  const chatbotToggle = document.getElementById('chatbot-toggle');
  const chatbotContainer = document.getElementById('chatbot-container');
  const chatbotClose = document.getElementById('chatbot-close');
  const chatMessages = document.getElementById('chatbot-messages');
  const chatInput = document.getElementById('chatbot-input');
  const chatSend = document.getElementById('chatbot-send');

  if (chatbotToggle && chatbotContainer) {
    let ws = null;

    chatbotToggle.addEventListener('click', () => {
      chatbotContainer.classList.add('visible');
      chatbotToggle.style.display = 'none';

      // Initialize WebSocket connection if not already connected
      if (!ws || ws.readyState !== WebSocket.OPEN) {
        appendMessage('bot', 'Connecting to server...');
        ws = new WebSocket('wss://echo.websocket.org');
        
        ws.onopen = () => {
          appendMessage('bot', 'Connected! I am an echo bot. Say hi!');
        };
        
        ws.onmessage = (event) => {
          appendMessage('bot', event.data);
        };
        
        ws.onerror = () => {
          appendMessage('bot', 'Connection error.');
        };
        
        ws.onclose = () => {
          appendMessage('bot', 'Connection closed.');
        };
      }
    });

    chatbotClose.addEventListener('click', () => {
      chatbotContainer.classList.remove('visible');
      chatbotToggle.style.display = 'flex';
    });

    const sendMessage = () => {
      const text = chatInput.value.trim();
      if (text && ws && ws.readyState === WebSocket.OPEN) {
        appendMessage('user', text);
        ws.send(text);
        chatInput.value = '';
      }
    };

    chatSend.addEventListener('click', sendMessage);
    chatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') sendMessage();
    });

    function appendMessage(sender, text) {
      if (!chatMessages) return;
      const msgDiv = document.createElement('div');
      msgDiv.classList.add('chat-msg', sender);
      msgDiv.textContent = text;
      chatMessages.appendChild(msgDiv);
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }
  }
});
