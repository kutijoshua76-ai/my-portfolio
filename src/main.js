import './style.css';

// Active Nav Link Logic
const handleActiveLink = () => {
  const currentPath = window.location.pathname;
  const currentPage = currentPath.split('/').pop() || 'index.html';

  const navLinks = document.querySelectorAll('.cm-nav-link, .cm-mobile-link, .pf-nav-link, .pf-mobile-link');
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    link.classList.remove('active');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
};

// Navbar Background & Shrink on Scroll
const header = document.querySelector('.cm-header, .pf-header');
const handleHeaderScroll = () => {
  if (!header) return;
  const scrollPos = window.scrollY || document.documentElement.scrollTop || 0;
  if (scrollPos > 30) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
};

// Scroll Reveal Logic
const setupScrollReveal = () => {
  const revealElements = document.querySelectorAll('.reveal');
  if (!revealElements.length) return;

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -50px 0px' }
  );

  revealElements.forEach(el => observer.observe(el));
};

// Mobile Menu Handler
const setupMobileMenu = () => {
  const toggleBtn = document.querySelector('.cm-mobile-toggle, .pf-mobile-toggle');
  const mobileMenu = document.querySelector('.cm-mobile-menu, .pf-mobile-menu');
  const links = document.querySelectorAll('.cm-mobile-link, .pf-mobile-link');

  if (toggleBtn && mobileMenu) {
    toggleBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('open');
      const isOpen = mobileMenu.classList.contains('open');
      toggleBtn.innerHTML = isOpen ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
    });

    links.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        toggleBtn.innerHTML = '<i class="fas fa-bars"></i>';
      });
    });
  }
};

// Category Filter on Projects Page
const setupProjectFilters = () => {
  const filterBtns = document.querySelectorAll('.cm-filter-btn, .pf-filter-btn');
  const projectCards = document.querySelectorAll('.cm-project-card, .pf-work-card');

  if (!filterBtns.length || !projectCards.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        const categories = card.getAttribute('data-category') || '';
        if (filterValue === 'all' || categories.includes(filterValue)) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(15px)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 300);
        }
      });
    });
  });
};

// Copy Email to Clipboard
const setupCopyEmail = () => {
  const copyBtn = document.getElementById('cmCopyEmailBtn');
  const copyTextEl = document.getElementById('cmCopyEmailText');

  if (copyBtn && copyTextEl) {
    copyBtn.addEventListener('click', async () => {
      const email = copyTextEl.textContent.trim();
      try {
        await navigator.clipboard.writeText(email);
        const originalText = copyBtn.innerHTML;
        copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
        copyBtn.style.background = '#10b981';
        setTimeout(() => {
          copyBtn.innerHTML = originalText;
          copyBtn.style.background = '';
        }, 2200);
      } catch (err) {
        console.error('Failed to copy text: ', err);
      }
    });
  }
};

// Web3Forms Access Key loaded strictly from environment variable (.env locally / Vercel Environment Variables)
const WEB3FORMS_ACCESS_KEY = (import.meta.env?.VITE_WEB3FORMS_ACCESS_KEY || '').trim();

