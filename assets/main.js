const FALLBACK_CONFIG = {
  settings: {
    photosRoot: "fotos",
    defaultEnvironment: "escritorio",
    heroFile: "fotos/escritorio/escritorio-04.jpeg",
    aboutFile: "fotos/escritorio/escritorio-05.jpeg",
    autoplayMilliseconds: 5000,
    whatsappNumber: "5548999999999",
    whatsappMessage:
      "Olá! Vi o site da MFEL e gostaria de solicitar um orçamento para móveis planejados.",
  },

  environments: [
    {
      slug: "adega",
      title: "Adega",
      description:
        "Projetos personalizados que organizam, conservam e valorizam cada garrafa, integrando a adega ao restante do ambiente com acabamento preciso e presença visual.",
      enabled: true,
      files: ["adega-04.jpeg"],
    },

    {
      slug: "armario",
      title: "Armário",
      description:
        "Soluções planejadas para ampliar a organização, aproveitar melhor cada medida disponível e criar uma composição coerente com a rotina e o estilo do ambiente.",
      enabled: true,
      files: [
        "armario-01.jpeg",
        "armario-02.jpeg",
        "armario-03.jpeg",
        "armario-04.jpeg",
        "armario-05.jpeg",
        "armario-06.jpeg",
      ],
    },

    {
      slug: "banheiro",
      title: "Banheiro",
      description:
        "Marcenaria funcional e resistente, desenvolvida para otimizar espaços compactos, organizar os itens de uso diário e manter leveza nos acabamentos.",
      enabled: true,
      files: ["banheiro-01.jpeg"],
    },

    {
      slug: "cozinha",
      title: "Cozinha",
      description:
        "Projetos que equilibram circulação, armazenamento e ergonomia, deixando utensílios e equipamentos bem distribuídos sem abrir mão de uma composição elegante.",
      enabled: true,
      files: [
        "cozinha-01.jpeg",
        "cozinha-02.jpeg",
      ],
    },

    {
      slug: "escritorio",
      title: "Escritório",
      description:
        "Ambientes pensados para produtividade, atendimento e organização, com soluções sob medida que estruturam o espaço e reforçam sua identidade profissional.",
      enabled: true,
      files: Array.from(
        { length: 20 },
        (_, index) =>
          `escritorio-${String(index + 1).padStart(2, "0")}.jpeg`,
      ),
    },

    {
      slug: "recepcao",
      title: "Recepção",
      description:
        "Projetos comerciais que qualificam a primeira impressão, organizam o atendimento e traduzem a identidade do negócio por meio da marcenaria e dos detalhes.",
      enabled: true,
      files: ["recepcao-01.jpeg"],
    },
  ],
};

const elements = {
  filters: document.querySelector("#filters"),
  status: document.querySelector("#portfolio-status"),

  gallery: document.querySelector("#gallery"),
  stage: document.querySelector("#gallery-stage"),
  track: document.querySelector("#gallery-track"),
  thumbnails: document.querySelector("#gallery-thumbnails"),

  previous: document.querySelector("#gallery-prev"),
  next: document.querySelector("#gallery-next"),

  current: document.querySelector("#gallery-current"),
  total: document.querySelector("#gallery-total"),
  category: document.querySelector("#gallery-category"),

  progress: document.querySelector("#gallery-progress-bar"),
  playToggle: document.querySelector("#gallery-play-toggle"),

  environmentNumber: document.querySelector("#environment-number"),
  environmentTitle: document.querySelector("#environment-title"),
  environmentDescription: document.querySelector(
    "#environment-description",
  ),
  environmentCount: document.querySelector(
    "#environment-image-count",
  ),

  heroMedia: document.querySelector(".hero-media"),
  heroTotal: document.querySelector("#hero-total"),
  aboutImage: document.querySelector("#about-image"),
};

let config = FALLBACK_CONFIG;
let environments = [];
let activeEnvironment = null;
let activeSlide = 0;

let autoplayTimer = null;
let autoplayStartedAt = 0;
let autoplayAnimationFrame = null;
let autoplayEnabled = true;

let pointerStartX = null;

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function normalizePath(value = "") {
  return String(value)
    .replace(/\\/g, "/")
    .replace(/^\/+/, "")
    .replace(/\/+$/, "");
}

function imagePath(environment, file) {
  const normalizedFile = normalizePath(file);

  if (normalizedFile.includes("/")) {
    return normalizedFile;
  }

  const root = normalizePath(
    config.settings?.photosRoot || "fotos",
  );

  return `${root}/${normalizePath(
    environment.slug,
  )}/${normalizedFile}`;
}

