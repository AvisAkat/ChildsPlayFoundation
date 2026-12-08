/* ============================================
   BRIGHT HORIZONS COMMUNITY ORGANIZATION
   Main JavaScript File
   ============================================ */

document.addEventListener('DOMContentLoaded', function () {

  /* ---- 1. MOBILE NAVIGATION ---- */
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  const navOverlay = document.querySelector('.nav-overlay');

  // Toggle mobile menu
  if (hamburger) {
    hamburger.addEventListener('click', function () {
      hamburger.classList.toggle('active');
      navLinks.classList.toggle('active');
      if (navOverlay) navOverlay.classList.toggle('active');
      // Prevent body scroll when menu is open
      document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
    });
  }

  // Close mobile menu when clicking overlay
  if (navOverlay) {
    navOverlay.addEventListener('click', function () {
      hamburger.classList.remove('active');
      navLinks.classList.remove('active');
      navOverlay.classList.remove('active');
      document.body.style.overflow = '';
    });
  }

  // Close mobile menu when a link is clicked
  document.querySelectorAll('.nav-links a').forEach(function (link) {
    link.addEventListener('click', function () {
      if (hamburger) hamburger.classList.remove('active');
      if (navLinks) navLinks.classList.remove('active');
      if (navOverlay) navOverlay.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  /* ---- CEO APPRECIATION VIDEO DIALOG ---- */
  const appreciationTrigger = document.querySelector('.ceo-appreciation-video');
  const appreciationDialog = document.querySelector('#ceo-appreciation-dialog');
  const appreciationDialogClose = appreciationDialog
    ? appreciationDialog.querySelector('.ceo-video-dialog-close')
    : null;
  const appreciationDialogVideo = appreciationDialog
    ? appreciationDialog.querySelector('video')
    : null;

  if (appreciationTrigger && appreciationDialog && appreciationDialogVideo) {
    appreciationTrigger.addEventListener('click', function () {
      appreciationDialog.showModal();
      appreciationDialogVideo.play().catch(function (error) {
        if (appreciationDialog.open && error.name !== 'AbortError') {
          console.error('Unable to play the appreciation video:', error);
        }
      });
    });

    function closeAppreciationDialog() {
      appreciationDialog.close();
    }

    function resetAppreciationVideo() {
      appreciationDialogVideo.pause();
      appreciationDialogVideo.currentTime = 0;
    }

    if (appreciationDialogClose) {
      appreciationDialogClose.addEventListener('click', closeAppreciationDialog);
    }

    appreciationDialog.addEventListener('click', function (event) {
      if (event.target === appreciationDialog) closeAppreciationDialog();
    });

    appreciationDialog.addEventListener('close', resetAppreciationVideo);
  }


  /* ---- 2. ACTIVE NAVIGATION HIGHLIGHTING ---- */
  // Get current page filename
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(function (link) {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });


  /* ---- 3. SCROLL-TO-TOP BUTTON ---- */
  const scrollTopBtn = document.querySelector('.scroll-top');

  if (scrollTopBtn) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 400) {
        scrollTopBtn.classList.add('visible');
      } else {
        scrollTopBtn.classList.remove('visible');
      }
    });

    scrollTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }


  /* ---- 4. ANIMATED NUMBER COUNTERS ---- */
  function animateCounters() {
    const counters = document.querySelectorAll('.stat-number');

    counters.forEach(function (counter) {
      if (counter.dataset.animated === 'true') return;

      const target = parseInt(counter.getAttribute('data-target'), 10);
      const suffix = counter.getAttribute('data-suffix') || '';
      const duration = 2000; // animation duration in ms
      const startTime = performance.now();

      function updateCount(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Easing function for smooth deceleration
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(eased * target);

        counter.textContent = current + suffix;

        if (progress < 1) {
          requestAnimationFrame(updateCount);
        } else {
          counter.textContent = target + suffix;
          counter.dataset.animated = 'true';
        }
      }

      requestAnimationFrame(updateCount);
    });
  }

  // Observe the stats section to trigger counters when visible
  const statsSection = document.querySelector('.impact-section');
  if (statsSection) {
    const statsObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounters();
          statsObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    statsObserver.observe(statsSection);
  }


  /* ---- 5. GALLERY FILTERING ---- */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const galleryLoadMoreButton = document.querySelector('#gallery-load-more');
  const initialGalleryItemCount = 24;
  const galleryItemsPerLoad = 12;
  let loadedGalleryItemCount = Math.min(initialGalleryItemCount, galleryItems.length);

  if (galleryLoadMoreButton) {
    galleryItems.forEach(function (item, index) {
      if (index >= loadedGalleryItemCount) item.classList.add('load-more-hidden');
    });

    galleryLoadMoreButton.hidden = loadedGalleryItemCount >= galleryItems.length;
    galleryLoadMoreButton.addEventListener('click', function () {
      const nextGalleryItemCount = Math.min(
        loadedGalleryItemCount + galleryItemsPerLoad,
        galleryItems.length
      );

      Array.from(galleryItems)
        .slice(loadedGalleryItemCount, nextGalleryItemCount)
        .forEach(function (item) {
          item.classList.remove('load-more-hidden');
        });

      loadedGalleryItemCount = nextGalleryItemCount;
      galleryLoadMoreButton.hidden = loadedGalleryItemCount >= galleryItems.length;
    });
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      // Update active button
      filterButtons.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      galleryItems.forEach(function (item) {
        if (filterValue === 'all' || item.getAttribute('data-category') === filterValue) {
          item.classList.remove('hidden');
          // Re-trigger animation
          item.style.animation = 'none';
          item.offsetHeight; // force reflow
          item.style.animation = 'fadeIn 0.4s ease forwards';
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });


  /* ---- 6. GALLERY LIGHTBOX ---- */
  const lightbox = document.querySelector('.lightbox');
  const lightboxImg = lightbox ? lightbox.querySelector('img') : null;
  const lightboxCaption = lightbox ? lightbox.querySelector('.lightbox-caption') : null;
  const lightboxClose = lightbox ? lightbox.querySelector('.lightbox-close') : null;
  const lightboxPrev = lightbox ? lightbox.querySelector('.lightbox-prev') : null;
  const lightboxNext = lightbox ? lightbox.querySelector('.lightbox-next') : null;
  let currentLightboxIndex = 0;
  let visibleGalleryItems = [];

  function getVisibleItems() {
    return Array.from(galleryItems).filter(function (item) {
      return !item.classList.contains('hidden') &&
        !item.classList.contains('load-more-hidden');
    });
  }

  function openLightbox(index) {
    visibleGalleryItems = getVisibleItems();
    currentLightboxIndex = index;
    updateLightboxImage();
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  function updateLightboxImage() {
    const item = visibleGalleryItems[currentLightboxIndex];
    if (item) {
      const img = item.querySelector('img');
      const caption = item.querySelector('.overlay p');
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      if (lightboxCaption && caption) {
        lightboxCaption.textContent = caption.textContent;
      }
    }
  }

  function nextImage() {
    currentLightboxIndex = (currentLightboxIndex + 1) % visibleGalleryItems.length;
    updateLightboxImage();
  }

  function prevImage() {
    currentLightboxIndex = (currentLightboxIndex - 1 + visibleGalleryItems.length) % visibleGalleryItems.length;
    updateLightboxImage();
  }

  // Add click events to gallery items
  galleryItems.forEach(function (item, index) {
    item.addEventListener('click', function () {
      visibleGalleryItems = getVisibleItems();
      const visibleIndex = visibleGalleryItems.indexOf(item);
      openLightbox(visibleIndex);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxNext) lightboxNext.addEventListener('click', nextImage);
  if (lightboxPrev) lightboxPrev.addEventListener('click', prevImage);

  // Close lightbox on background click
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // Keyboard navigation for lightbox
  document.addEventListener('keydown', function (e) {
    if (!lightbox || !lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') nextImage();
    if (e.key === 'ArrowLeft') prevImage();
  });

  /* ---- 7. EVENT VIDEO PLAYER ---- */
  const eventVideoTriggers = Array.from(document.querySelectorAll('.event-video-trigger'));
  const eventVideoDialog = document.querySelector('#event-video-dialog');
  const eventVideoPlayer = eventVideoDialog ? eventVideoDialog.querySelector('video') : null;
  const eventVideoSource = eventVideoPlayer ? eventVideoPlayer.querySelector('source') : null;
  const eventVideoClose = eventVideoDialog
    ? eventVideoDialog.querySelector('.event-video-dialog-close')
    : null;
  const eventVideoPrevious = eventVideoDialog
    ? eventVideoDialog.querySelector('.event-video-dialog-prev')
    : null;
  const eventVideoNext = eventVideoDialog
    ? eventVideoDialog.querySelector('.event-video-dialog-next')
    : null;
  let currentEventVideoIndex = 0;

  if (
    eventVideoTriggers.length > 0 &&
    eventVideoDialog &&
    eventVideoPlayer &&
    eventVideoSource
  ) {
    function playEventVideo(index) {
      currentEventVideoIndex = (index + eventVideoTriggers.length) % eventVideoTriggers.length;
      const trigger = eventVideoTriggers[currentEventVideoIndex];
      eventVideoPlayer.pause();
      eventVideoPlayer.currentTime = 0;
      eventVideoSource.src = trigger.dataset.videoSrc;
      eventVideoPlayer.load();
      eventVideoPlayer.play().catch(function (error) {
        if (eventVideoDialog.open && error.name !== 'AbortError') {
          console.error('Unable to play the event video:', error);
        }
      });
    }

    eventVideoTriggers.forEach(function (trigger, index) {
      trigger.addEventListener('click', function () {
        eventVideoDialog.showModal();
        playEventVideo(index);
      });
    });

    function closeEventVideoDialog() {
      eventVideoDialog.close();
    }

    if (eventVideoClose) eventVideoClose.addEventListener('click', closeEventVideoDialog);
    if (eventVideoPrevious) {
      eventVideoPrevious.addEventListener('click', function () {
        playEventVideo(currentEventVideoIndex - 1);
      });
    }
    if (eventVideoNext) {
      eventVideoNext.addEventListener('click', function () {
        playEventVideo(currentEventVideoIndex + 1);
      });
    }

    eventVideoDialog.addEventListener('click', function (event) {
      if (event.target === eventVideoDialog) closeEventVideoDialog();
    });

    eventVideoDialog.addEventListener('close', function () {
      eventVideoPlayer.pause();
      eventVideoPlayer.currentTime = 0;
      eventVideoSource.removeAttribute('src');
      eventVideoPlayer.load();
    });

    document.addEventListener('keydown', function (event) {
      if (!eventVideoDialog.open) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        playEventVideo(currentEventVideoIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        playEventVideo(currentEventVideoIndex + 1);
      }
    });
  }


  /* ---- 8. FAQ ACCORDION ---- */
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(function (item) {
    const question = item.querySelector('.faq-question');
    if (question) {
      question.addEventListener('click', function () {
        // Close other FAQ items
        faqItems.forEach(function (other) {
          if (other !== item) other.classList.remove('active');
        });
        // Toggle current item
        item.classList.toggle('active');
      });
    }
  });


  /* ---- 8. CONTACT FORM VALIDATION ---- */
  const contactForm = document.querySelector('#contactForm');
  const successMessage = document.querySelector('.success-message');

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      let isValid = true;

      // Clear previous errors
      contactForm.querySelectorAll('.form-group').forEach(function (group) {
        group.classList.remove('error');
      });

      // Validate Full Name
      const nameField = contactForm.querySelector('#fullName');
      if (nameField && nameField.value.trim().length < 2) {
        showError(nameField, 'Please enter your full name (at least 2 characters).');
        isValid = false;
      }

      // Validate Email
      const emailField = contactForm.querySelector('#email');
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (emailField && !emailRegex.test(emailField.value.trim())) {
        showError(emailField, 'Please enter a valid email address.');
        isValid = false;
      }

      // Validate Subject
      const subjectField = contactForm.querySelector('#subject');
      if (subjectField && subjectField.value.trim().length < 3) {
        showError(subjectField, 'Please enter a subject.');
        isValid = false;
      }

      // Validate Message
      const messageField = contactForm.querySelector('#message');
      if (messageField && messageField.value.trim().length < 10) {
        showError(messageField, 'Please enter a message (at least 10 characters).');
        isValid = false;
      }

      if (isValid) {
        const formData = new URLSearchParams(new FormData(contactForm));
        fetch(contactForm.action, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: formData.toString()
        }).then(function (response) {
          if (!response.ok) {
            throw new Error('Form submission failed');
          }
          contactForm.reset();
          if (successMessage) {
            successMessage.classList.add('visible');
            setTimeout(function () {
              successMessage.classList.remove('visible');
            }, 5000);
            successMessage.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }).catch(function () {
          if (successMessage) {
            successMessage.innerHTML = '<span>We could not send your message. Please call or email us instead.</span>';
            successMessage.classList.add('visible');
          }
        });
      }
    });
  }

  function showError(field, message) {
    const formGroup = field.closest('.form-group');
    if (formGroup) {
      formGroup.classList.add('error');
      const errorEl = formGroup.querySelector('.error-message');
      if (errorEl) {
        errorEl.textContent = message;
      }
    }
  }

  // Remove error on focus
  document.querySelectorAll('.form-group input, .form-group textarea').forEach(function (field) {
    field.addEventListener('focus', function () {
      field.closest('.form-group').classList.remove('error');
    });
  });


  /* ---- 9. FADE-IN ANIMATIONS (Intersection Observer) ---- */
  const fadeElements = document.querySelectorAll('.fade-in');

  if (fadeElements.length > 0) {
    const fadeObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          fadeObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -40px 0px'
    });

    fadeElements.forEach(function (el) {
      fadeObserver.observe(el);
    });
  }


  /* ---- 10. CAROUSEL SLIDER ---- */
  (function initCarousel() {
    const carouselWrapper = document.querySelector('.carousel-wrapper');
    if (!carouselWrapper) return;

    const slides = carouselWrapper.querySelectorAll('.carousel-slide');
    const prevBtn = carouselWrapper.querySelector('.carousel-prev');
    const nextBtn = carouselWrapper.querySelector('.carousel-next');
    const dots = carouselWrapper.querySelectorAll('.carousel-dot');
    const progressBar = carouselWrapper.querySelector('.carousel-progress-bar');

    if (slides.length === 0) return;

    let currentSlide = 0;
    let autoPlayInterval;
    let progressInterval;
    const autoPlayDelay = 5000; // 5 seconds per slide
    const progressUpdateRate = 50; // update progress every 50ms
    let progress = 0;

    function goToSlide(index) {
      // Remove active class from current slide and dot
      slides[currentSlide].classList.remove('active');
      dots[currentSlide].classList.remove('active');

      // Handle wrapping
      if (index < 0) {
        currentSlide = slides.length - 1;
      } else if (index >= slides.length) {
        currentSlide = 0;
      } else {
        currentSlide = index;
      }

      // Add active class to new slide and dot
      slides[currentSlide].classList.add('active');
      dots[currentSlide].classList.add('active');

      // Reset progress
      resetProgress();
    }

    function nextSlide() {
      goToSlide(currentSlide + 1);
    }

    function prevSlide() {
      goToSlide(currentSlide - 1);
    }

    function resetProgress() {
      progress = 0;
      if (progressBar) {
        progressBar.style.width = '0%';
      }
    }

    function updateProgress() {
      progress += progressUpdateRate;
      const percentage = (progress / autoPlayDelay) * 100;
      if (progressBar) {
        progressBar.style.width = Math.min(percentage, 100) + '%';
      }
      if (progress >= autoPlayDelay) {
        nextSlide();
      }
    }

    function startAutoPlay() {
      resetProgress();
      autoPlayInterval = setInterval(updateProgress, progressUpdateRate);
    }

    function stopAutoPlay() {
      clearInterval(autoPlayInterval);
    }

    // Event listeners for arrows
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        stopAutoPlay();
        prevSlide();
        startAutoPlay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        stopAutoPlay();
        nextSlide();
        startAutoPlay();
      });
    }

    // Event listeners for dots
    dots.forEach(function (dot, index) {
      dot.addEventListener('click', function () {
        stopAutoPlay();
        goToSlide(index);
        startAutoPlay();
      });
    });

    // Keyboard navigation
    carouselWrapper.setAttribute('tabindex', '0');
    carouselWrapper.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        stopAutoPlay();
        prevSlide();
        startAutoPlay();
      } else if (e.key === 'ArrowRight') {
        stopAutoPlay();
        nextSlide();
        startAutoPlay();
      }
    });

    // Touch / Swipe support
    let touchStartX = 0;
    let touchEndX = 0;
    const swipeThreshold = 50;

    carouselWrapper.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].screenX;
      stopAutoPlay();
    }, { passive: true });

    carouselWrapper.addEventListener('touchend', function (e) {
      touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
          nextSlide();
        } else {
          prevSlide();
        }
      }
      startAutoPlay();
    }, { passive: true });

    // Pause on hover
    carouselWrapper.addEventListener('mouseenter', stopAutoPlay);
    carouselWrapper.addEventListener('mouseleave', startAutoPlay);

    // Start auto-play
    startAutoPlay();
  })();


  /* ---- 11. SMOOTH SCROLLING for anchor links ---- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const navHeight = document.querySelector('.navbar') ? document.querySelector('.navbar').offsetHeight : 70;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight;
        window.scrollTo({ top: targetPosition, behavior: 'smooth' });
      }
    });
  });

});