// Contact Form Handler with Verified Direct Email Delivery to kutijoshua76@gmail.com
const setupContactForm = () => {
  const form = document.getElementById('cmContactForm');
  if (!form || form.dataset.bound === 'true') return;
  form.dataset.bound = 'true';

  // Pre-fill selected package or service if navigated from Pricing Get a Quote
  const params = new URLSearchParams(window.location.search);
  const selectedPlan = params.get('plan');
  const selectedFocus = params.get('focus');
  if (selectedFocus) {
    const radio = form.querySelector(`input[name="projectType"][value="${selectedFocus}"]`);
    if (radio) radio.checked = true;
  }
  if (selectedPlan) {
    const msgInput = document.getElementById('clientMessage');
    if (msgInput && !msgInput.value.trim()) {
      msgInput.value = `Hi Josh, I would like to request a quote for: ${selectedPlan}.\n\nProject details: `;
    }
  }

  const statusEl = document.getElementById('cmFormStatus');
  const setStatus = (type, htmlMessage) => {
    if (!statusEl) return;
    statusEl.className = `pf-form-status is-${type}`;
    statusEl.innerHTML = htmlMessage;
    statusEl.hidden = false;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = form.querySelector('.cm-btn-submit');
    if (!submitBtn || submitBtn.disabled) return;
    const originalContent = submitBtn.innerHTML;

    const nameInput = document.getElementById('clientName');
    const emailInput = document.getElementById('clientEmail');
    const messageInput = document.getElementById('clientMessage');

    const name = nameInput?.value.trim() || '';
    const email = emailInput?.value.trim() || '';
    const projectType = form.querySelector('input[name="projectType"]:checked')?.value || 'General Inquiry';
    const message = messageInput?.value.trim() || '';

    if (!name) {
      setStatus('warning', '<i class="fas fa-circle-exclamation"></i><span>Please enter your name or organization before sending.</span>');
      nameInput?.focus();
      return;
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus('warning', '<i class="fas fa-circle-exclamation"></i><span>Please enter your valid email address so Josh can reply back to you.</span>');
      emailInput?.focus();
      return;
    }

    if (!message) {
      setStatus('warning', '<i class="fas fa-circle-exclamation"></i><span>Please enter your project details or message before sending.</span>');
      messageInput?.focus();
      return;
    }

    const emailSubject = `Project Inquiry: ${projectType} - ${name}`;
    const formattedBody = [
      `Sender Name: ${name}`,
      `Sender Email (Reply-To): ${email}`,
      `Project Focus: ${projectType}`,
      '',
      'Message:',
      message
    ].join('\n');

    const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent('kutijoshua76@gmail.com')}&su=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(formattedBody)}`;
    const mailtoUrl = `mailto:kutijoshua76@gmail.com?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(formattedBody)}`;

    if (statusEl) statusEl.hidden = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending message...';
    submitBtn.disabled = true;

    const resetButtonLater = (delay = 5000) => {
      setTimeout(() => {
        submitBtn.innerHTML = originalContent;
        submitBtn.style.background = '';
        submitBtn.disabled = false;
      }, delay);
    };

    const showFallbackOptions = (reasonText) => {
      submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Try Alternative Send';
      submitBtn.style.background = '#2b54eb';
      setStatus(
        'warning',
        `<i class="fas fa-triangle-exclamation"></i>
         <div class="pf-form-status-body">
           <span>${reasonText}</span>
           <div class="pf-form-fallback-actions">
             <a href="${gmailComposeUrl}" target="_blank" rel="noopener" class="pf-fallback-btn is-primary">
               <i class="fas fa-envelope"></i> Send via Gmail
             </a>
             <button type="button" id="pfCopyInquiryBtn" class="pf-fallback-btn">
               <i class="fas fa-copy"></i> Copy Inquiry
             </button>
             <a href="${mailtoUrl}" class="pf-fallback-btn">
               <i class="fas fa-up-right-from-square"></i> Mail App
             </a>
           </div>
         </div>`
      );

      const copyBtn = document.getElementById('pfCopyInquiryBtn');
      if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(`To: kutijoshua76@gmail.com\nSubject: ${emailSubject}\n\n${formattedBody}`);
            copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
          } catch {
            copyBtn.innerHTML = '<i class="fas fa-times"></i> Copy failed';
          }
        });
      }
      resetButtonLater(4500);
    };

    if (window.location.protocol === 'file:') {
      showFallbackOptions('Direct web submission requires running on a server (<code>npm run dev</code> or live site). Send directly using one of the options below:');
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);

    try {
      // Primary: Web3Forms via FormData (no CORS preflight, works on localhost & Vercel)
      if (WEB3FORMS_ACCESS_KEY) {
        const w3FormData = new FormData();
        w3FormData.append('access_key', WEB3FORMS_ACCESS_KEY);
        w3FormData.append('subject', `New Project Inquiry from ${name} (${projectType})`);
        w3FormData.append('from_name', name);
        w3FormData.append('name', name);
        w3FormData.append('email', email);
        w3FormData.append('replyto', email);
        w3FormData.append('project_focus', projectType);
        w3FormData.append('message', formattedBody);

        const w3Res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'Accept': 'application/json'
          },
          body: w3FormData
        });

        clearTimeout(timeoutId);
        const w3Data = await w3Res.json().catch(() => ({}));
        if (w3Res.ok && w3Data.success) {
          submitBtn.innerHTML = '<i class="fas fa-check-circle"></i> Message Sent to Josh!';
          submitBtn.style.background = '#10b981';
          setStatus(
            'success',
            `<i class="fas fa-check-circle"></i><span>Delivered directly to <strong>kutijoshua76@gmail.com</strong> with your reply email (<strong>${email}</strong>). I'll respond within 24 hours.</span>`
          );
          form.reset();
          resetButtonLater(5000);
          return;
        }
        throw new Error(w3Data.message || `Web3Forms error (${w3Res.status})`);
      }

      // Primary Option 2: FormSubmit AJAX via FormData (avoids strict JSON CORS preflight issues)
      const formData = new FormData();
      formData.append('name', name);
      formData.append('email', email);
      formData.append('_replyto', email);
      formData.append('projectFocus', projectType);
      formData.append('message', formattedBody);
      formData.append('_subject', `New Project Inquiry from ${name} (${projectType})`);
      formData.append('_template', 'table');
      formData.append('_captcha', 'false');

      const response = await fetch('https://formsubmit.co/ajax/kutijoshua76@gmail.com', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Accept': 'application/json'
        },
        body: formData
      });

      clearTimeout(timeoutId);
      const data = await response.json().catch(() => ({}));
      const isDelivered = response.ok && (data.success === true || data.success === 'true');
      const apiMessage = typeof data.message === 'string' ? data.message : '';

      if (isDelivered) {
        submitBtn.innerHTML = '<i class="fas fa-check-circle"></i> Message Sent to Josh!';
        submitBtn.style.background = '#10b981';
        setStatus(
          'success',
          `<i class="fas fa-check-circle"></i><span>Delivered directly to <strong>kutijoshua76@gmail.com</strong> with your reply email (<strong>${email}</strong>). Thank you — I'll respond within 24 hours.</span>`
        );
        form.reset();
        resetButtonLater(5000);
        return;
      }

      if (apiMessage.toLowerCase().includes('activat')) {
        showFallbackOptions('<strong>One-time FormSubmit activation required:</strong> Open <strong>kutijoshua76@gmail.com</strong> (Inbox &amp; Spam), click <em>Activate Form</em>, and resend — or send instantly via Gmail below:');
        return;
      }

      throw new Error(apiMessage || `Relay returned HTTP ${response.status}`);
    } catch (err) {
      clearTimeout(timeoutId);
      console.warn('Direct API submission error:', err);
      const reason = err?.name === 'AbortError'
        ? 'The email relay timed out.'
        : 'Could not reach the instant email relay from this browser/network (ad blockers or local origin restrictions can block FormSubmit).';
      showFallbackOptions(`${reason} Send directly to <strong>kutijoshua76@gmail.com</strong> with one click:`);
    }
  });
};

