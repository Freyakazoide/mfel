const DEFAULT_CONFIG = {
  settings: {
    photosRoot: "fotos",
    defaultEnvironment: "escritorio",
    heroFile: "fotos/escritorio/escritorio-04.jpeg",
    aboutFile: "fotos/escritorio/escritorio-05.jpeg",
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
      files: [
        "escritorio-01.jpeg",
        "escritorio-02.jpeg",
        "escritorio-03.jpeg",
        "escritorio-04.jpeg",
        "escritorio-05.jpeg",
        "escritorio-06.jpeg",
        "escritorio-07.jpeg",
        "escritorio-08.jpeg",
        "escritorio-09.jpeg",
        "escritorio-10.jpeg",
        "escritorio-11.jpeg",
        "escritorio-12.jpeg",
        "escritorio-13.jpeg",
        "escritorio-14.jpeg",
        "escritorio-15.jpeg",
        "escritorio-16.jpeg",
        "escritorio-17.jpeg",
        "escritorio-18.jpeg",
        "escritorio-19.jpeg",
        "escritorio-20.jpeg",
      ],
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

const CONFIG_URL = new URL(
  "projects.json",
  document.baseURI,
).href;

const filters =
  document.querySelector("#filters");

const portfolioStatus =
  document.querySelector("#portfolio-status");

const heroMedia =
  document.querySelector(".hero-media");

const heroTotal =
  document.querySelector("#hero-total");

const aboutImage =
  document.querySelector("#about-image");

const carousel =
  document.querySelector("#project-carousel");

const carouselTrack =
  document.querySelector("#carousel-track");

const carouselThumbnails =
  document.querySelector("#carousel-thumbnails");

const carouselPrev =
  document.querySelector("#carousel-prev");

const carouselNext =
  document.querySelector("#carousel-next");

const carouselCurrent =
  document.querySelector("#carousel-current");

const carouselTotal =
  document.querySelector("#carousel-total");

const selectedEnvironmentNumber =
  document.querySelector(
    "#selected-environment-number",
  );

const selectedEnvironmentTitle =
  document.querySelector(
    "#selected-environment-title",
  );

const selectedEnvironmentDescription =
  document.querySelector(
    "#selected-environment-description",
  );

const selectedEnvironmentCount =
  document.querySelector(
    "#selected-environment-count",
  );

let config = DEFAULT_CONFIG;
let environments = [];
let activeEnvironment = null;
let activeSlide = 0;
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

function photoPath(environment, file) {
  const normalizedFile =
    normalizePath(file);

  if (normalizedFile.includes("/")) {
    return normalizedFile;
  }

  const photosRoot = normalizePath(
    config.settings?.photosRoot || "fotos",
  );

  return `${photosRoot}/${normalizePath(
    environment.slug,
  )}/${normalizedFile}`;
}

async function loadConfig() {
  try {
    const response = await fetch(
      CONFIG_URL,
      {
        cache: "no-store",
      },
    );

    if (!response.ok) {
      throw new Error(
        `Erro HTTP ${response.status}`,
      );
    }

    const loaded =
      await response.json();

    if (
      !Array.isArray(
        loaded.environments,
      )
    ) {
      throw new Error(
        "projects.json inválido",
      );
    }

    return loaded;
  } catch (error) {
    console.warn(
      "Não foi possível carregar projects.json. Usando a configuração interna do main.js.",
      error,
    );

    return DEFAULT_CONFIG;
  }
}

function prepareEnvironments() {
  environments = config.environments
    .filter(
      (environment) =>
        environment.enabled !== false,
    )
    .map((environment, index) => ({
      ...environment,

      number: index + 1,

      images: (
        Array.isArray(environment.files)
          ? environment.files
          : []
      ).map((file) =>
        photoPath(environment, file),
      ),
    }))
    .filter(
      (environment) =>
        environment.images.length > 0,
    );
}

function renderFilters() {
  filters.innerHTML = environments
    .map((environment) => {
      const active =
        activeEnvironment?.slug ===
        environment.slug;

      return `
        <button
          type="button"
          class="${active ? "active" : ""}"
          data-environment="${escapeHtml(
            environment.slug,
          )}"
        >
          ${escapeHtml(environment.title)}
        </button>
      `;
    })
    .join("");
}

function renderEnvironmentDescription() {
  if (!activeEnvironment) {
    return;
  }

  selectedEnvironmentNumber.textContent =
    String(
      activeEnvironment.number,
    ).padStart(2, "0");

  selectedEnvironmentTitle.textContent =
    activeEnvironment.title;

  selectedEnvironmentDescription.textContent =
    activeEnvironment.description ||
    "Projeto planejado sob medida.";

  selectedEnvironmentCount.textContent =
    String(
      activeEnvironment.images.length,
    ).padStart(2, "0");
}

function renderCarousel() {
  if (!activeEnvironment) {
    portfolioStatus.hidden = false;

    portfolioStatus.textContent =
      "Nenhuma imagem foi encontrada no portfólio.";

    carousel.hidden = true;
    return;
  }

  portfolioStatus.hidden = true;
  carousel.hidden = false;

  carouselTrack.innerHTML =
    activeEnvironment.images
      .map((image, index) => {
        const lazy =
          index > 1
            ? 'loading="lazy"'
            : "";

        return `
          <div
            class="carousel-slide"
            aria-hidden="${
              index === activeSlide
                ? "false"
                : "true"
            }"
          >
            <img
              src="${encodeURI(image)}"
              alt="Projeto de ${escapeHtml(
                activeEnvironment.title,
              )}"
              ${lazy}
            />
          </div>
        `;
      })
      .join("");

  carouselThumbnails.innerHTML =
    activeEnvironment.images
      .map((image, index) => {
        return `
          <button
            type="button"
            class="carousel-thumbnail ${
              index === activeSlide
                ? "active"
                : ""
            }"
            data-slide="${index}"
            aria-label="Abrir foto ${
              index + 1
            } de ${
              activeEnvironment.images.length
            }"
          >
            <img
              src="${encodeURI(image)}"
              alt=""
              loading="lazy"
            />
          </button>
        `;
      })
      .join("");

  updateCarousel(false);
}

function updateCarousel(
  animate = true,
) {
  if (!activeEnvironment) {
    return;
  }

  const total =
    activeEnvironment.images.length;

  activeSlide = Math.max(
    0,
    Math.min(
      activeSlide,
      total - 1,
    ),
  );

  carouselTrack.classList.toggle(
    "without-transition",
    !animate,
  );

  carouselTrack.style.transform =
    `translate3d(-${
      activeSlide * 100
    }%, 0, 0)`;

  requestAnimationFrame(() => {
    carouselTrack.classList.remove(
      "without-transition",
    );
  });

  carouselTrack
    .querySelectorAll(
      ".carousel-slide",
    )
    .forEach((slide, index) => {
      slide.setAttribute(
        "aria-hidden",
        String(index !== activeSlide),
      );
    });

  carouselThumbnails
    .querySelectorAll(
      ".carousel-thumbnail",
    )
    .forEach(
      (thumbnail, index) => {
        thumbnail.classList.toggle(
          "active",
          index === activeSlide,
        );

        thumbnail.setAttribute(
          "aria-current",
          index === activeSlide
            ? "true"
            : "false",
        );
      },
    );

  const activeThumbnail =
    carouselThumbnails.querySelector(
      `[data-slide="${activeSlide}"]`,
    );

  activeThumbnail?.scrollIntoView({
    behavior: animate
      ? "smooth"
      : "auto",

    block: "nearest",
    inline: "center",
  });

  carouselCurrent.textContent =
    String(
      activeSlide + 1,
    ).padStart(2, "0");

  carouselTotal.textContent =
    String(total).padStart(2, "0");

  carouselPrev.disabled =
    total <= 1;

  carouselNext.disabled =
    total <= 1;
}

function selectEnvironment(slug) {
  const selected =
    environments.find(
      (environment) =>
        environment.slug === slug,
    );

  if (!selected) {
    return;
  }

  activeEnvironment = selected;
  activeSlide = 0;

  renderFilters();
  renderEnvironmentDescription();
  renderCarousel();
}

function moveCarousel(direction) {
  if (
    !activeEnvironment ||
    activeEnvironment.images.length <= 1
  ) {
    return;
  }

  const total =
    activeEnvironment.images.length;

  activeSlide =
    (
      activeSlide +
      direction +
      total
    ) % total;

  updateCarousel();
}

function configureEvents() {
  filters.addEventListener(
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

  carouselPrev.addEventListener(
    "click",
    () => moveCarousel(-1),
  );

  carouselNext.addEventListener(
    "click",
    () => moveCarousel(1),
  );

  carouselThumbnails.addEventListener(
    "click",
    (event) => {
      const button =
        event.target.closest(
          "button[data-slide]",
        );

      if (!button) {
        return;
      }

      activeSlide = Number(
        button.dataset.slide,
      );

      updateCarousel();
    },
  );

  carousel.addEventListener(
    "keydown",
    (event) => {
      if (
        event.key ===
        "ArrowLeft"
      ) {
        moveCarousel(-1);
      }

      if (
        event.key ===
        "ArrowRight"
      ) {
        moveCarousel(1);
      }
    },
  );

  carousel.addEventListener(
    "pointerdown",
    (event) => {
      if (
        event.pointerType ===
          "mouse" &&
        event.button !== 0
      ) {
        return;
      }

      pointerStartX =
        event.clientX;

      carousel.setPointerCapture?.(
        event.pointerId,
      );
    },
  );

  carousel.addEventListener(
    "pointerup",
    (event) => {
      if (
        pointerStartX === null
      ) {
        return;
      }

      const distance =
        event.clientX -
        pointerStartX;

      pointerStartX = null;

      if (
        Math.abs(distance) < 45
      ) {
        return;
      }

      moveCarousel(
        distance < 0
          ? 1
          : -1,
      );
    },
  );

  carousel.addEventListener(
    "pointercancel",
    () => {
      pointerStartX = null;
    },
  );
}

function applyPageImages() {
  const heroImage =
    config.settings?.heroFile ||
    "fotos/escritorio/escritorio-04.jpeg";

  const aboutImagePath =
    config.settings?.aboutFile ||
    "fotos/escritorio/escritorio-05.jpeg";

  heroMedia.style.backgroundImage =
    `url("${encodeURI(
      heroImage,
    )}")`;

  aboutImage.src =
    aboutImagePath;

  heroTotal.textContent =
    String(
      environments.length,
    ).padStart(2, "0");
}

function configureWhatsApp() {
  const number = String(
    config.settings
      ?.whatsappNumber || "",
  ).replace(/\D/g, "");

  const message =
    encodeURIComponent(
      config.settings
        ?.whatsappMessage ||
      "Olá! Gostaria de solicitar um orçamento para móveis planejados.",
    );

  document
    .querySelectorAll(
      ".whatsapp-link",
    )
    .forEach((link) => {
      link.href = number
        ? `https://wa.me/${number}?text=${message}`
        : "#contato";

      if (number) {
        link.target = "_blank";
        link.rel = "noreferrer";
      }
    });
}

function configureMobileMenu() {
  const menuButton =
    document.querySelector(
      ".menu-toggle",
    );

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
      const isOpen =
        navigation.classList.toggle(
          "is-open",
        );

      menuButton.classList.toggle(
        "is-open",
        isOpen,
      );

      menuButton.setAttribute(
        "aria-expanded",
        String(isOpen),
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

async function initializeSite() {
  config = await loadConfig();

  prepareEnvironments();
  applyPageImages();
  configureWhatsApp();
  configureMobileMenu();
  configureEvents();

  const defaultSlug =
    config.settings
      ?.defaultEnvironment;

  const initial =
    environments.find(
      (environment) =>
        environment.slug ===
        defaultSlug,
    ) || environments[0];

  if (initial) {
    selectEnvironment(
      initial.slug,
    );
  } else {
    renderCarousel();
  }
}

initializeSite();