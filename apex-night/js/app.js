(() => {
  "use strict";

  const Data = window.ApexData;
  const $ = (id) => document.getElementById(id);
  const icons = {
    volume: "i-volume",
    muted: "i-volume-x"
  };

  const elements = {
    frame: $("gameFrame"),
    canvas: $("gameCanvas"),
    menu: $("menuScreen"),
    pause: $("pauseScreen"),
    result: $("resultScreen"),
    countdown: $("countdownOverlay"),
    countdownValue: $("countdownValue"),
    carOptions: $("carOptions"),
    carIndex: $("carIndex"),
    carTrait: $("carTrait"),
    bestHeader: $("bestScoreHeader"),
    menuBest: $("menuBestScore"),
    menuBestDistance: $("menuBestDistance"),
    score: $("scoreValue"),
    distance: $("distanceValue"),
    speed: $("speedValue"),
    speedArc: $("speedArc"),
    gear: $("gearValue"),
    nitroFill: $("nitroFill"),
    nitroPanel: document.querySelector(".nitro-panel"),
    nitroPercent: $("nitroPercent"),
    nitroTrack: $("nitroTrack"),
    boostLabel: $("boostLabel"),
    healthPips: $("healthPips"),
    comboReadout: $("comboReadout"),
    combo: $("comboValue"),
    stageName: $("stageName"),
    stageNumber: $("stageNumber"),
    eventToast: $("eventToast"),
    eventTitle: $("eventTitle"),
    eventSubtitle: $("eventSubtitle"),
    damageFlash: $("damageFlash"),
    boostFlash: $("boostFlash"),
    systemStatus: $("systemStatus"),
    pauseScore: $("pauseScore"),
    pauseDistance: $("pauseDistance"),
    resultScore: $("resultScore"),
    resultDistance: $("resultDistance"),
    resultOvertakes: $("resultOvertakes"),
    resultCombo: $("resultCombo"),
    resultNearMisses: $("resultNearMisses"),
    resultBest: $("resultBest"),
    resultTitle: $("resultTitle"),
    resultQuote: $("resultQuote"),
    newRecord: $("newRecordBadge"),
    soundIcon: $("soundIconUse"),
    soundBtn: $("soundBtn"),
    helpDialog: $("helpDialog")
  };

  function loadSave() {
    const fallback = { bestScore: 0, bestDistance: 0, selectedCar: "falcon", sound: true };
    try {
      const parsed = JSON.parse(localStorage.getItem(Data.SAVE_KEY));
      if (!parsed || typeof parsed !== "object") return fallback;
      const carExists = Data.CARS.some((car) => car.id === parsed.selectedCar);
      return {
        bestScore: Number.isFinite(parsed.bestScore) ? Math.max(0, Math.floor(parsed.bestScore)) : 0,
        bestDistance: Number.isFinite(parsed.bestDistance) ? Math.max(0, parsed.bestDistance) : 0,
        selectedCar: carExists ? parsed.selectedCar : "falcon",
        sound: typeof parsed.sound === "boolean" ? parsed.sound : true
      };
    } catch (error) {
      return fallback;
    }
  }

  const save = loadSave();
  const audio = new window.GameAudio(save.sound);
  let selectedCar = Data.CARS.find((car) => car.id === save.selectedCar) || Data.CARS[0];
  let toastTimer = 0;
  let countdownTimer = 0;
  let lastHudUpdate = 0;
  let wasBoosting = false;
  let helpOpenedPause = false;
  let latestStats = null;

  function persist() {
    try {
      localStorage.setItem(Data.SAVE_KEY, JSON.stringify(save));
    } catch (error) {
      // Storage can be unavailable in private mode; the race remains playable.
    }
  }

  function formatScore(value) {
    return Math.max(0, Math.floor(value)).toString().padStart(6, "0");
  }

  function formatDistance(value) {
    return Math.max(0, value).toFixed(2);
  }

  function formatNumber(value) {
    return Math.floor(value).toLocaleString("zh-CN");
  }

  function updateBestDisplays() {
    elements.bestHeader.textContent = formatScore(save.bestScore);
    elements.menuBest.textContent = formatScore(save.bestScore);
    elements.menuBestDistance.textContent = `最远 ${formatDistance(save.bestDistance)} KM`;
    elements.resultBest.textContent = formatScore(save.bestScore);
  }

  function carPreview(car) {
    return `
      <svg class="car-preview" viewBox="0 0 160 78" role="img" aria-label="${car.name}尾部示意图">
        <defs>
          <linearGradient id="body-${car.id}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="${car.color}"/>
            <stop offset=".55" stop-color="${car.color}"/>
            <stop offset="1" stop-color="${car.colorDark}"/>
          </linearGradient>
        </defs>
        <ellipse cx="80" cy="66" rx="61" ry="7" fill="#000" opacity=".35"/>
        <rect x="25" y="35" width="13" height="28" rx="3" fill="#030806"/>
        <rect x="122" y="35" width="13" height="28" rx="3" fill="#030806"/>
        <path d="M31 57 34 35q4-13 19-21h54q15 8 19 21l3 22-10 7H41Z" fill="url(#body-${car.id})"/>
        <path d="m52 31 8-15h40l8 15Z" fill="#0a1713"/>
        <path d="m59 28 5-9h32l5 9Z" fill="#29443b"/>
        <path d="M40 40h31v6H40zM89 40h31v6H89z" fill="#ff6552"/>
        <path d="M46 53h68v8H46z" fill="#0a110e"/>
        <path d="M66 55h28v5H66z" fill="#aab8ac"/>
        <path d="M39 34h82" stroke="#07100d" stroke-width="4"/>
      </svg>`;
  }

  function renderCarOptions() {
    elements.carOptions.innerHTML = Data.CARS.map((car) => `
      <button class="car-option${car.id === selectedCar.id ? " selected" : ""}" type="button" data-car="${car.id}" aria-pressed="${car.id === selectedCar.id}" aria-label="选择${car.name}，${car.trait}">
        <span class="car-option-top"><span>${car.number}</span><span class="car-no">${car.code.split(" ")[1]}</span></span>
        ${carPreview(car)}
        <strong class="car-name">${car.name}</strong>
        <span class="car-code">${car.code}</span>
        <span class="car-specs">
          <span class="car-spec"><span>极速</span><span class="car-spec-track"><i style="width:${car.spec.speed}%"></i></span></span>
          <span class="car-spec"><span>加速</span><span class="car-spec-track"><i style="width:${car.spec.accel}%"></i></span></span>
          <span class="car-spec"><span>操控</span><span class="car-spec-track"><i style="width:${car.spec.control}%"></i></span></span>
        </span>
      </button>
    `).join("");

    elements.carOptions.querySelectorAll("[data-car]").forEach((button) => {
      button.addEventListener("click", () => {
        const car = Data.CARS.find((item) => item.id === button.dataset.car);
        if (!car) return;
        selectedCar = car;
        save.selectedCar = car.id;
        persist();
        game.setCar(car);
        renderCarOptions();
        updateCarCaption();
        audio.play("click");
      });
    });
    updateCarCaption();
  }

  function updateCarCaption() {
    const index = Data.CARS.findIndex((car) => car.id === selectedCar.id) + 1;
    elements.carIndex.textContent = `${String(index).padStart(2, "0")} / ${String(Data.CARS.length).padStart(2, "0")}`;
    elements.carTrait.textContent = selectedCar.trait;
  }

  function updateSoundButton() {
    elements.soundIcon.setAttribute("href", save.sound ? icons.volume : icons.muted);
    elements.soundBtn.setAttribute("aria-label", save.sound ? "关闭声音" : "开启声音");
    elements.soundBtn.setAttribute("aria-pressed", String(save.sound));
    elements.soundBtn.title = save.sound ? "声音开关（M）" : "开启声音（M）";
  }

  function toggleSound() {
    save.sound = !save.sound;
    audio.setEnabled(save.sound);
    if (save.sound) {
      audio.unlock();
      audio.play("click");
    }
    persist();
    updateSoundButton();
  }

  function showToast(title, subtitle, tone = "overtake") {
    window.clearTimeout(toastTimer);
    elements.eventTitle.textContent = title;
    elements.eventSubtitle.textContent = subtitle;
    elements.eventToast.classList.toggle("danger", tone === "danger");
    elements.eventToast.classList.add("show");
    toastTimer = window.setTimeout(() => {
      elements.eventToast.classList.remove("show");
    }, tone === "danger" ? 1500 : 1150);
  }

  function restartAnimation(element, className) {
    element.classList.remove(className);
    void element.offsetWidth;
    element.classList.add(className);
  }

  function updateHud(stats, force = false) {
    const now = performance.now();
    if (!force && now - lastHudUpdate < 45) return;
    lastHudUpdate = now;
    latestStats = stats;

    elements.score.textContent = formatScore(stats.score);
    elements.distance.textContent = formatDistance(stats.distance);
    elements.speed.textContent = String(Math.round(stats.speed)).padStart(3, "0");
    elements.nitroPercent.textContent = `${Math.ceil(stats.nitro)}%`;
    elements.nitroFill.style.width = `${stats.nitro}%`;
    elements.nitroTrack.setAttribute("aria-valuenow", String(Math.round(stats.nitro)));
    elements.nitroPanel.classList.toggle("active", stats.boosting);
    elements.nitroPanel.classList.toggle("low", stats.nitro < 20);
    elements.boostLabel.classList.toggle("active", stats.boosting);

    const speedRatio = Math.min(1, stats.speed / 370);
    elements.speedArc.style.strokeDashoffset = String(330 - 330 * speedRatio);
    elements.gear.textContent = stats.speed < 2 ? "N" : String(Math.min(6, Math.floor(stats.speed / 55) + 1));

    const comboVisible = stats.combo > 1.05;
    elements.comboReadout.classList.toggle("visible", comboVisible);
    elements.combo.textContent = `×${stats.combo.toFixed(1)}`;

    const lostPips = 3 - stats.health;
    Array.from(elements.healthPips.children).forEach((pip, index) => {
      pip.classList.toggle("lost", index < lostPips);
    });
    elements.healthPips.classList.toggle("danger", stats.health === 1);
    elements.healthPips.setAttribute("aria-label", `车身耐久 ${stats.health} / 3`);

    const stageIndex = Data.STAGES.reduce((current, stage, index) => stats.distance >= stage.at ? index : current, 0);
    elements.stageName.textContent = Data.STAGES[stageIndex].name;
    elements.stageNumber.textContent = String(stageIndex + 1).padStart(2, "0");

    if (stats.boosting && !wasBoosting) restartAnimation(elements.boostFlash, "active");
    wasBoosting = stats.boosting;

    if (stats.offroad && stats.speed > 80) {
      elements.systemStatus.textContent = "路肩打滑";
      elements.frame.classList.add("offroad");
    } else if (stats.boosting) {
      elements.systemStatus.textContent = "氮气冲刺";
      elements.frame.classList.remove("offroad");
    } else if (stats.health === 1) {
      elements.systemStatus.textContent = "车身受损";
      elements.frame.classList.remove("offroad");
    } else {
      elements.systemStatus.textContent = "系统就绪";
      elements.frame.classList.remove("offroad");
    }
    document.querySelector(".system-status").classList.toggle("warning", stats.health === 1 || stats.offroad);
  }

  function setFrameState(state) {
    elements.frame.dataset.state = state;
  }

  function hideAllScreens() {
    elements.menu.hidden = true;
    elements.pause.hidden = true;
    elements.result.hidden = true;
    elements.countdown.hidden = true;
  }

  function showCountdown(value) {
    window.clearTimeout(countdownTimer);
    elements.countdown.hidden = false;
    elements.countdownValue.textContent = value === 0 ? "GO" : String(value);
    const label = elements.countdown.nextElementSibling;
    label.textContent = value === 0 ? "全速前进" : "准备出发";
    restartAnimation(elements.countdownValue, "countdown-pop");
    if (value === 0) {
      countdownTimer = window.setTimeout(() => {
        elements.countdown.hidden = true;
      }, 650);
    }
  }

  function startRace() {
    if (!["menu", "gameover", "paused"].includes(game.mode) && game.mode !== "countdown") return;
    window.clearTimeout(toastTimer);
    elements.eventToast.classList.remove("show");
    hideAllScreens();
    setFrameState("countdown");
    wasBoosting = false;
    game.setCar(selectedCar);
    game.startRace();
    showCountdown(3);
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }

  function showPause() {
    if (!latestStats) return;
    elements.pauseScore.textContent = formatNumber(latestStats.score);
    elements.pauseDistance.innerHTML = `${formatDistance(latestStats.distance)} <em>KM</em>`;
    elements.pause.hidden = false;
    elements.menu.hidden = true;
    elements.result.hidden = true;
    elements.countdown.hidden = true;
    setFrameState("paused");
    $("resumeBtn").focus({ preventScroll: true });
  }

  function pauseRace() {
    if (game.pause()) {
      showPause();
      audio.play("click");
    }
  }

  function resumeRace() {
    const mode = game.resume();
    if (!mode) return;
    elements.pause.hidden = true;
    setFrameState(mode);
    if (mode === "countdown") elements.countdown.hidden = false;
    audio.play("click");
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }

  function returnToMenu() {
    window.clearTimeout(countdownTimer);
    window.clearTimeout(toastTimer);
    if (game.mode !== "menu" && game.mode !== "gameover") {
      const stats = game.getStats();
      save.bestScore = Math.max(save.bestScore, Math.floor(stats.score));
      save.bestDistance = Math.max(save.bestDistance, stats.distance);
      persist();
    }
    game.quitToMenu();
    hideAllScreens();
    elements.menu.hidden = false;
    elements.eventToast.classList.remove("show");
    setFrameState("menu");
    updateBestDisplays();
    renderCarOptions();
    audio.setRacing(false);
    audio.play("click");
  }

  function finishRace(stats) {
    const isRecord = stats.score > save.bestScore;
    if (isRecord) save.bestScore = Math.floor(stats.score);
    save.bestDistance = Math.max(save.bestDistance, stats.distance);
    persist();
    updateBestDisplays();

    elements.resultScore.textContent = formatScore(stats.score);
    elements.resultDistance.innerHTML = `${formatDistance(stats.distance)} <em>KM</em>`;
    elements.resultOvertakes.textContent = formatNumber(stats.overtakes);
    elements.resultCombo.textContent = `×${stats.bestCombo.toFixed(1)}`;
    elements.resultNearMisses.textContent = formatNumber(stats.nearMisses);
    elements.newRecord.hidden = !isRecord;
    elements.resultTitle.textContent = stats.distance < 0.15 ? "引擎熄火" : "跑完这一程";
    elements.resultQuote.textContent = stats.nearMisses >= 5
      ? "你的走线足够刁钻。下一次，让极限来得更近一点。"
      : stats.health === 0
        ? "每一道刮痕，都是下一次走线的经验。"
        : "速度不是一切，活下来才能刷新纪录。";

    elements.result.hidden = false;
    elements.pause.hidden = true;
    elements.menu.hidden = true;
    elements.countdown.hidden = true;
    setFrameState("gameover");
    updateHud(stats, true);
    $("againBtn").focus({ preventScroll: true });
  }

  const game = new window.RacingGame(elements.canvas, selectedCar, audio, {
    onStats: updateHud,
    onCountdown: showCountdown,
    onEvent: showToast,
    onDamage: () => restartAnimation(elements.damageFlash, "active"),
    onFinish: finishRace
  });

  $("startBtn").addEventListener("click", startRace);
  $("resumeBtn").addEventListener("click", resumeRace);
  $("restartBtn").addEventListener("click", startRace);
  $("againBtn").addEventListener("click", startRace);
  $("quitBtn").addEventListener("click", returnToMenu);
  $("garageBtn").addEventListener("click", returnToMenu);
  $("pauseBtn").addEventListener("click", pauseRace);
  elements.soundBtn.addEventListener("click", toggleSound);

  function openHelp() {
    if (game.mode === "playing" || game.mode === "countdown") {
      helpOpenedPause = game.pause();
    }
    if (typeof elements.helpDialog.showModal === "function") {
      elements.helpDialog.showModal();
    } else {
      elements.helpDialog.setAttribute("open", "");
    }
    audio.play("click");
  }

  function closeHelp() {
    if (typeof elements.helpDialog.close === "function") elements.helpDialog.close();
    else elements.helpDialog.removeAttribute("open");
  }

  $("helpBtn").addEventListener("click", openHelp);
  $("helpCloseBtn").addEventListener("click", closeHelp);
  $("helpConfirmBtn").addEventListener("click", closeHelp);
  elements.helpDialog.addEventListener("click", (event) => {
    if (event.target === elements.helpDialog) closeHelp();
  });
  elements.helpDialog.addEventListener("close", () => {
    if (helpOpenedPause) {
      helpOpenedPause = false;
      showPause();
    }
  });

  const keyMap = {
    ArrowLeft: "left",
    KeyA: "left",
    ArrowRight: "right",
    KeyD: "right",
    ArrowUp: "throttle",
    KeyW: "throttle",
    ArrowDown: "brake",
    KeyS: "brake",
    Space: "nitro",
    ShiftLeft: "nitro",
    ShiftRight: "nitro"
  };

  function isFormControl(target) {
    return target instanceof HTMLElement && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
  }

  document.addEventListener("keydown", (event) => {
    if (isFormControl(event.target)) return;
    if (elements.helpDialog.open) return;

    const control = keyMap[event.code];
    if (control) {
      const focusedButton = event.target instanceof HTMLElement ? event.target.closest("button") : null;
      if (event.code === "Space" && game.mode !== "playing" && focusedButton) return;
      event.preventDefault();
      if (game.mode === "playing") game.setInput(control, true);
      return;
    }

    if (event.repeat) return;
    if (event.code === "KeyM") {
      toggleSound();
    } else if (event.code === "KeyP" || event.code === "Escape") {
      event.preventDefault();
      if (game.mode === "playing" || game.mode === "countdown") pauseRace();
      else if (game.mode === "paused") resumeRace();
    } else if (event.code === "Enter") {
      const focusedButton = event.target instanceof HTMLElement ? event.target.closest("button") : null;
      if (focusedButton) return;
      event.preventDefault();
      if (game.mode === "menu" || game.mode === "gameover") startRace();
      else if (game.mode === "paused") resumeRace();
    }
  });

  document.addEventListener("keyup", (event) => {
    const control = keyMap[event.code];
    if (control) {
      event.preventDefault();
      game.setInput(control, false);
    }
  });

  window.addEventListener("blur", () => {
    game.clearInput();
    if (game.mode === "playing" || game.mode === "countdown") pauseRace();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && (game.mode === "playing" || game.mode === "countdown")) pauseRace();
  });

  document.querySelectorAll("[data-control]").forEach((button) => {
    const control = button.dataset.control;
    const release = (event) => {
      if (button.hasPointerCapture?.(event.pointerId)) button.releasePointerCapture(event.pointerId);
      button.classList.remove("pressed");
      game.setInput(control, false);
    };

    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      button.setPointerCapture?.(event.pointerId);
      button.classList.add("pressed");
      game.setInput(control, true);
      if (game.mode === "playing" && control === "nitro") audio.unlock();
    });
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", () => {
      button.classList.remove("pressed");
      game.setInput(control, false);
    });
    button.addEventListener("contextmenu", (event) => event.preventDefault());
  });

  // Initial static UI; the canvas attract scene starts immediately.
  updateBestDisplays();
  updateSoundButton();
  renderCarOptions();
  setFrameState("menu");
  updateHud({
    score: 0,
    speed: 0,
    distance: 0,
    health: 3,
    nitro: 45,
    combo: 1,
    boosting: false,
    offroad: false
  }, true);
})();