async function loadConfig() {
  try {
    const configUrl = new URL(
      "projects.json",
      document.baseURI,
    );

    const response = await fetch(configUrl, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const loaded = await response.json();

    if (!Array.isArray(loaded.environments)) {
      throw new Error("projects.json inválido");
    }

    return loaded;
  } catch (error) {
    console.warn(
      "Não foi possível carregar projects.json. Usando a configuração interna do main.js.",
      error,
    );

    return FALLBACK_CONFIG;
  }
}

function prepareEnvironments() {
  environments = config.environments
    .filter(
      (environment) =>
        environment.enabled !== false,
    )
    .map((environment, index) => {
      const files = Array.isArray(
        environment.files,
      )
        ? environment.files
        : [];

      return {
        ...environment,
        number: index + 1,
        images: files.map((file) =>
          imagePath(environment, file),
        ),
      };
    })
    .filter(
      (environment) =>
        environment.images.length > 0,
    );
}

function renderFilters() {
  if (!elements.filters) {
    return;
  }

  elements.filters.innerHTML = environments
    .map((environment) => {
      const active =
        activeEnvironment?.slug ===
        environment.slug;

      return `
        <button
          type="button"
          class="${active ? "active" : ""}"
          data-environment="${escapeHtml(environment.slug)}"
          aria-pressed="${active ? "true" : "false"}"
        >
          ${escapeHtml(environment.title)}
        </button>
      `;
    })
    .join("");
}

function renderEnvironmentSummary() {
  if (!activeEnvironment) {
    return;
  }

  if (elements.environmentNumber) {
    elements.environmentNumber.textContent =
      String(activeEnvironment.number).padStart(2, "0");
  }

  if (elements.environmentTitle) {
    elements.environmentTitle.textContent =
      activeEnvironment.title;
  }

  if (elements.environmentDescription) {
    elements.environmentDescription.textContent =
      activeEnvironment.description ||
      "Projeto planejado sob medida.";
  }

  if (elements.environmentCount) {
    elements.environmentCount.textContent =
      String(activeEnvironment.images.length).padStart(2, "0");
  }

  if (elements.category) {
    elements.category.textContent =
      activeEnvironment.title;
  }
}

function renderGallery() {
  if (
    !activeEnvironment ||
    !activeEnvironment.images.length
  ) {
    if (elements.status) {
      elements.status.hidden = false;
      elements.status.textContent =
        "Nenhuma foto foi encontrada para este ambiente.";
    }

    if (elements.gallery) {
      elements.gallery.hidden = true;
    }

    stopAutoplay();

    return;
  }

  if (elements.status) {
    elements.status.hidden = true;
  }

  if (elements.gallery) {
    elements.gallery.hidden = false;
  }

  if (!elements.track || !elements.thumbnails) {
    console.error(
      "A estrutura da galeria não foi encontrada no index.html.",
    );

    return;
  }

  elements.track.innerHTML =
    activeEnvironment.images
      .map((image, index) => {
        const encodedImage = encodeURI(image);

        return `
          <figure
            class="gallery-slide"
            data-slide="${index}"
            aria-hidden="${index === activeSlide ? "false" : "true"}"
          >
            <div
              class="gallery-backdrop"
              style="background-image: url('${encodedImage}')"
              aria-hidden="true"
            ></div>

            <img
              src="${encodedImage}"
              alt="Projeto de ${escapeHtml(activeEnvironment.title)}"
              ${index > 1 ? 'loading="lazy"' : ""}
              draggable="false"
            />
          </figure>
        `;
      })
      .join("");

  elements.thumbnails.innerHTML =
    activeEnvironment.images
      .map((image, index) => {
        const encodedImage = encodeURI(image);
        const active = index === activeSlide;

        return `
          <button
            type="button"
            class="gallery-thumbnail ${active ? "active" : ""}"
            data-slide="${index}"
            aria-label="Abrir foto ${index + 1} de ${activeEnvironment.images.length}"
            aria-current="${active ? "true" : "false"}"
          >
            <img
              src="${encodedImage}"
              alt=""
              loading="lazy"
              draggable="false"
            />

            <span>
              ${String(index + 1).padStart(2, "0")}
            </span>
          </button>
        `;
      })
      .join("");

  updateGallery(false);
  restartAutoplay();
}

function updateGallery(animate = true) {
  if (
    !activeEnvironment ||
    !activeEnvironment.images.length ||
    !elements.track
  ) {
    return;
  }

  const total = activeEnvironment.images.length;

  activeSlide =
    ((activeSlide % total) + total) % total;

  elements.track.classList.toggle(
    "without-transition",
    !animate,
  );

  elements.track.style.transform =
    `translate3d(-${activeSlide * 100}%, 0, 0)`;

  if (!animate) {
    requestAnimationFrame(() => {
      elements.track.classList.remove(
        "without-transition",
      );
    });
  }

  elements.track
    .querySelectorAll(".gallery-slide")
    .forEach((slide, index) => {
      slide.setAttribute(
        "aria-hidden",
        String(index !== activeSlide),
      );
    });

  elements.thumbnails
    ?.querySelectorAll(".gallery-thumbnail")
    .forEach((thumbnail, index) => {
      const active = index === activeSlide;

      thumbnail.classList.toggle(
        "active",
        active,
      );

      thumbnail.setAttribute(
        "aria-current",
        String(active),
      );
    });

  const activeThumbnail =
    elements.thumbnails?.querySelector(
      `[data-slide="${activeSlide}"]`,
    );

  activeThumbnail?.scrollIntoView({
    behavior: animate ? "smooth" : "auto",
    block: "nearest",
    inline: "center",
  });

  if (elements.current) {
    elements.current.textContent =
      String(activeSlide + 1).padStart(2, "0");
  }

  if (elements.total) {
    elements.total.textContent =
      String(total).padStart(2, "0");
  }

  if (elements.previous) {
    elements.previous.disabled =
      total <= 1;
  }

  if (elements.next) {
    elements.next.disabled =
      total <= 1;
  }
}

function selectEnvironment(slug) {
  const selected = environments.find(
    (environment) =>
      environment.slug === slug,
  );

  if (!selected) {
    return;
  }

  activeEnvironment = selected;
  activeSlide = 0;

  renderFilters();
  renderEnvironmentSummary();
  renderGallery();
}

function moveGallery(
  direction,
  manual = true,
) {
  if (
    !activeEnvironment ||
    activeEnvironment.images.length <= 1
  ) {
    return;
  }

  activeSlide += direction;

  updateGallery(true);

  if (manual) {
    restartAutoplay();
  }
}

function goToSlide(index) {
  if (
    !Number.isInteger(index) ||
    !activeEnvironment
  ) {
    return;
  }

  activeSlide = index;

  updateGallery(true);
  restartAutoplay();
}

function autoplayDuration() {
  const configured = Number(
    config.settings?.autoplayMilliseconds,
  );

  if (
    Number.isFinite(configured) &&
    configured >= 2500
  ) {
    return configured;
  }

  return 5000;
}

function updateProgress() {
  if (
    !autoplayEnabled ||
    !autoplayStartedAt ||
    !elements.progress
  ) {
    if (elements.progress) {
      elements.progress.style.transform =
        "scaleX(0)";
    }

    return;
  }

  const elapsed =
    performance.now() - autoplayStartedAt;

  const progress = Math.min(
    elapsed / autoplayDuration(),
    1,
  );

  elements.progress.style.transform =
    `scaleX(${progress})`;

  if (progress < 1) {
    autoplayAnimationFrame =
      requestAnimationFrame(updateProgress);
  }
}

function startAutoplay() {
  stopAutoplay(false);

  if (
    !autoplayEnabled ||
    !activeEnvironment ||
    activeEnvironment.images.length <= 1 ||
    document.hidden
  ) {
    if (elements.progress) {
      elements.progress.style.transform =
        "scaleX(0)";
    }

    return;
  }

  autoplayStartedAt = performance.now();

  if (elements.progress) {
    elements.progress.style.transform =
      "scaleX(0)";
  }

  autoplayAnimationFrame =
    requestAnimationFrame(updateProgress);

  autoplayTimer = window.setTimeout(() => {
    moveGallery(1, false);
    startAutoplay();
  }, autoplayDuration());
}

function stopAutoplay(
  resetProgress = true,
) {
  if (autoplayTimer) {
    window.clearTimeout(autoplayTimer);
  }

  if (autoplayAnimationFrame) {
    cancelAnimationFrame(
      autoplayAnimationFrame,
    );
  }

  autoplayTimer = null;
  autoplayAnimationFrame = null;
  autoplayStartedAt = 0;

  if (
    resetProgress &&
    elements.progress
  ) {
    elements.progress.style.transform =
      "scaleX(0)";
  }
}

function restartAutoplay() {
  stopAutoplay();
  startAutoplay();
}

function toggleAutoplay() {
  autoplayEnabled = !autoplayEnabled;

  if (elements.playToggle) {
    elements.playToggle.classList.toggle(
      "is-paused",
      !autoplayEnabled,
    );

    const label = autoplayEnabled
      ? "Pausar apresentação automática"
      : "Continuar apresentação automática";

    elements.playToggle.setAttribute(
      "aria-label",
      label,
    );

    elements.playToggle.setAttribute(
      "title",
      label,
    );
  }

  if (autoplayEnabled) {
    startAutoplay();
  } else {
    stopAutoplay();
  }
}

function applyPageImages() {
  const hero =
    config.settings?.heroFile ||
    "fotos/escritorio/escritorio-04.jpeg";

  const about =
    config.settings?.aboutFile ||
    "fotos/escritorio/escritorio-05.jpeg";

  if (elements.heroMedia) {
    elements.heroMedia.style.backgroundImage =
      `url("${encodeURI(hero)}")`;
  }

  if (elements.aboutImage) {
    elements.aboutImage.src = about;
  }

  if (elements.heroTotal) {
    elements.heroTotal.textContent =
      String(environments.length).padStart(2, "0");
  }
}

function configureWhatsApp() {
  const number = String(
    config.settings?.whatsappNumber || "",
  ).replace(/\D/g, "");

  const text = encodeURIComponent(
    config.settings?.whatsappMessage ||
      "Olá! Gostaria de solicitar um orçamento para móveis planejados.",
  );

  document
    .querySelectorAll(".whatsapp-link")
    .forEach((link) => {
      link.href = number
        ? `https://wa.me/${number}?text=${text}`
        : "#contato";

      if (number) {
        link.target = "_blank";
        link.rel = "noreferrer";
      }
    });
}

function configureGalleryEvents() {
  elements.filters?.addEventListener(
    "click",
    (event) => {
      const button =
        event.target.closest(
          "button[data-environment]",
        );

      if (!button) {
        return;
      }

      selectEnvironment(
        button.dataset.environment,
      );
    },
  );

  elements.previous?.addEventListener(
    "click",
    () => {
      moveGallery(-1);
    },
  );

  elements.next?.addEventListener(
    "click",
    () => {
      moveGallery(1);
    },
  );

  elements.playToggle?.addEventListener(
    "click",
    toggleAutoplay,
  );

  elements.thumbnails?.addEventListener(
    "click",
    (event) => {
      const button =
        event.target.closest(
          "button[data-slide]",
        );

      if (!button) {
        return;
      }

      goToSlide(
        Number(button.dataset.slide),
      );
    },
  );

  elements.gallery?.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        moveGallery(-1);
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        moveGallery(1);
      }
    },
  );

  elements.stage?.addEventListener(
    "pointerdown",
    (event) => {
      if (event.target.closest("button")) {
        return;
      }

      if (
        event.pointerType === "mouse" &&
        event.button !== 0
      ) {
        return;
      }

      pointerStartX = event.clientX;

      elements.stage.setPointerCapture?.(
        event.pointerId,
      );
    },
  );

  elements.stage?.addEventListener(
    "pointerup",
    (event) => {
      if (pointerStartX === null) {
        return;
      }

      const distance =
        event.clientX - pointerStartX;

      pointerStartX = null;

      if (Math.abs(distance) < 55) {
        return;
      }

      moveGallery(
        distance < 0 ? 1 : -1,
      );
    },
  );

  elements.stage?.addEventListener(
    "pointercancel",
    () => {
      pointerStartX = null;
    },
  );

  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden) {
        stopAutoplay(false);
      } else {
        startAutoplay();
      }
    },
  );
}