// Ensure background motion videos stay strictly silent
const setupSilentBackgroundVideos = () => {
  const videos = document.querySelectorAll('.pf-process-video, .pf-about-video, .pf-policies-video');
  if (!videos.length) return;

  videos.forEach(video => {
    video.muted = true;
    video.defaultMuted = true;
    video.volume = 0;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  });
};

// Smooth dynamic scale & depth for sticky stacking workflow cards
const setupStackingCards = () => {
  const cards = Array.from(document.querySelectorAll('.pf-stack-card'));
  if (!cards.length) return;

  let ticking = false;
  const updateCards = () => {
    ticking = false;
    cards.forEach((card, index) => {
      const nextCard = cards[index + 1];
      if (!nextCard) {
        card.style.transform = 'scale(1)';
        card.style.filter = 'brightness(1)';
        return;
      }

      const cardRect = card.getBoundingClientRect();
      const nextRect = nextCard.getBoundingClientRect();
      const overlapDistance = cardRect.bottom - nextRect.top;

      if (overlapDistance > 0 && cardRect.height > 0) {
        const progress = Math.min(1, Math.max(0, overlapDistance / (cardRect.height * 0.85)));
        const scale = 1 - progress * 0.045;
        const brightness = 1 - progress * 0.25;
        card.style.transform = `scale(${scale.toFixed(4)})`;
        card.style.filter = `brightness(${brightness.toFixed(3)})`;
      } else {
        card.style.transform = 'scale(1)';
        card.style.filter = 'brightness(1)';
      }
    });
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateCards);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateCards();
};

