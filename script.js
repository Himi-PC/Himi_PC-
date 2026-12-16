// Навигация и иллюстрация голосовых команд на сайте Himi PC.
(() => {
  const menuButton = document.getElementById("menuBtn");
  const nav = document.getElementById("nav");
  if (menuButton && nav) {
    const setMenu = open => {
      nav.classList.toggle("open", open);
      menuButton.setAttribute("aria-expanded", String(open));
    };
    document.documentElement.classList.add("menu-ready");
    menuButton.addEventListener("click", () => {
      setMenu(menuButton.getAttribute("aria-expanded") === "false");
    });
    nav.addEventListener("click", event => {
      if (event.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        menuButton.focus();
      }
    });
    window.matchMedia("(max-width: 820px)").addEventListener("change", () => setMenu(false));
  }

  const messages = document.getElementById("scenario-messages");
  if (messages) {
    const openMessages = () => {
      if (location.hash === "#scenario-messages") messages.open = true;
    };
    document.querySelectorAll('a[href="#scenario-messages"]').forEach(link => {
      link.addEventListener("click", () => { messages.open = true; });
    });
    window.addEventListener("hashchange", openMessages);
    openMessages();
  }

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    const reveal = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.remove("pending");
        reveal.unobserve(target);
      }
    }, { rootMargin: "0px 0px -24px 0px" });
    for (const element of document.querySelectorAll(".reveal")) {
      if (element.getBoundingClientRect().top <= window.innerHeight) continue;
      element.classList.add("pending");
      reveal.observe(element);
    }
  }

  const hologram = document.querySelector(".voice-visual");
  if (hologram && "IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      hologram.classList.toggle("in-view", entry.isIntersecting);
    }).observe(hologram);
  }

  const chat = document.getElementById("chat");
  const input = document.getElementById("awInput");
  const status = document.getElementById("awStatus");
  const statusText = document.getElementById("awStatusText");
  const toggle = document.getElementById("demoToggle");
  if (!chat || !input || !status || !statusText || !toggle || !("IntersectionObserver" in window)) return;

  const appWindow = chat.closest(".app-window");
  const placeholder = input.textContent;
  const MAX_MESSAGES = 4;
  const dialog = [
    ["Хими, запусти дедлок", "Запускаю Deadlock."],
    ["Хими, таймер на 5 минут", "Таймер на 5 мин. запущен."],
    ["Хими, глуши донаты в играх", "Буду глушить донаты, пока идёт игра."],
    ["Хими, сделай клип", "Клип готов, ссылка в буфере обмена."],
    ["Хими, включи фильм Брат", "Включаю «Брат». Полный экран — «Хими, на весь экран»."],
    ["Хими, что такое чёрная дыра?", "Область, где гравитация так сильна, что даже свет не может её покинуть."],
    ["Хими, сколько осталось?", "Осталось 3 мин. 12 сек."],
  ];
  const add = (who, text) => {
    // Как в чате Хими: подпись «Хими» с огоньком над её ответом, свои реплики — справа
    const el = document.createElement("div");
    el.className = `msg ${who}`;
    if (who === "himi") {
      const i = document.createElement("i");
      i.textContent = "Хими";
      el.appendChild(i);
    }
    const p = document.createElement("p");
    p.textContent = text;
    el.appendChild(p);
    chat.appendChild(el);
    while (chat.children.length > MAX_MESSAGES) chat.firstElementChild.remove();
  };

  function* play() {
    yield 1200;
    for (let index = 2; ; index = (index + 1) % dialog.length) {
      const [question, answer] = dialog[index];
      input.className = "aw-typing";
      input.textContent = "";
      for (const letter of question) {
        input.textContent += letter;
        yield 34;
      }
      status.classList.add("busy");
      statusText.textContent = "Распознаю…";
      yield 390;
      input.className = "aw-placeholder";
      input.textContent = placeholder;
      add("user", question);
      yield 520;
      status.classList.remove("busy");
      statusText.textContent = "Слушаю";
      add("himi", answer);
      yield 2500;
    }
  }

  const animation = play();
  let onScreen = false;
  let paused = false;
  let timer;
  let delay = animation.next().value;
  const syncPlayback = () => {
    toggle.hidden = reducedMotion.matches;
    const playing = onScreen && !document.hidden && !paused && !reducedMotion.matches;
    appWindow.classList.toggle("playing", playing);
    if (!playing) {
      clearTimeout(timer);
      timer = undefined;
    } else if (timer === undefined) {
      timer = setTimeout(() => {
        timer = undefined;
        delay = animation.next().value;
        syncPlayback();
      }, delay);
    }
  };

  toggle.addEventListener("click", () => {
    paused = !paused;
    toggle.textContent = paused ? "Продолжить" : "Пауза";
    syncPlayback();
  });
  document.addEventListener("visibilitychange", syncPlayback);
  reducedMotion.addEventListener("change", syncPlayback);
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    syncPlayback();
  }).observe(appWindow);
  syncPlayback();
})();
