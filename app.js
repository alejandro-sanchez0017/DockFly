(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  /* --------------------------------------------------------------------------
   * 1. Menú móvil y navegación accesible
   * -------------------------------------------------------------------------- */
  const header = document.querySelector(".site-header");
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".site-nav");
  const navLinks = [...document.querySelectorAll(".site-nav a")];

  const setMenu = (open) => {
    if (!menuButton || !navigation) return;
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    navigation.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
  };

  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      setMenu(menuButton.getAttribute("aria-expanded") !== "true");
    });
    navLinks.forEach((link) => link.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setMenu(false);
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 760) setMenu(false);
    }, { passive: true });
  }

  /* --------------------------------------------------------------------------
   * 2. Escalonado automático (Stagger) y apariciones al hacer scroll (Reveal)
   * -------------------------------------------------------------------------- */
  document.querySelectorAll("[data-stagger]").forEach((group) => {
    const items = [...group.querySelectorAll(":scope > .reveal")];
    items.forEach((item, index) => {
      item.style.setProperty("--stagger-index", String(index));
    });
  });

  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -44px 0px" }
    );
    reveals.forEach((element) => revealObserver.observe(element));
  } else {
    reveals.forEach((element) => element.classList.add("is-visible"));
  }

  /* --------------------------------------------------------------------------
   * 3. Isla Dinámica en vivo (Scroll-Storytelling + Selector interactivo)
   * -------------------------------------------------------------------------- */
  const islandShowcase = document.querySelector(".island-showcase");
  const showcaseSteps = [...document.querySelectorAll("[data-island-step]")];
  const stagePills = [...document.querySelectorAll("[data-island-trigger]")];
  const showcaseStage = document.querySelector(".showcase-stage");
  const liveIsland = document.querySelector("[data-live-island]");
  const stageCaption = document.querySelector("[data-stage-caption]");
  const showcaseBar = document.querySelector("[data-showcase-bar]");
  const accentButtons = [...document.querySelectorAll("[data-accent-pick]")];

  const islandCaptions = {
    music: "Spotify, navegadores y VLC con luz dinámica del álbum",
    audio: "Auriculares Bluetooth con batería exacta y avisos de apps",
    system: "CPU, RAM, Wi‑Fi, batería, calendario y volumen con rueda",
    privacy: "Testigos luminosos cuando una app activa tu cámara o micrófono",
    portal: "Confirmación en el PC para envíos locales de hasta 512 MB"
  };

  let activeIslandMode = "music";
  let manualLockUntil = 0;

  const setIslandMode = (mode) => {
    if (!mode || !showcaseStage || !liveIsland) return;
    if (activeIslandMode === mode) return;
    activeIslandMode = mode;

    showcaseStage.dataset.activeMode = mode;
    liveIsland.dataset.liveIsland = mode;

    showcaseSteps.forEach((step) => {
      const active = step.dataset.islandStep === mode;
      step.classList.toggle("is-active", active);
      step.setAttribute("aria-selected", String(active));
    });

    stagePills.forEach((pill) => {
      pill.classList.toggle("is-active", pill.dataset.islandTrigger === mode);
    });

    document.querySelectorAll(".live-panel").forEach((panel) => {
      panel.classList.toggle("is-current", panel.classList.contains(`panel-${mode}`));
    });

    if (stageCaption && islandCaptions[mode]) {
      stageCaption.textContent = islandCaptions[mode];
    }
  };

  const handleManualIslandSelect = (mode, shouldScrollStep = false) => {
    manualLockUntil = performance.now() + 900;
    setIslandMode(mode);

    if (shouldScrollStep && window.innerWidth > 860) {
      const targetStep = showcaseSteps.find((s) => s.dataset.islandStep === mode);
      if (targetStep) {
        const rect = targetStep.getBoundingClientRect();
        const targetTop = window.scrollY + rect.top - window.innerHeight * 0.34;
        window.scrollTo({
          top: targetTop,
          behavior: prefersReducedMotion.matches ? "auto" : "smooth"
        });
      }
    }
  };

  showcaseSteps.forEach((step) => {
    const mode = step.dataset.islandStep;
    step.addEventListener("click", () => handleManualIslandSelect(mode, false));
    step.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        handleManualIslandSelect(mode, false);
      }
    });
  });

  stagePills.forEach((pill) => {
    pill.addEventListener("click", () => {
      handleManualIslandSelect(pill.dataset.islandTrigger, true);
    });
  });

  accentButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const accent = btn.dataset.accentPick;
      if (!accent || !showcaseStage) return;
      showcaseStage.dataset.islandAccent = accent;
      accentButtons.forEach((b) => b.classList.toggle("is-selected", b === btn));
    });
  });

  /* --------------------------------------------------------------------------
   * 4. Motor unificado de efectos al hacer scroll (60fps con rAF)
   *    - Barra superior de progreso + Cabecera Isla flotante
   *    - Botón circular flotante Volver arriba con anillo SVG
   *    - ScrollSpy en navegación principal e índice legal
   *    - Enderezado 3D del Hero + Parallax multicapa
   *    - Cinta cinética (Marquee) reactiva al scroll
   *    - Sincronización de "La Isla en vivo" y línea de tiempo en 3 pasos
   * -------------------------------------------------------------------------- */
  const meter = document.querySelector(".scroll-meter span");
  const floatingTop = document.querySelector(".floating-top");
  const ringFill = document.querySelector(".floating-top .ring-fill");
  const heroSection = document.querySelector(".hero");
  const heroWindow = document.querySelector("[data-hero-window]");
  const parallaxNodes = [...document.querySelectorAll("[data-parallax-speed]")];
  const scrollMarquee = document.querySelector("[data-scroll-marquee]");
  const timelineContainer = document.querySelector("[data-scroll-timeline]");
  const timelineFill = document.querySelector("[data-timeline-fill]");
  const stepCards = timelineContainer ? [...timelineContainer.querySelectorAll(".step-card")] : [];

  const spyLinks = [...document.querySelectorAll("[data-nav-section]")];
  const spyTargets = spyLinks
    .map((link) => {
      const target = document.getElementById(link.dataset.navSection);
      return target ? { link, target, id: link.dataset.navSection } : null;
    })
    .filter(Boolean);

  const ringCircumference = 2 * Math.PI * 19;
  if (ringFill) {
    ringFill.style.strokeDasharray = `${ringCircumference}`;
    ringFill.style.strokeDashoffset = `${ringCircumference}`;
  }

  if (floatingTop) {
    floatingTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion.matches ? "auto" : "smooth"
      });
    });
  }

  let scrollTicking = false;

  const updateScrollEffects = () => {
    const scrollY = window.scrollY;
    const viewportH = window.innerHeight;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - viewportH);
    const pageProgress = clamp(scrollY / maxScroll, 0, 1);

    // 4.1 Barra de progreso superior
    if (meter) {
      meter.style.transform = `scaleX(${pageProgress})`;
    }

    // 4.2 Cabecera flotante estilo Isla Dinámica
    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 36);
    }

    // 4.3 Botón circular flotante de retorno arriba
    if (floatingTop) {
      const showTop = scrollY > 380;
      if (showTop && floatingTop.hidden) floatingTop.hidden = false;
      floatingTop.classList.toggle("is-visible", showTop);
      if (ringFill) {
        const offset = ringCircumference * (1 - pageProgress);
        ringFill.style.strokeDashoffset = `${offset}`;
      }
    }

    // 4.4 ScrollSpy de secciones activas
    if (spyTargets.length > 0) {
      const probeLine = scrollY + viewportH * 0.34;
      let currentId = null;
      for (const item of spyTargets) {
        const top = item.target.offsetTop;
        if (probeLine >= top) {
          currentId = item.id;
        }
      }
      if (!currentId && scrollY < 200 && header && !document.querySelector(".legal-toc")) {
        currentId = null;
      } else if (!currentId && spyTargets[0] && document.querySelector(".legal-toc")) {
        currentId = spyTargets[0].id;
      }
      spyLinks.forEach((link) => {
        link.classList.toggle("is-active", link.dataset.navSection === currentId);
      });
    }

    // Si el usuario prefiere movimiento reducido, omitimos parallax y giros continuos
    if (!prefersReducedMotion.matches) {
      // 4.5 Perspectiva 3D progresiva del Hero al deslizar
      if (heroSection && heroWindow && window.innerWidth > 760) {
        const heroProgress = clamp(scrollY / (viewportH * 0.72), 0, 1);
        heroWindow.style.setProperty("--hero-scroll", heroProgress.toFixed(4));
      }

      // 4.6 Capas con profundidad Parallax
      for (const node of parallaxNodes) {
        const rect = node.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > viewportH + 120) continue;
        const speed = Number(node.dataset.parallaxSpeed) || 0;
        const centerOffset = (rect.top + rect.height * 0.5 - viewportH * 0.5) / viewportH;
        const shift = clamp(centerOffset * speed, -28, 28);
        node.style.setProperty("--parallax-y", `${shift.toFixed(2)}px`);
      }

      // 4.7 Cinta cinética desplazada con el scroll
      if (scrollMarquee) {
        const marqueeOffset = (scrollY * 0.18) % 520;
        scrollMarquee.style.setProperty("--marquee-shift", `${-marqueeOffset.toFixed(1)}px`);
      }
    }

    // 4.8 Sincronización de "La Isla en vivo" al hacer scroll
    if (islandShowcase && showcaseSteps.length > 0) {
      const stepsWrap = islandShowcase.querySelector(".showcase-steps");
      if (stepsWrap) {
        const wrapRect = stepsWrap.getBoundingClientRect();
        const totalSpan = Math.max(1, wrapRect.height - viewportH * 0.35);
        const rawProgress = (viewportH * 0.45 - wrapRect.top) / totalSpan;
        const sectionProgress = clamp(rawProgress, 0, 1);

        if (showcaseBar) {
          showcaseBar.style.transform = `scaleX(${sectionProgress})`;
        }

        if (window.innerWidth > 860 && performance.now() > manualLockUntil) {
          const focalY = viewportH * 0.44;
          let closestMode = showcaseSteps[0].dataset.islandStep;
          let smallestDist = Infinity;

          for (const step of showcaseSteps) {
            const rect = step.getBoundingClientRect();
            const center = rect.top + rect.height * 0.5;
            const dist = Math.abs(center - focalY);
            if (dist < smallestDist) {
              smallestDist = dist;
              closestMode = step.dataset.islandStep;
            }
          }
          setIslandMode(closestMode);
        }
      }
    }

    // 4.9 Línea de tiempo en 3 pasos iluminada por el scroll
    if (timelineContainer && timelineFill) {
      const rect = timelineContainer.getBoundingClientRect();
      const start = viewportH * 0.82;
      const end = viewportH * 0.28;
      const progress = clamp((start - rect.top) / Math.max(1, start - end + rect.height * 0.45), 0, 1);
      timelineFill.style.setProperty("--timeline-progress", progress.toFixed(4));

      const thresholds = [0.12, 0.48, 0.82];
      stepCards.forEach((card, index) => {
        card.classList.toggle("is-lit", progress >= (thresholds[index] ?? 0.5));
      });
    }

    scrollTicking = false;
  };

  const requestScrollUpdate = () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollEffects);
    }
  };

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate, { passive: true });
  updateScrollEffects();

  /* --------------------------------------------------------------------------
   * 5. Brillo de puntero (Spotlight) e inclinación 3D suave en tarjetas y Hero
   * -------------------------------------------------------------------------- */
  if (hasFinePointer.matches) {
    const glowTargets = document.querySelectorAll(
      ".feature-card, .download-card, .available-card, .portal-demo, .privacy-box, .step-card, .guide-card"
    );

    glowTargets.forEach((element) => {
      element.addEventListener(
        "pointermove",
        (event) => {
          const bounds = element.getBoundingClientRect();
          element.style.setProperty("--pointer-x", `${(event.clientX - bounds.left).toFixed(1)}px`);
          element.style.setProperty("--pointer-y", `${(event.clientY - bounds.top).toFixed(1)}px`);
          element.classList.add("has-pointer-glow");
        },
        { passive: true }
      );

      element.addEventListener("pointerleave", () => {
        element.classList.remove("has-pointer-glow");
      });
    });

    if (!prefersReducedMotion.matches) {
      document.querySelectorAll("[data-tilt-card]").forEach((card) => {
        card.addEventListener(
          "pointermove",
          (event) => {
            const bounds = card.getBoundingClientRect();
            const nx = (event.clientX - bounds.left) / bounds.width - 0.5;
            const ny = (event.clientY - bounds.top) / bounds.height - 0.5;
            card.style.setProperty("--tilt-rx", `${(-ny * 5).toFixed(2)}deg`);
            card.style.setProperty("--tilt-ry", `${(nx * 5).toFixed(2)}deg`);
          },
          { passive: true }
        );

        card.addEventListener("pointerleave", () => {
          card.style.setProperty("--tilt-rx", "0deg");
          card.style.setProperty("--tilt-ry", "0deg");
        });
      });

      const heroArt = document.querySelector(".hero-art");
      if (heroArt && heroWindow) {
        heroArt.addEventListener(
          "pointermove",
          (event) => {
            const bounds = heroArt.getBoundingClientRect();
            const nx = (event.clientX - bounds.left) / bounds.width - 0.5;
            const ny = (event.clientY - bounds.top) / bounds.height - 0.5;
            heroWindow.style.setProperty("--mouse-ry", `${(nx * 7).toFixed(2)}deg`);
            heroWindow.style.setProperty("--mouse-rx", `${(-ny * 5).toFixed(2)}deg`);
          },
          { passive: true }
        );

        heroArt.addEventListener("pointerleave", () => {
          heroWindow.style.setProperty("--mouse-ry", "0deg");
          heroWindow.style.setProperty("--mouse-rx", "0deg");
        });
      }
    }
  }

  /* --------------------------------------------------------------------------
   * 6. Demo interactiva de DockFly Portal (Selector + Arrastre real al borde)
   * -------------------------------------------------------------------------- */
  const demo = document.querySelector(".portal-demo");
  const fileCard = document.querySelector(".demo-file");
  const launchButton = document.querySelector(".demo-button");
  const pickerChips = [...document.querySelectorAll(".picker-chip")];
  const demoPhoto = document.querySelector(".demo-photo");
  const demoIcon = document.querySelector("[data-demo-icon]");
  const demoName = document.querySelector("[data-demo-name]");
  const demoMeta = document.querySelector("[data-demo-meta]");
  const landingName = document.querySelector("[data-landing-name]");
  const successText = document.querySelector("[data-success-text]");

  if (demo && fileCard && launchButton) {
    let demoTimer;
    let pointerState = null;
    let running = false;

    pickerChips.forEach((chip, index) => {
      chip.addEventListener("click", () => {
        pickerChips.forEach((c) => c.classList.toggle("is-selected", c === chip));
        const name = chip.dataset.fileName || "foto-verano.jpg";
        const meta = chip.dataset.fileMeta || "2,4 MB · JPG";
        const icon = chip.dataset.fileIcon || "☼";

        if (demoName) demoName.textContent = name;
        if (demoMeta) demoMeta.textContent = meta;
        if (demoIcon) demoIcon.textContent = icon;
        if (landingName) landingName.textContent = name;
        if (successText) successText.textContent = `¡${name} recibido en Descargas!`;

        if (demoPhoto) {
          demoPhoto.classList.remove("is-video", "is-doc");
          if (index === 1) demoPhoto.classList.add("is-video");
          if (index === 2) demoPhoto.classList.add("is-doc");
        }
      });
    });

    const resetDragStyles = () => {
      demo.classList.remove("is-dragging");
      demo.style.setProperty("--edge-glow-left", "0");
      demo.style.setProperty("--edge-glow-right", "0");
      fileCard.style.removeProperty("--drag-x");
      fileCard.style.removeProperty("--drag-y");
      fileCard.style.removeProperty("--drag-rot");
    };

    const launchDemo = (direction = "right") => {
      if (running) return;
      running = true;
      resetDragStyles();
      window.clearTimeout(demoTimer);
      demo.classList.toggle("is-flying-left", direction === "left");
      demo.classList.add("is-flying");
      launchButton.innerHTML = '<span aria-hidden="true">✓</span> ¡Recibido en Descargas!';
      launchButton.disabled = true;

      demoTimer = window.setTimeout(() => {
        demo.classList.remove("is-flying", "is-flying-left");
        launchButton.innerHTML = '<span aria-hidden="true">↗</span> Probar el lanzamiento';
        launchButton.disabled = false;
        running = false;
      }, 1950);
    };

    launchButton.addEventListener("click", () => launchDemo("right"));

    fileCard.addEventListener("pointerdown", (event) => {
      if (running) return;
      pointerState = { x: event.clientX, y: event.clientY, id: event.pointerId };
      demo.classList.add("is-dragging");
      fileCard.setPointerCapture?.(event.pointerId);
    });

    fileCard.addEventListener("pointermove", (event) => {
      if (!pointerState || pointerState.id !== event.pointerId || running) return;
      const dx = clamp(event.clientX - pointerState.x, -92, 92);
      const dy = clamp(event.clientY - pointerState.y, -28, 28);
      const leftGlow = dx < 0 ? clamp(Math.abs(dx) / 44, 0, 1) : 0;
      const rightGlow = dx > 0 ? clamp(dx / 44, 0, 1) : 0;

      fileCard.style.setProperty("--drag-x", `${dx.toFixed(1)}px`);
      fileCard.style.setProperty("--drag-y", `${(dy * 0.45).toFixed(1)}px`);
      fileCard.style.setProperty("--drag-rot", `${(dx * 0.14).toFixed(1)}deg`);
      demo.style.setProperty("--edge-glow-left", leftGlow.toFixed(2));
      demo.style.setProperty("--edge-glow-right", rightGlow.toFixed(2));
    });

    const finishPointer = (event) => {
      if (!pointerState || pointerState.id !== event.pointerId) return;
      const dx = event.clientX - pointerState.x;
      const dy = event.clientY - pointerState.y;
      pointerState = null;

      if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 0.8) {
        launchDemo(dx < 0 ? "left" : "right");
      } else {
        resetDragStyles();
      }
    };

    fileCard.addEventListener("pointerup", finishPointer);
    fileCard.addEventListener("pointercancel", () => {
      pointerState = null;
      resetDragStyles();
    });

    fileCard.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        launchDemo();
      }
    });

    // Pulso visual suave al llegar por primera vez a la sección Portal
    if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
      const portalHintObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              demo.classList.add("is-hinting");
              window.setTimeout(() => demo.classList.remove("is-hinting"), 1400);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.45 }
      );
      portalHintObserver.observe(demo);
    }
  }

  /* --------------------------------------------------------------------------
   * 7. Aviso de privacidad / almacenamiento local (sin analítica)
   * -------------------------------------------------------------------------- */
  const cookieBanner = document.querySelector(".cookie-banner");
  const consentKey = "dockfly-cookie-choice-v1";

  const openCookieBanner = () => {
    if (!cookieBanner) return;
    cookieBanner.hidden = false;
    window.requestAnimationFrame(() => cookieBanner.classList.add("is-visible"));
  };

  const closeCookieBanner = () => {
    if (!cookieBanner) return;
    cookieBanner.classList.remove("is-visible");
    window.setTimeout(() => {
      cookieBanner.hidden = true;
    }, 280);
  };

  if (cookieBanner) {
    let choice = null;
    try {
      choice = window.localStorage.getItem(consentKey);
    } catch {
      /* almacenamiento restringido en el navegador */
    }
    if (!choice) {
      window.setTimeout(openCookieBanner, 750);
    }

    document.querySelectorAll("[data-cookie-choice]").forEach((button) => {
      button.addEventListener("click", () => {
        try {
          window.localStorage.setItem(consentKey, button.dataset.cookieChoice);
        } catch {
          /* aplica igualmente en la sesión actual */
        }
        closeCookieBanner();
      });
    });

      document.querySelectorAll("[data-cookie-open]").forEach((trigger) => {
      trigger.addEventListener("click", (event) => {
        if (trigger instanceof HTMLAnchorElement) event.preventDefault();
        openCookieBanner();
      });
    });
  }

  /* --------------------------------------------------------------------------
   * 8. Copiado rápido de hashes SHA-256 en el centro de descargas
   * -------------------------------------------------------------------------- */
  document.querySelectorAll("[data-copy-hash]").forEach((button) => {
    button.addEventListener("click", async () => {
      const hash = button.dataset.copyHash;
      if (!hash) return;

      let copied = false;
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(hash);
          copied = true;
        } catch {
          copied = false;
        }
      }

      if (!copied) {
        const temp = document.createElement("textarea");
        temp.value = hash;
        temp.setAttribute("readonly", "");
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        try {
          copied = document.execCommand("copy");
        } catch {
          copied = false;
        }
        temp.remove();
      }

      if (copied) {
        const original = button.dataset.originalLabel || button.textContent;
        button.dataset.originalLabel = original;
        button.textContent = "✓ Copiado";
        button.classList.add("is-copied");
        window.setTimeout(() => {
          button.textContent = original;
          button.classList.remove("is-copied");
        }, 1800);
      }
    });
  });
})();
