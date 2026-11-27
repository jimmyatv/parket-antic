document.addEventListener('DOMContentLoaded', () => {
  /* ================= 1. STICKY HEADER & BACK TO TOP NA 60px ================= */
  const siteHeader = document.getElementById('siteHeader');
  const backToTopBtn = document.getElementById('backToTop');

  let isScrolled = false;
  let scrollTicking = false;

  const updateScrollState = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    const shouldBeScrolled = scrollY > 60;

    if (shouldBeScrolled !== isScrolled) {
      isScrolled = shouldBeScrolled;
      siteHeader.classList.toggle('scrolled', isScrolled);
      backToTopBtn.classList.toggle('visible', isScrolled);
    }
    scrollTicking = false;
  };

  const handleScroll = () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateScrollState);
      scrollTicking = true;
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  updateScrollState();

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ================= 2. ANIMIRANI HAMBURGER MENI (3 LINIJE -> X) ================= */
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileOverlay = document.getElementById('mobileOverlay');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  const toggleMenu = (forceState) => {
    const isOpen =
      typeof forceState === 'boolean'
        ? forceState
        : !hamburgerBtn.classList.contains('active');

    hamburgerBtn.classList.toggle('active', isOpen);
    hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
    hamburgerBtn.setAttribute(
      'aria-label',
      isOpen ? 'Zatvori navigacioni meni' : 'Otvori navigacioni meni'
    );
    siteHeader.classList.toggle('menu-open', isOpen);
    mobileDrawer.classList.toggle('active', isOpen);
    mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
    mobileOverlay.classList.toggle('active', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  };

  hamburgerBtn.addEventListener('click', () => toggleMenu());
  mobileOverlay.addEventListener('click', () => toggleMenu(false));
  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => toggleMenu(false));
  });

  /* ================= 3. VIEWPORT SCROLL-REVEAL & BROJAČI (INTERSECTION OBSERVER) ================= */
  const revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const el = entry.target;
          const delay = parseInt(el.getAttribute('data-delay') || '0', 10);

          if (delay > 0) {
            setTimeout(() => el.classList.add('in-view'), delay);
          } else {
            el.classList.add('in-view');
          }

          observer.unobserve(el);
        });
      },
      { threshold: 0.12 }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('in-view'));
  }

  // Animirani brojači (pokreću se kad broj uđe u viewport)
  const counters = document.querySelectorAll('.counter');

  const animateCounter = (counterEl) => {
    const target = parseInt(counterEl.getAttribute('data-target'), 10);
    const duration = 1800;
    const startTime = performance.now();

    const update = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counterEl.textContent = Math.floor(eased * target);

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        counterEl.textContent = target;
      }
    };

    requestAnimationFrame(update);
  };

  if ('IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((c) => counterObserver.observe(c));
  } else {
    counters.forEach((c) => {
      c.textContent = c.getAttribute('data-target');
    });
  }

  /* ================= 4. SWIPER / CAROUSEL ZA PROJEKTE (STRELICE, TAČKICE, SWIPE PALCEM) ================= */
  const swiperContainer = document.getElementById('projectsSwiper');
  const track = document.getElementById('projectsTrack');
  const slides = Array.from(document.querySelectorAll('.project-slide'));
  const prevBtn = document.getElementById('projPrev');
  const nextBtn = document.getElementById('projNext');
  const dotsContainer = document.getElementById('projDots');

  let currentIndex = 0;
  let cachedSlideStep = 0;

  const getSlidesPerView = () => {
    if (window.innerWidth <= 680) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  };

  const getMaxIndex = () => Math.max(0, slides.length - getSlidesPerView());

  const measureSlideStep = () => {
    if (slides.length > 0) {
      cachedSlideStep = slides[0].getBoundingClientRect().width + 24;
    }
  };

  const updateDots = () => {
    const dots = dotsContainer.querySelectorAll('.swiper-dot');
    dots.forEach((d, idx) => {
      const isActive = idx === currentIndex;
      d.classList.toggle('active', isActive);
      if (isActive) {
        d.setAttribute('aria-current', 'true');
      } else {
        d.removeAttribute('aria-current');
      }
    });
  };

  const buildDots = () => {
    dotsContainer.innerHTML = '';
    const totalPages = getMaxIndex() + 1;
    for (let i = 0; i < totalPages; i++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'swiper-dot' + (i === currentIndex ? ' active' : '');
      dot.setAttribute('aria-label', `Prikaži grupu projekata ${i + 1}`);
      if (i === currentIndex) {
        dot.setAttribute('aria-current', 'true');
      }
      dot.addEventListener('click', () => goToSlide(i));
      dotsContainer.appendChild(dot);
    }
  };

  const goToSlide = (index) => {
    const maxIdx = getMaxIndex();
    currentIndex = Math.max(0, Math.min(index, maxIdx));
    if (!cachedSlideStep) measureSlideStep();
    track.style.transform = `translateX(-${currentIndex * cachedSlideStep}px)`;
    updateDots();
  };

  prevBtn.addEventListener('click', () => {
    goToSlide(currentIndex <= 0 ? getMaxIndex() : currentIndex - 1);
  });

  nextBtn.addEventListener('click', () => {
    goToSlide(currentIndex >= getMaxIndex() ? 0 : currentIndex + 1);
  });

  // Touch (swipe palcem na telefonu) + Mouse drag podrška za Swiper
  let startX = 0;
  let isMouseDown = false;

  swiperContainer.addEventListener(
    'touchstart',
    (e) => {
      startX = e.touches[0].clientX;
    },
    { passive: true }
  );

  swiperContainer.addEventListener(
    'touchend',
    (e) => {
      const endX = e.changedTouches[0].clientX;
      const diff = endX - startX;
      if (diff < -40) nextBtn.click();
      if (diff > 40) prevBtn.click();
    },
    { passive: true }
  );

  swiperContainer.addEventListener('mousedown', (e) => {
    isMouseDown = true;
    startX = e.clientX;
  });

  window.addEventListener('mouseup', (e) => {
    if (!isMouseDown) return;
    isMouseDown = false;
    const diff = e.clientX - startX;
    if (diff < -50) nextBtn.click();
    if (diff > 50) prevBtn.click();
  });

  let resizeTimer;
  window.addEventListener(
    'resize',
    () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        measureSlideStep();
        buildDots();
        goToSlide(currentIndex);
      }, 100);
    },
    { passive: true }
  );

  measureSlideStep();
  buildDots();

  /* ================= 5. UTISCI KLIJENATA (TESTIMONIALS SLIDER) ================= */
  const testimonialsData = [
    {
      title: 'KVALITET IZNAD OČEKIVANJA',
      text: 'Renoviranje starog parketa urađeno je temeljno - brušenje i lakiranje su vratili pod u odlično stanje. Preporučujem svima koji traže pouzdanog majstora.',
      author: 'MARKO JOVANOVIĆ',
      location: 'Palilula, Niš',
    },
    {
      title: 'PRECIZNOST I POŠTOVANJE ROKA',
      text: 'Postavljali su nam hrastov parket u celom stanu. Sve je završeno tačno u dogovorenom danu, bez prašine i sa savršeno uklopljenim lajsnama.',
      author: 'JELENA NIKOLIĆ',
      location: 'Medijana, Niš',
    },
    {
      title: 'PORODIČNA TRADICIJA KOJA SE VIDI',
      text: 'Od prvog dolaska na procenu pa do poslednjeg sloja laka, komunikacija je bila jasna i profesionalna. Parket izgleda kao nov.',
      author: 'DEJAN STOJANOVIĆ',
      location: 'Pantelej, Niš',
    },
  ];

  let testiIndex = 0;
  const testiBody = document.getElementById('testimonialBody');
  const testiTitle = document.getElementById('testiTitle');
  const testiText = document.getElementById('testiText');
  const testiAuthor = document.getElementById('testiAuthor');
  const testiLocation = document.getElementById('testiLocation');

  const changeTestimonial = (newIndex) => {
    testiIndex = (newIndex + testimonialsData.length) % testimonialsData.length;
    testiBody.classList.add('fading');

    setTimeout(() => {
      const item = testimonialsData[testiIndex];
      testiTitle.textContent = item.title;
      testiText.textContent = item.text;
      testiAuthor.textContent = item.author;
      testiLocation.textContent = item.location;
      testiBody.classList.remove('fading');
    }, 220);
  };

  document.getElementById('testiPrev').addEventListener('click', () => {
    changeTestimonial(testiIndex - 1);
  });

  document.getElementById('testiNext').addEventListener('click', () => {
    changeTestimonial(testiIndex + 1);
  });

  document.getElementById('testimonialNextPill').addEventListener('click', () => {
    changeTestimonial(testiIndex + 1);
  });

  /* ================= 6. FAQ HARMONIKA (ACCORDION) ================= */
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach((item) => {
    const questionBtn = item.querySelector('.faq-question');
    const answerDiv = item.querySelector('.faq-answer');
    const toggleSymbol = item.querySelector('.faq-toggle');

    questionBtn.addEventListener('click', () => {
      const isCurrentlyActive = item.classList.contains('active');

      faqItems.forEach((other) => {
        other.classList.remove('active');
        other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        other.querySelector('.faq-answer').style.maxHeight = null;
        other.querySelector('.faq-toggle').textContent = '+';
      });

      if (!isCurrentlyActive) {
        item.classList.add('active');
        questionBtn.setAttribute('aria-expanded', 'true');
        answerDiv.style.maxHeight = answerDiv.scrollHeight + 'px';
        toggleSymbol.textContent = '−';
      }
    });
  });

  /* ================= 7. ZAKAŽITE TERMIN (PROCENA UŽIVO + WHATSAPP DIREKT + VIBER COPY MODAL) ================= */
  const PHONE_E164 = '381600595101'; // +381 60 059 5101

  const spaceTypeEl = document.getElementById('spaceType');
  const squareMetersEl = document.getElementById('squareMeters');
  const serviceTypeEl = document.getElementById('serviceType');
  const preferredDateEl = document.getElementById('preferredDate');
  const fullNameEl = document.getElementById('fullName');
  const phoneEl = document.getElementById('phone');
  const messageEl = document.getElementById('message');
  const formStatus = document.getElementById('formStatus');

  // Elementi u levoj kartici okvirne procene
  const estSpaceText = document.getElementById('estSpaceText');
  const estDurationText = document.getElementById('estDurationText');
  const estPriceText = document.getElementById('estPriceText');
  const estBadge = document.getElementById('estBadge');

  // Postavi današnji datum kao podrazumevani i minimalni
  const todayObj = new Date();
  const yyyy = todayObj.getFullYear();
  const mm = String(todayObj.getMonth() + 1).padStart(2, '0');
  const dd = String(todayObj.getDate()).padStart(2, '0');
  const todayISO = `${yyyy}-${mm}-${dd}`;

  if (preferredDateEl) {
    preferredDateEl.value = todayISO;
    preferredDateEl.min = todayISO;
  }

  // Živa kalkulacija / ažuriranje kartice sa leve strane
  const updateLiveEstimate = () => {
    const selectedSpace = spaceTypeEl.value;
    const areaExtra = squareMetersEl.value.trim();
    estSpaceText.textContent = areaExtra ? `${selectedSpace} (${areaExtra})` : selectedSpace;

    const selectedOption = serviceTypeEl.options[serviceTypeEl.selectedIndex];
    if (selectedOption) {
      estDurationText.textContent = selectedOption.getAttribute('data-duration') || '~ 2 do 4 dana';
      estPriceText.textContent = selectedOption.getAttribute('data-price') || 'Besplatna procena';
      estBadge.textContent = selectedOption.getAttribute('data-badge') || 'Besplatna procena';
    }
  };

  spaceTypeEl.addEventListener('change', updateLiveEstimate);
  serviceTypeEl.addEventListener('change', updateLiveEstimate);
  squareMetersEl.addEventListener('input', updateLiveEstimate);
  updateLiveEstimate();

  // Uklanjanje crvene ivice čim korisnik počne da kuca
  [preferredDateEl, fullNameEl, phoneEl].forEach((input) => {
    input.addEventListener('input', () => {
      input.classList.remove('input-error');
      if (formStatus.classList.contains('error')) {
        formStatus.textContent = '';
        formStatus.className = 'form-status';
      }
    });
  });

  // Formatiranje datuma u čitljiv format DD.MM.YYYY.
  const formatDateSr = (isoStr) => {
    if (!isoStr || !isoStr.includes('-')) return isoStr || 'Po dogovoru';
    const [y, m, d] = isoStr.split('-');
    return `${d}.${m}.${y}.`;
  };

  // Validacija i sastavljanje poruke
  const validateAndBuildMessage = () => {
    const fullName = fullNameEl.value.trim();
    const phone = phoneEl.value.trim();
    const prefDate = preferredDateEl.value;

    let hasError = false;
    if (!fullName) {
      fullNameEl.classList.add('input-error');
      hasError = true;
    }
    if (!phone) {
      phoneEl.classList.add('input-error');
      hasError = true;
    }
    if (!prefDate) {
      preferredDateEl.classList.add('input-error');
      hasError = true;
    }

    if (hasError) {
      formStatus.className = 'form-status error';
      formStatus.textContent = 'Molimo popunite sva obavezna polja označena zvezdicom (*).';
      return null;
    }

    formStatus.className = 'form-status';
    formStatus.textContent = '';

    const space = spaceTypeEl.value;
    const area = squareMetersEl.value.trim() || 'Nije navedeno';
    const service = serviceTypeEl.value;
    const dateFormatted = formatDateSr(prefDate);
    const note = messageEl.value.trim();

    const lines = [
      'Pozdrav Parket Antic, želim da zakažem termin / procenu:',
      '',
      `• Ime i prezime: ${fullName}`,
      `• Telefon: ${phone}`,
      `• Prostor / podloga: ${space}`,
      `• Kvadratura i lokacija: ${area}`,
      `• Potrebna usluga: ${service}`,
      `• Željeni datum: ${dateFormatted}`,
    ];

    if (note) {
      lines.push(`• Napomena: ${note}`);
    }

    return lines.join('\n');
  };

  // Pouzdano kopiranje u clipboard (radi i na iOS/Android pregledačima)
  const copyTextToClipboard = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (err) {
        // prelazi na fallback ispod
      }
    }

    const tempArea = document.createElement('textarea');
    tempArea.value = text;
    tempArea.setAttribute('readonly', '');
    tempArea.style.position = 'fixed';
    tempArea.style.top = '-9999px';
    tempArea.style.opacity = '0';
    document.body.appendChild(tempArea);
    tempArea.focus();
    tempArea.select();
    tempArea.setSelectionRange(0, text.length);

    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (e) {
      copied = false;
    }
    document.body.removeChild(tempArea);
    return copied;
  };

  // 1) WHATSAPP DUGME — odmah otvara čat sa nalepljenom porukom
  const sendWhatsappBtn = document.getElementById('sendWhatsappBtn');
  sendWhatsappBtn.addEventListener('click', () => {
    const msg = validateAndBuildMessage();
    if (!msg) return;

    const waUrl = `https://wa.me/${PHONE_E164}?text=${encodeURIComponent(msg)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  });

  // 2) VIBER DUGME — kopira tekst u clipboard i otvara modal (NE koristi forward!)
  const sendViberBtn = document.getElementById('sendViberBtn');
  const viberModal = document.getElementById('viberModal');
  const closeViberModalBtn = document.getElementById('closeViberModal');
  const viberPreviewText = document.getElementById('viberPreviewText');
  const openViberChatLink = document.getElementById('openViberChatLink');
  const copyAgainViberBtn = document.getElementById('copyAgainViberBtn');

  let lastCopiedViberMsg = '';

  const openViberModal = (messageText) => {
    lastCopiedViberMsg = messageText;
    viberPreviewText.textContent = messageText;
    openViberChatLink.setAttribute('href', `viber://chat?number=%2B${PHONE_E164}`);
    viberModal.classList.add('active');
    viberModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeViberModal = () => {
    viberModal.classList.remove('active');
    viberModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  sendViberBtn.addEventListener('click', async () => {
    const msg = validateAndBuildMessage();
    if (!msg) return;

    await copyTextToClipboard(msg);
    openViberModal(msg);
  });

  copyAgainViberBtn.addEventListener('click', async () => {
    if (!lastCopiedViberMsg) return;
    await copyTextToClipboard(lastCopiedViberMsg);
    copyAgainViberBtn.textContent = '✓ Tekst je ponovo kopiran!';
    setTimeout(() => {
      copyAgainViberBtn.textContent = 'Kopiraj tekst ponovo';
    }, 2000);
  });

  openViberChatLink.addEventListener('click', () => {
    setTimeout(closeViberModal, 400);
  });

  closeViberModalBtn.addEventListener('click', closeViberModal);

  viberModal.addEventListener('click', (e) => {
    if (e.target === viberModal) closeViberModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (viberModal.classList.contains('active')) {
        closeViberModal();
      } else if (hamburgerBtn.classList.contains('active')) {
        toggleMenu(false);
        hamburgerBtn.focus();
      }
    }
  });

  /* ================= 8. GODINA U FOOTERU ================= */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
/* ================= 9. LAGANA FOTO GALERIJA + BEZBEDAN AUTO-SLIDE ================= */
  const gallerySwiper = document.getElementById('gallerySwiper');
  const galleryTrack = document.getElementById('galleryTrack');
  const galPrevBtn = document.getElementById('galPrev');
  const galNextBtn = document.getElementById('galNext');

  if (gallerySwiper && galleryTrack) {
    const galSlides = Array.from(galleryTrack.children);
    let galIndex = 0;
    let galStartX = 0;
    let galTimer = null;
    let isGalInView = false;
    let isGalPaused = false;
    let isGalMouseDown = false;
    let lastGalWidth = window.innerWidth;

    const getGalPerView = () => {
      if (window.innerWidth <= 640) return 1;
      if (window.innerWidth <= 991) return 2;
      return 3;
    };

    const getGalMax = () => Math.max(0, galSlides.length - getGalPerView());

    const moveGallery = (idx, animate = true) => {
      if (!galSlides.length) return;
      const maxIdx = getGalMax();
      if (idx > maxIdx) galIndex = 0;
      else if (idx < 0) galIndex = maxIdx;
      else galIndex = idx;

      const step = galSlides[0].offsetWidth + 24;
      galleryTrack.style.transition = animate
        ? 'transform 0.45s cubic-bezier(0.25, 0.8, 0.25, 1)'
        : 'none';
      galleryTrack.style.transform = `translateX(-${galIndex * step}px)`;
    };

    const stopGalAuto = () => {
      if (galTimer) {
        clearInterval(galTimer);
        galTimer = null;
      }
    };

    const startGalAuto = () => {
      stopGalAuto();
      if (!isGalInView || isGalPaused || getGalMax() === 0) return;
      galTimer = setInterval(() => {
        moveGallery(galIndex + 1, true);
      }, 2800);
    };

    if (galPrevBtn) {
      galPrevBtn.addEventListener('click', () => {
        moveGallery(galIndex - 1, true);
        startGalAuto();
      });
    }

    if (galNextBtn) {
      galNextBtn.addEventListener('click', () => {
        moveGallery(galIndex + 1, true);
        startGalAuto();
      });
    }

    gallerySwiper.addEventListener(
      'touchstart',
      (e) => {
        galStartX = e.touches[0].clientX;
        isGalPaused = true;
        stopGalAuto();
      },
      { passive: true }
    );

    gallerySwiper.addEventListener(
      'touchend',
      (e) => {
        const diff = e.changedTouches[0].clientX - galStartX;
        if (diff < -40) moveGallery(galIndex + 1, true);
        else if (diff > 40) moveGallery(galIndex - 1, true);
        isGalPaused = false;
        startGalAuto();
      },
      { passive: true }
    );

    gallerySwiper.addEventListener(
      'touchcancel',
      () => {
        isGalPaused = false;
        startGalAuto();
      },
      { passive: true }
    );

    gallerySwiper.addEventListener('mouseenter', () => {
      isGalPaused = true;
      stopGalAuto();
    });

    gallerySwiper.addEventListener('mouseleave', () => {
      isGalPaused = false;
      startGalAuto();
    });

    gallerySwiper.addEventListener('mousedown', (e) => {
      isGalMouseDown = true;
      galStartX = e.clientX;
    });

    window.addEventListener('mouseup', (e) => {
      if (!isGalMouseDown) return;
      isGalMouseDown = false;
      const diff = e.clientX - galStartX;
      if (diff < -50) moveGallery(galIndex + 1, true);
      else if (diff > 50) moveGallery(galIndex - 1, true);
    });

    if ('IntersectionObserver' in window) {
      const galObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isGalInView = entry.isIntersecting;
            if (isGalInView) startGalAuto();
            else stopGalAuto();
          });
        },
        { threshold: 0.2 }
      );
      galObserver.observe(gallerySwiper);
    } else {
      isGalInView = true;
      startGalAuto();
    }

    window.addEventListener(
      'resize',
      () => {
        if (window.innerWidth === lastGalWidth) return;
        lastGalWidth = window.innerWidth;
        moveGallery(galIndex, false);
      },
      { passive: true }
    );
  }
});