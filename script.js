
(() => {
  const $ = (id) => document.getElementById(id);

  const scenes = [
    "welcome",
    "letter-scene",
    "reading",
    "goodbye",
    "finale"
  ];

  function show(id) {
    scenes.forEach((scene) => {
      const element = $(scene);
      if (element) {
        element.classList.toggle("active", scene === id);
      }
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  // Остановка настоящей аудиозаписи
  const letterAudio = $("letterAudio");

  function stopLetterAudio() {
    if (letterAudio) {
      letterAudio.pause();
      letterAudio.currentTime = 0;
    }
  }

  // Первая сцена
  $("meet").addEventListener("click", () => {
    show("letter-scene");
    startChristmasMusic();
  });

  // Пароль
  $("unlock").addEventListener("click", unlock);

  $("password").addEventListener("keydown", (e) => {
    if (e.key === "Enter") unlock();
  });

  $("password").addEventListener("input", (e) => {
    e.target.value = e.target.value
      .replace(/\D/g, "")
      .slice(0, 4);

    $("error").textContent = "";
  });

  function unlock() {
    if ($("password").value !== "2025") {
      $("error").textContent =
        "Кажется, Дедушка Мороз не расслышал пароль. Попробуй ещё раз.";

      $("password").animate(
        [
          { transform: "translateX(0)" },
          { transform: "translateX(-5px)" },
          { transform: "translateX(5px)" },
          { transform: "translateX(0)" }
        ],
        { duration: 260 }
      );

      return;
    }

    $("unlock").disabled = true;
    $("envelope").classList.add("open");

    setTimeout(() => {
      show("reading");

      setTimeout(() => {
        $("paper").classList.add("visible");

        [...$("letterText").children].forEach((p, i) => {
          setTimeout(() => {
            p.classList.add("shown");
          }, 650 + i * 1050);
        });
      }, 350);
    }, 950);
  }

  // Настоящая запись письма WAV
  $("readAloud").addEventListener("click", async () => {
    if (!letterAudio) {
      $("voiceNote").textContent =
        "Аудиозапись не найдена.";
      return;
    }

    try {
      letterAudio.pause();
      letterAudio.currentTime = 0;

      await letterAudio.play();

      $("voiceNote").textContent =
        "Сейчас звучит настоящее письмо. ❤️";

      letterAudio.onended = () => {
        $("voiceNote").textContent =
          "Надеюсь, тебе понравилось. ❤️";
      };
    } catch (error) {
      console.error("Audio error:", error);

      $("voiceNote").textContent =
        "Не удалось запустить запись. Попробуй ещё раз.";
    }
  });

  // Тихая новогодняя музыка — колокольчики
  let musicContext = null;
  let musicStarted = false;

  function startChristmasMusic() {
    if (musicStarted) {
      if (musicContext?.state === "suspended") {
        musicContext.resume();
      }
      return;
    }

    try {
      const AudioContext =
        window.AudioContext || window.webkitAudioContext;

      if (!AudioContext) return;

      musicContext = new AudioContext();
      musicStarted = true;

      const notes = [
        659.25,
        783.99,
        987.77,
        783.99,
        659.25,
        587.33,
        659.25,
        783.99
      ];

      let index = 0;

      function bell() {
        if (!musicContext) return;

        if (musicContext.state === "suspended") {
          musicContext.resume().then(() => bell()).catch(console.error);
          return;
        }

        const oscillator = musicContext.createOscillator();
        const gain = musicContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value =
          notes[index % notes.length];

        gain.gain.setValueAtTime(
          0.0001,
          musicContext.currentTime
        );

        gain.gain.exponentialRampToValueAtTime(
          0.035,
          musicContext.currentTime + 0.04
        );

        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          musicContext.currentTime + 1.8
        );

        oscillator.connect(gain);
        gain.connect(musicContext.destination);

        oscillator.start();
        oscillator.stop(musicContext.currentTime + 1.9);

        index++;

        setTimeout(bell, 1250);
      }

      bell();

    } catch (error) {
      console.error("Music unavailable:", error);
    }
  }

  // Сани с оленями пролетают вдали
  const sleigh = document.querySelector(".distant-sleigh");

  function flySleigh() {
    if (!sleigh) return;

    sleigh.classList.remove("fly");

    void sleigh.offsetWidth;

    sleigh.classList.add("fly");

    setTimeout(
      flySleigh,
      28000 + Math.random() * 15000
    );
  }

  if (sleigh) {
    setTimeout(flySleigh, 7000);
  }

  // Продолжение после чтения письма
  $("continue").addEventListener("click", () => {
    stopLetterAudio();

    show("goodbye");

    setTimeout(() => {
      $("hoho").animate(
        [
          {
            opacity: 1,
            transform: "scale(1)"
          },
          {
            opacity: 0,
            transform: "scale(1.12)"
          }
        ],
        {
          duration: 1900,
          fill: "forwards"
        }
      );

      $("goodbye").animate(
        [
          { opacity: 1 },
          { opacity: 0 }
        ],
        {
          duration: 2100,
          delay: 1500,
          fill: "forwards"
        }
      );

      setTimeout(() => {
        show("finale");

        setTimeout(() => {
          $("lights").classList.add("on");
        }, 250);

      }, 2600);

    }, 1200);
  });

  // Кнопка «Нет»
  const no = $("no");
  let noCount = 0;

  no.addEventListener("click", () => {
    noCount++;

    $("noMessage").textContent =
      noCount === 1
        ? "Ага, конечно!"
        : [
            "Ну уж нет 😏",
            "Не-а, не получится!",
            "Кажется, кнопка всё решила за тебя 😌"
          ][Math.min(noCount - 2, 2)];

    const area = $(".choices");

    const maxX = Math.max(
      0,
      area.clientWidth - no.offsetWidth
    );

    const x = Math.random() * maxX;

    no.style.position = "absolute";
    no.style.left = x + "px";
    no.style.top = noCount % 2 ? "-8px" : "9px";
  });

  // Кнопка «Да»
  $("yes").addEventListener("click", () => {
    $("yes").disabled = true;
    no.style.display = "none";

    $("noMessage").textContent = "";

    $("loadingWrap").classList.add("show");

    let value = 0;

    const duration = 7000;
    const start = performance.now();

    function tick(now) {
      value = Math.min(
        100,
        Math.round((now - start) / duration * 100)
      );

      $("progress").style.width = value + "%";
      $("percent").textContent = value + "%";

      if (value < 100) {
        requestAnimationFrame(tick);
      } else {
        $("loadingWrap").classList.remove("show");
        $("accepted").classList.add("show");

        stopLetterAudio();
      }
    }

    requestAnimationFrame(tick);
  });

  // Снег
  const canvas = $("snow");
  const ctx = canvas.getContext("2d");

  let w = 0;
  let h = 0;
  let flakes = [];

  function resize() {
    const dpr = Math.min(
      window.devicePixelRatio || 1,
      2
    );

    w = window.innerWidth;
    h = window.innerHeight;

    canvas.width = w * dpr;
    canvas.height = h * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    flakes = Array.from({
      length: Math.min(
        85,
        Math.max(35, Math.floor(w / 5))
      )
    }).map(() => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.7 + Math.random() * 2.1,
      speed: 0.12 + Math.random() * 0.38,
      drift: (Math.random() - 0.5) * 0.22,
      phase: Math.random() * Math.PI * 2,
      rate: 0.004 + Math.random() * 0.009
    }));
  }

  function snow() {
    ctx.clearRect(0, 0, w, h);

    flakes.forEach((f) => {
      f.y += f.speed;
      f.x += f.drift;
      f.phase += f.rate;

      if (f.y > h + 5) {
        f.y = -5;
        f.x = Math.random() * w;
      }

      if (f.x > w + 5) f.x = -5;
      if (f.x < -5) f.x = w + 5;

      const alpha =
        0.12 + (0.5 + 0.5 * Math.sin(f.phase)) * 0.52;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);

      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.fill();
    });

    requestAnimationFrame(snow);
  }

  window.addEventListener("resize", resize, {
    passive: true
  });

  resize();
  snow();

})();
