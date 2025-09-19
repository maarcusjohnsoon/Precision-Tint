/*
 * Precision Tint - JavaScript Functionality
 * Handles mobile navigation, scroll animations, form submissions, and smooth scrolling
 * Features: responsive menu, scroll reveal, form validation, accessibility support
 */

(function() {
  'use strict';

  // Feature detection and reduced motion preference
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  
  // DOM Elements
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const body = document.body;
  
  // Initialize all features when DOM is loaded
  document.addEventListener('DOMContentLoaded', function() {
    initMobileNavigation();
    initSmoothScrolling();
    initScrollReveal();
    initFormHandlers();
    initAccessibilityFeatures();
  });

  /**
   * Mobile Navigation Toggle
   * Handles hamburger menu functionality with ARIA support
   */
  function initMobileNavigation() {
    if (!navToggle || !navMenu) return;

    navToggle.addEventListener('click', function() {
      const isActive = navToggle.classList.contains('active');
      
      // Toggle menu state
      navToggle.classList.toggle('active');
      navMenu.classList.toggle('active');
      
      // Update ARIA attributes
      navToggle.setAttribute('aria-expanded', !isActive);
      navToggle.setAttribute('aria-label', isActive ? 'Open navigation' : 'Close navigation');
      
      // Prevent body scroll when menu is open
      if (!isActive) {
        body.style.overflow = 'hidden';
      } else {
        body.style.overflow = '';
      }
    });

    // Close mobile menu when clicking on menu links
    const navLinks = navMenu.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.addEventListener('click', function() {
        closeMobileMenu();
      });
    });

    // Close mobile menu when clicking outside
    document.addEventListener('click', function(event) {
      if (!navToggle.contains(event.target) && !navMenu.contains(event.target)) {
        closeMobileMenu();
      }
    });

    // Close mobile menu on escape key
    document.addEventListener('keydown', function(event) {
      if (event.key === 'Escape') {
        closeMobileMenu();
      }
    });

    // Handle window resize
    window.addEventListener('resize', function() {
      if (window.innerWidth >= 768) {
        closeMobileMenu();
      }
    });
  }

  /**
   * Close mobile menu helper function
   */
  function closeMobileMenu() {
    if (!navToggle || !navMenu) return;
    
    navToggle.classList.remove('active');
    navMenu.classList.remove('active');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open navigation');
    body.style.overflow = '';
  }

  /**
   * Smooth Scrolling
   * Handles smooth scrolling for anchor links
   */
  function initSmoothScrolling() {
    // Skip if user prefers reduced motion
    if (prefersReducedMotion) return;

    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
      link.addEventListener('click', function(e) {
        const targetId = this.getAttribute('href').slice(1);
        
        // Skip empty href
        if (!targetId) return;
        
        const targetElement = document.getElementById(targetId);
        
        if (targetElement) {
          e.preventDefault();
          
          // Calculate offset for fixed navigation
          const navHeight = document.querySelector('.nav-main').offsetHeight;
          const targetPosition = targetElement.offsetTop - navHeight - 20;
          
          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });
          
          // Update URL without jumping
          history.pushState(null, null, `#${targetId}`);
          
          // Close mobile menu if open
          closeMobileMenu();
        }
      });
    });
  }

  /**
   * Scroll Reveal Animation
   * Reveals elements as they enter the viewport
   */
  function initScrollReveal() {
    // Skip if user prefers reduced motion
    if (prefersReducedMotion) {
      // Make all elements visible immediately
      const revealElements = document.querySelectorAll('.reveal');
      revealElements.forEach(element => {
        element.classList.add('revealed');
      });
      return;
    }

    const revealElements = document.querySelectorAll('.reveal');
    
    // Create intersection observer
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    // Observe all reveal elements
    revealElements.forEach(element => {
      observer.observe(element);
    });
  }

  /**
   * Form Handlers
   * Handles form submissions and validation
   */
  function initFormHandlers() {
    // Fleet form handler
    const fleetForm = document.getElementById('fleetForm');
    if (fleetForm) {
      fleetForm.addEventListener('submit', handleFleetForm);
    }

    // Appointment form handler
    const appointmentForm = document.getElementById('appointmentForm');
    if (appointmentForm) {
      appointmentForm.addEventListener('submit', handleAppointmentForm);
    }
  }

  /**
   * Handle fleet form submission
   */
  function handleFleetForm(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const formStatus = document.getElementById('formStatus');
    
    // Validate required fields
    const requiredFields = ['clientName', 'email', 'company', 'fleetSize'];
    let isValid = true;
    
    requiredFields.forEach(field => {
      const input = form.querySelector(`[name="${field}"]`);
      if (!input.value.trim()) {
        showFormError(`${field} is required`);
        isValid = false;
      }
    });
    
    // Validate email
    const email = formData.get('email');
    if (email && !isValidEmail(email)) {
      showFormError('Please enter a valid email address');
      isValid = false;
    }

    if (!isValid) return;

    // Get selected services
    const services = Array.from(form.querySelectorAll('input[name="services"]:checked'))
      .map(checkbox => checkbox.value)
      .join(', ');
    
    // Build email content
    const emailSubject = 'Fleet Quote Request — Precision Tint';
    const emailBody = `
Fleet Quote Request Details:

Contact Name: ${formData.get('clientName')}
Email: ${formData.get('email')}
Company: ${formData.get('company')}
Fleet Size: ${formData.get('fleetSize')}
Vehicle Types: ${formData.get('vehicleTypes') || 'Not specified'}
Services Needed: ${services || 'Not specified'}

Additional Details:
${formData.get('message') || 'None provided'}

---
This email was generated from the Precision Tint website fleet form.
    `.trim();
    
    // Create mailto link
    const mailtoLink = `mailto:hello@precisiontint.com?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
    
    // Open email client
    window.location.href = mailtoLink;
    
    // Show success message
    showFormSuccess('Email client opened with your request. Please send the email to complete your submission.');
    
    // Reset form
    form.reset();
  }

  /**
   * Handle appointment form submission
   */
  function handleAppointmentForm(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const formStatus = document.getElementById('bookingStatus');
    
    // Validate required fields
    const requiredFields = ['bookingName', 'bookingEmail', 'vehicleType', 'preferredDate', 'preferredTime'];
    let isValid = true;
    
    requiredFields.forEach(field => {
      const input = form.querySelector(`[name="${field}"]`);
      if (!input.value.trim()) {
        showBookingError(`${getFieldLabel(field)} is required`);
        isValid = false;
      }
    });
    
    // Check if at least one service is selected
    const services = form.querySelectorAll('input[name="serviceType"]:checked');
    if (services.length === 0) {
      showBookingError('Please select at least one service');
      isValid = false;
    }
    
    // Validate email
    const email = formData.get('bookingEmail');
    if (email && !isValidEmail(email)) {
      showBookingError('Please enter a valid email address');
      isValid = false;
    }
    
    // Validate date (not in the past)
    const selectedDate = new Date(formData.get('preferredDate'));
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
      showBookingError('Please select a future date');
      isValid = false;
    }

    if (!isValid) return;

    // Get selected services
    const selectedServices = Array.from(services)
      .map(checkbox => checkbox.value)
      .join(', ');
    
    // Format date
    const formattedDate = new Date(formData.get('preferredDate')).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    // Build email content
    const emailSubject = 'Appointment Request — Precision Tint';
    const emailBody = `
Appointment Request Details:

Contact Information:
Name: ${formData.get('bookingName')}
Email: ${formData.get('bookingEmail')}
Phone: ${formData.get('phone') || 'Not provided'}

Vehicle Information:
Make/Model: ${formData.get('vehicleType')}

Preferred Appointment:
Date: ${formattedDate}
Time: ${formData.get('preferredTime')}

Services Requested:
${selectedServices}

Additional Information:
${formData.get('bookingMessage') || 'None provided'}

---
This email was generated from the Precision Tint website appointment form.
Please confirm availability and provide any additional details needed.
    `.trim();
    
    // Create mailto link
    const mailtoLink = `mailto:hello@precisiontint.com?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
    
    // Open email client
    window.location.href = mailtoLink;
    
    // Show success message
    showBookingSuccess('Email client opened with your appointment request. Please send the email and we\'ll contact you within 24 hours to confirm availability.');
    
    // Reset form
    form.reset();
  }

  /**
   * Email validation helper
   */
  function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Get user-friendly field labels
   */
  function getFieldLabel(fieldName) {
    const labels = {
      'clientName': 'Contact Name',
      'bookingName': 'Full Name',
      'bookingEmail': 'Email Address',
      'vehicleType': 'Vehicle Make/Model',
      'preferredDate': 'Preferred Date',
      'preferredTime': 'Preferred Time',
      'fleetSize': 'Fleet Size'
    };
    return labels[fieldName] || fieldName;
  }

  /**
   * Form status message helpers
   */
  function showFormSuccess(message) {
    const formStatus = document.getElementById('formStatus');
    if (!formStatus) return;
    
    formStatus.textContent = message;
    formStatus.className = 'form-status success';
    formStatus.style.display = 'block';
    
    setTimeout(() => {
      formStatus.style.display = 'none';
    }, 10000);
  }

  function showFormError(message) {
    const formStatus = document.getElementById('formStatus');
    if (!formStatus) return;
    
    formStatus.textContent = message;
    formStatus.className = 'form-status error';
    formStatus.style.display = 'block';
    
    setTimeout(() => {
      formStatus.style.display = 'none';
    }, 5000);
  }

  function showBookingSuccess(message) {
    const bookingStatus = document.getElementById('bookingStatus');
    if (!bookingStatus) return;
    
    bookingStatus.textContent = message;
    bookingStatus.className = 'form-status success';
    bookingStatus.style.display = 'block';
    
    setTimeout(() => {
      bookingStatus.style.display = 'none';
    }, 10000);
  }

  function showBookingError(message) {
    const bookingStatus = document.getElementById('bookingStatus');
    if (!bookingStatus) return;
    
    bookingStatus.textContent = message;
    bookingStatus.className = 'form-status error';
    bookingStatus.style.display = 'block';
    
    setTimeout(() => {
      bookingStatus.style.display = 'none';
    }, 5000);
  }

  /**
   * Accessibility Features
   * Enhances keyboard navigation and screen reader support
   */
  function initAccessibilityFeatures() {
    // Enhance keyboard navigation for cards and interactive elements
    const interactiveCards = document.querySelectorAll('.solution-card, .cert-card, .service-card');
    
    interactiveCards.forEach(card => {
      // Make cards focusable
      if (!card.hasAttribute('tabindex')) {
        card.setAttribute('tabindex', '0');
      }
      
      // Add role if not present
      if (!card.hasAttribute('role')) {
        card.setAttribute('role', 'article');
      }
    });

    // Enhance form accessibility
    const formInputs = document.querySelectorAll('input, select, textarea');
    formInputs.forEach(input => {
      const label = document.querySelector(`label[for="${input.id}"]`);
      if (label && !input.hasAttribute('aria-describedby')) {
        // Create unique id for description if needed
        const descId = `${input.id}-desc`;
        if (label.textContent.includes('*')) {
          input.setAttribute('aria-required', 'true');
        }
      }
    });

    // Skip link for keyboard users
    createSkipLink();
  }

  /**
   * Create skip link for keyboard navigation
   */
  function createSkipLink() {
    const skipLink = document.createElement('a');
    skipLink.href = '#main';
    skipLink.textContent = 'Skip to main content';
    skipLink.className = 'skip-link';
    skipLink.setAttribute('tabindex', '0');
    
    // Add skip link styles
    const style = document.createElement('style');
    style.textContent = `
      .skip-link {
        position: absolute;
        top: -100px;
        left: 0;
        z-index: 10000;
        padding: 8px 16px;
        background: var(--primary-800);
        color: white;
        text-decoration: none;
        border-radius: 0 0 4px 0;
        transition: top 0.2s;
      }
      .skip-link:focus {
        top: 0;
        outline: 2px solid var(--accent-500);
        outline-offset: 2px;
      }
    `;
    document.head.appendChild(style);
    
    // Insert skip link as first child of body
    document.body.insertBefore(skipLink, document.body.firstChild);
    
    // Add main landmark if not present
    const mainContent = document.querySelector('main');
    if (mainContent && !mainContent.id) {
      mainContent.id = 'main';
    }
  }

  /**
   * Navigation scroll effect
   * Adds shadow to navigation when scrolled
   */
  function initNavigationScrollEffect() {
    const nav = document.querySelector('.nav-main');
    if (!nav) return;

    let ticking = false;

    function updateNavigation() {
      const scrolled = window.scrollY > 10;
      
      if (scrolled) {
        nav.style.boxShadow = 'var(--shadow-md)';
        nav.style.background = 'rgba(248, 250, 252, 0.95)';
      } else {
        nav.style.boxShadow = '';
        nav.style.background = 'rgba(248, 250, 252, 0.9)';
      }
      
      ticking = false;
    }

    function requestTick() {
      if (!ticking) {
        requestAnimationFrame(updateNavigation);
        ticking = true;
      }
    }

    window.addEventListener('scroll', requestTick);
  }

  // Initialize navigation scroll effect
  initNavigationScrollEffect();

  /**
   * Performance optimization: Lazy load non-critical features
   */
  function loadNonCriticalFeatures() {
    // Add any non-critical features here
    console.log('Precision Tint website loaded successfully');
  }

  // Load non-critical features after a short delay
  setTimeout(loadNonCriticalFeatures, 500);

})();