// FAQ Accordion & Category Filter Logic
const setupFaqs = () => {
  const faqItems = Array.from(document.querySelectorAll('.pf-faq-item'));
  if (faqItems.length) {
    faqItems.forEach(item => {
      const btn = item.querySelector('.pf-faq-trigger');
      if (!btn || btn.dataset.bound === 'true') return;
      btn.dataset.bound = 'true';

      btn.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');
        const group = item.closest('.pf-faq-list');
        if (group) {
          group.querySelectorAll('.pf-faq-item.is-open').forEach(openItem => {
            if (openItem !== item) {
              openItem.classList.remove('is-open');
              openItem.querySelector('.pf-faq-trigger')?.setAttribute('aria-expanded', 'false');
            }
          });
        }
        item.classList.toggle('is-open', !isOpen);
        btn.setAttribute('aria-expanded', String(!isOpen));
      });
    });
  }

  const faqFilters = Array.from(document.querySelectorAll('.pf-faq-filter-btn'));
  if (faqFilters.length && faqItems.length) {
    faqFilters.forEach(filterBtn => {
      filterBtn.addEventListener('click', () => {
        faqFilters.forEach(b => b.classList.remove('active'));
        filterBtn.classList.add('active');

        const selectedCat = filterBtn.getAttribute('data-faq-filter');
        let firstVisible = null;

        faqItems.forEach(item => {
          const itemCat = item.getAttribute('data-faq-category') || '';
          const matches = selectedCat === 'all' || itemCat === selectedCat;
          item.style.display = matches ? '' : 'none';
          if (matches && !firstVisible) firstVisible = item;
          if (!matches) {
            item.classList.remove('is-open');
            item.querySelector('.pf-faq-trigger')?.setAttribute('aria-expanded', 'false');
          }
        });

        const hasOpenVisible = faqItems.some(
          item => item.style.display !== 'none' && item.classList.contains('is-open')
        );
        if (!hasOpenVisible && firstVisible) {
          firstVisible.classList.add('is-open');
          firstVisible.querySelector('.pf-faq-trigger')?.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }
};

// Mobile Pricing DisplayCards Deck + Pop-Out Full Details Modal
const setupPricingDisplayCards = () => {
  const deckCards = Array.from(document.querySelectorAll('.pf-display-card, .pf-deck-pill'));
  const planCards = Array.from(document.querySelectorAll('.pf-pricing-grid .pf-plan-card'));
  if (!deckCards.length || !planCards.length) return;

  const plans = planCards.map(card => {
    const cta = card.querySelector('.pf-plan-cta');
    return {
      tier: card.querySelector('.pf-plan-tier')?.textContent?.trim() || '',
      name: card.querySelector('.pf-plan-name')?.textContent?.trim() || '',
      price: card.querySelector('.pf-plan-price')?.textContent?.trim() || '',
      approx: card.querySelector('.pf-plan-approx')?.textContent?.trim() || '',
      desc: card.querySelector('.pf-plan-desc')?.textContent?.trim() || '',
      items: Array.from(card.querySelectorAll('.pf-plan-list li')).map(li => li.textContent.trim()),
      quoteHref: cta?.getAttribute('href') || 'contact.html'
    };
  });

  let modal = document.getElementById('pfPlanModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'pfPlanModal';
    modal.className = 'pf-plan-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'pfModalPlanName');
    modal.innerHTML = `
      <div class="pf-plan-modal-dialog">
        <button type="button" class="pf-plan-modal-close" aria-label="Close package details">
          <i class="fas fa-times"></i>
        </button>
        <div class="pf-plan-modal-top">
          <span class="pf-plan-modal-tier" id="pfModalPlanTier"></span>
          <h3 class="pf-plan-modal-name" id="pfModalPlanName"></h3>
          <div class="pf-plan-modal-price" id="pfModalPlanPrice"></div>
          <p class="pf-plan-modal-approx" id="pfModalPlanApprox"></p>
          <p class="pf-plan-modal-desc" id="pfModalPlanDesc"></p>
        </div>
        <div class="pf-plan-modal-body">
          <h4 class="pf-plan-included-title" style="color:#111218;">What&rsquo;s Included:</h4>
          <ul class="pf-plan-modal-list" id="pfModalPlanList"></ul>
          <a href="contact.html" class="pf-plan-cta" id="pfModalPlanCta">
            <span class="pf-plan-cta-label">Get a Quote</span>
            <span class="pf-plan-cta-arrow"><i class="fas fa-arrow-right"></i></span>
          </a>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  const closeModal = () => {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
  };

  const openModal = (planIndex) => {
    const plan = plans[planIndex];
    if (!plan) return;

    document.getElementById('pfModalPlanTier').textContent = plan.tier;
    document.getElementById('pfModalPlanName').textContent = plan.name;
    document.getElementById('pfModalPlanPrice').textContent = plan.price;
    document.getElementById('pfModalPlanApprox').textContent = plan.approx;
    document.getElementById('pfModalPlanDesc').textContent = plan.desc;

    const listEl = document.getElementById('pfModalPlanList');
    listEl.innerHTML = '';
    plan.items.forEach(text => {
      const li = document.createElement('li');
      li.textContent = text;
      listEl.appendChild(li);
    });

    document.getElementById('pfModalPlanCta').setAttribute('href', plan.quoteHref);

    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  };

  deckCards.forEach(trigger => {
    if (trigger.dataset.bound === 'true') return;
    trigger.dataset.bound = 'true';
    trigger.addEventListener('click', () => {
      const idx = Number(trigger.getAttribute('data-plan-index'));
      if (!Number.isNaN(idx)) openModal(idx);
    });
  });

  if (modal.dataset.bound !== 'true') {
    modal.dataset.bound = 'true';
    modal.querySelector('.pf-plan-modal-close')?.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
    });
  }
};

// Seasonal Festive Santa Cap (Active Dec 1 – Jan 5, Auto-Removed Starting Jan 6)
const isFestiveSeason = (now = new Date()) => {
  const params = new URLSearchParams(window.location.search);
  const override = params.get('festive');
  if (override === '1') return true;
  if (override === '0') return false;

  const month = now.getMonth(); // 0 = Jan, 11 = Dec
  const day = now.getDate();
  return month === 11 || (month === 0 && day <= 5);
};

const setupFestiveSeason = () => {
  if (!isFestiveSeason()) {
    document.querySelectorAll('.pf-festive-cap').forEach(el => el.remove());
    return;
  }

  // 1. Place Santa cap on top of the brand logo icon across all pages
  document.querySelectorAll('.pf-logo').forEach(logo => {
    const icon = logo.querySelector('.pf-logo-icon');
    if (!icon || logo.querySelector('.pf-festive-cap--logo')) return;

    let badge = icon.parentElement;
    if (!badge || !badge.classList.contains('pf-logo-badge')) {
      badge = document.createElement('span');
      badge.className = 'pf-logo-badge';
      logo.insertBefore(badge, icon);
      badge.appendChild(icon);
    }

    const cap = document.createElement('img');
    cap.src = '/santa-hat-worn.png';
    cap.alt = '';
    cap.setAttribute('aria-hidden', 'true');
    cap.className = 'pf-festive-cap pf-festive-cap--logo';
    badge.appendChild(cap);
  });

  // 2. Place Santa cap on top of the letter "D" of DEVELOPER on the homepage
  const backdrop = document.querySelector('.pf-backdrop-text');
  if (backdrop && !backdrop.querySelector('.pf-festive-cap--d')) {
    const text = backdrop.getAttribute('data-text') || backdrop.textContent.trim();
    if (text) {
      backdrop.classList.add('has-festive-cap');
      backdrop.textContent = '';

      const word = document.createElement('span');
      word.className = 'pf-backdrop-word';
      word.setAttribute('data-text', text);
      word.textContent = text;
      backdrop.appendChild(word);

      const cap = document.createElement('img');
      cap.src = '/santa-hat.png';
      cap.alt = '';
      cap.setAttribute('aria-hidden', 'true');
      cap.className = 'pf-festive-cap pf-festive-cap--d';
      backdrop.appendChild(cap);
    }
  }
};

// Initialize All Listeners safely regardless of script load timing
const initApp = () => {
  handleActiveLink();
  handleHeaderScroll();
  setupScrollReveal();
  setupMobileMenu();
  setupProjectFilters();
  setupCopyEmail();
  setupContactForm();
  setupSilentBackgroundVideos();
  setupStackingCards();
  setupFaqs();
  setupPricingDisplayCards();
  setupFestiveSeason();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

window.addEventListener('scroll', handleHeaderScroll, { passive: true });
