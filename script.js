document.addEventListener("DOMContentLoaded", () => {
  /* NAVEGACIÓN ENTRE VISTAS DE SEGMENTOS */
  const segBtns = document.querySelectorAll(".seg-btn");
  const segViews = document.querySelectorAll(".segment-view");

  segBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.target;
      segBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");

      segViews.forEach((view) => {
        view.classList.toggle("active", view.id === targetId);
      });
    });
  });

  /* SEGMENTO 1: ESTUDIANTES COMMUTERS */
  let selectedMode = "Bicicleta";
  let weeklyGoal = 10.0;
  let currentSaved = 6.5;

  const transportCards = document.querySelectorAll(".transport-card");
  const s1ToastText = document.getElementById("s1-toast-text");
  const s1ProgressBar = document.getElementById("s1-progress-bar");
  const s1GoalText = document.getElementById("s1-goal-text");

  function updateS1Progress() {
    const pct = Math.min(100, Math.round((currentSaved / weeklyGoal) * 100));
    s1ProgressBar.style.width = pct + "%";
    s1GoalText.textContent = `-${currentSaved.toFixed(1)} / -${weeklyGoal.toFixed(1)} kg CO₂`;
  }

  transportCards.forEach((card) => {
    card.addEventListener("click", () => {
      transportCards.forEach((c) => c.classList.remove("selected"));
      card.classList.add("selected");
      selectedMode = card.dataset.mode;
      s1ToastText.innerHTML = `Seleccionado: <strong>${selectedMode} (${card.dataset.co2} kg CO₂)</strong>`;
    });
  });

  document.getElementById("s1-register-btn").addEventListener("click", () => {
    const bonus = selectedMode === "Bicicleta" ? 1.5 : selectedMode === "Bus / Corredor" ? 0.8 : 0.0;
    currentSaved = +(currentSaved + bonus).toFixed(1);
    updateS1Progress();
    s1ToastText.innerHTML = `✓ Viaje en <strong>${selectedMode}</strong> registrado (+${bonus} kg ahorrados).`;
  });

  document.getElementById("s1-undo-btn").addEventListener("click", () => {
    currentSaved = Math.max(0, +(currentSaved - 1.5).toFixed(1));
    updateS1Progress();
    s1ToastText.textContent = "↩️ Último registro deshecho.";
  });

  document.getElementById("s1-edit-goal").addEventListener("click", () => {
    weeklyGoal = weeklyGoal === 10.0 ? 15.0 : 10.0;
    updateS1Progress();
    s1ToastText.textContent = `Meta semanal actualizada a -${weeklyGoal.toFixed(1)} kg CO₂.`;
  });

  document.getElementById("s1-accept-ai").addEventListener("click", () => {
    selectedMode = "Bicicleta";
    transportCards.forEach((c) => c.classList.toggle("selected", c.dataset.mode === "Bicicleta"));
    document.getElementById("s1-ai-feedback").textContent = "✓ Ruta sugerida por Av. Primavera activada.";
  });

  document.getElementById("s1-dismiss-ai").addEventListener("click", () => {
    document.getElementById("s1-ai-card").classList.add("hidden");
  });

  const toggleDetailBtn = document.getElementById("s1-toggle-detail");
  const detailDrawer = document.getElementById("s1-detail-drawer");
  toggleDetailBtn.addEventListener("click", () => {
    const isHidden = detailDrawer.classList.toggle("hidden");
    toggleDetailBtn.setAttribute("aria-expanded", String(!isHidden));
    toggleDetailBtn.textContent = isHidden
      ? "+ Ver desglose técnico de emisiones (kg CO₂/km)"
      : "− Ocultar desglose técnico";
  });

  /* SEGMENTO 2: DOCENTES Y ADMINISTRATIVOS */
  const slTermo = document.getElementById("sl-termo");
  const slEnergy = document.getElementById("sl-energy");
  const slCarpool = document.getElementById("sl-carpool");

  function recalculateSim() {
    const t = Number(slTermo.value);
    const e = Number(slEnergy.value);
    const c = Number(slCarpool.value);

    document.getElementById("val-termo").textContent = `${t} días`;
    document.getElementById("val-energy").textContent = `${e} días`;
    document.getElementById("val-carpool").textContent = `${c} días`;

    const moneySaved = t * 12 + e * 4 + c * 12;
    const co2Saved = +(t * 1.4 + e * 0.9 + c * 4.2).toFixed(1);

    document.getElementById("s2-money").textContent = `S/ ${moneySaved.toFixed(2)} / mes`;
    document.getElementById("s2-co2").textContent = `-${co2Saved} kg CO₂ / mes`;
  }

  [slTermo, slEnergy, slCarpool].forEach((sl) => sl.addEventListener("input", recalculateSim));

  document.getElementById("s2-reset-btn").addEventListener("click", () => {
    slTermo.value = 4;
    slEnergy.value = 5;
    slCarpool.value = 2;
    recalculateSim();
  });

  document.getElementById("s2-apply-filters").addEventListener("click", () => {
    const budget = document.getElementById("s2-budget").value;
    const schedule = document.getElementById("s2-schedule").value;
    const recEl = document.getElementById("s2-ai-rec");

    if (budget === "cero") {
      recEl.innerHTML = `Priorizamos acciones de <strong>inversión S/ 0</strong> (apagado de regletas y movilidad compartida) para turno <strong>${schedule}</strong>.`;
    } else {
      recEl.innerHTML = `Sugerencia ajustada a presupuesto <strong>${budget}</strong> y turno <strong>${schedule}</strong>: termo reutilizable + regleta inteligente.`;
    }
  });

  document.getElementById("s2-why-ai").addEventListener("click", () => {
    document.getElementById("s2-ai-explain").classList.toggle("hidden");
  });

  document.getElementById("s2-verify-btn").addEventListener("click", () => {
    const claim = document.getElementById("s2-claim-input").value.trim();
    const resBox = document.getElementById("s2-verify-result");
    if (!claim) return;
    resBox.innerHTML = `
      <span class="verified-badge">✓ Verificado por Dirección de Sostenibilidad</span>
      <p>Análisis sobre "<em>${claim}</em>": Recomendación validada y aplicable a hogares y oficinas en Lima sin gasto adicional.</p>
    `;
  });

  /* SEGMENTO 3: USUARIOS CON BAJA ALFABETIZACIÓN DIGITAL */
  const steps = [
    {
      q: "¿Cómo vienes normalmente a la universidad?",
      options: [
        { emoji: "🚌", label: "En bus o transporte público", trees: "3 árboles", bulbs: "20 focos ahorradores" },
        { emoji: "🚶", label: "Caminando o en bicicleta", trees: "5 árboles", bulbs: "35 focos ahorradores" },
        { emoji: "🚕", label: "En auto particular o taxi", trees: "1 árbol", bulbs: "8 focos ahorradores" }
      ]
    },
    {
      q: "¿Qué haces con las luces y equipos al salir de casa?",
      options: [
        { emoji: "🔌", label: "Apago todo y desconecto regletas", trees: "4 árboles", bulbs: "28 focos ahorradores" },
        { emoji: "💡", label: "Solo apago las luces", trees: "2 árboles", bulbs: "15 focos ahorradores" },
        { emoji: "📺", label: "Dejo equipos en espera", trees: "1 árbol", bulbs: "5 focos ahorradores" }
      ]
    },
    {
      q: "¿Cómo sueles tomar agua o bebidas en el campus?",
      options: [
        { emoji: "🥤", label: "Traigo mi propio termo o botella", trees: "4 árboles", bulbs: "25 focos ahorradores" },
        { emoji: "♻️", label: "Compro botella y la reciclo", trees: "2 árboles", bulbs: "12 focos ahorradores" },
        { emoji: "🗑️", label: "Uso vasos o botellas descartables", trees: "1 árbol", bulbs: "4 focos ahorradores" }
      ]
    }
  ];

  let currentStep = 0;

  function renderStep() {
    const step = steps[currentStep];
    document.getElementById("s3-step-label").textContent = `Paso ${currentStep + 1} de ${steps.length} • Sin límite de tiempo`;
    document.getElementById("s3-question-title").textContent = step.q;

    const container = document.querySelector(".big-options-pc");
    container.innerHTML = "";

    step.options.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "big-option-btn" + (idx === 0 ? " selected" : "");
      btn.innerHTML = `<span class="big-emoji">${opt.emoji}</span><span>${opt.label}</span>`;
      btn.addEventListener("click", () => {
        document.querySelectorAll(".big-option-btn").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        document.getElementById("s3-metaphor-text").innerHTML =
          `Elegir <strong>${opt.label}</strong> ayuda tanto como cuidar <strong>${opt.trees}</strong> al mes o mantener encendidos <strong>${opt.bulbs}</strong>.`;
        document.getElementById("s3-saved-badge").textContent = "✓ Respuesta guardada con éxito";
      });
      container.appendChild(btn);
    });

    const first = step.options[0];
    document.getElementById("s3-metaphor-text").innerHTML =
      `Elegir <strong>${first.label}</strong> ayuda tanto como cuidar <strong>${first.trees}</strong> al mes o mantener encendidos <strong>${first.bulbs}</strong>.`;
  }

  document.getElementById("s3-save-next-btn").addEventListener("click", () => {
    currentStep = (currentStep + 1) % steps.length;
    renderStep();
    document.getElementById("s3-saved-badge").textContent = "✓ Paso guardado correctamente";
  });

  document.getElementById("s3-prev-btn").addEventListener("click", () => {
    currentStep = (currentStep - 1 + steps.length) % steps.length;
    renderStep();
  });

  document.getElementById("s3-privacy-detail").addEventListener("click", () => {
    document.getElementById("s3-privacy-modal").classList.toggle("hidden");
  });

  document.getElementById("s3-clear-data").addEventListener("click", () => {
    currentStep = 0;
    renderStep();
    document.getElementById("s3-saved-badge").textContent = "🗑️ Tus datos han sido borrados";
  });

  document.getElementById("s3-voice-btn").addEventListener("click", () => {
    document.getElementById("s3-voice-confirm").classList.remove("hidden");
  });

  document.getElementById("s3-voice-yes").addEventListener("click", () => {
    document.getElementById("s3-voice-confirm").classList.add("hidden");
    document.getElementById("s3-saved-badge").textContent = "✓ Respuesta por voz confirmada y guardada";
  });

  document.getElementById("s3-voice-no").addEventListener("click", () => {
    document.getElementById("s3-voice-confirm").classList.add("hidden");
  });
});