function configureMobileMenu() {
  const menuButton =
    document.querySelector(".menu-toggle");

  const navigation =
    document.querySelector("nav");

  if (
    !menuButton ||
    !navigation
  ) {
    return;
  }

  menuButton.addEventListener(
    "click",
    () => {
      const open =
        navigation.classList.toggle(
          "is-open",
        );

      menuButton.classList.toggle(
        "is-open",
        open,
      );

      menuButton.setAttribute(
        "aria-expanded",
        String(open),
      );
    },
  );

  navigation
    .querySelectorAll("a")
    .forEach((link) => {
      link.addEventListener(
        "click",
        () => {
          navigation.classList.remove(
            "is-open",
          );

          menuButton.classList.remove(
            "is-open",
          );

          menuButton.setAttribute(
            "aria-expanded",
            "false",
          );
        },
      );
    });
}

async function initialize() {
  config = await loadConfig();

  prepareEnvironments();
  applyPageImages();
  configureWhatsApp();
  configureMobileMenu();
  configureGalleryEvents();

  const defaultEnvironment =
    config.settings?.defaultEnvironment;

  const initial =
    environments.find(
      (environment) =>
        environment.slug ===
        defaultEnvironment,
    ) || environments[0];

  if (!initial) {
    if (elements.status) {
      elements.status.hidden = false;
      elements.status.textContent =
        "Nenhuma imagem foi configurada no projects.json.";
    }

    return;
  }

  selectEnvironment(initial.slug);
}

initialize();