const DEFAULT_CONFIG = {
  settings: {
    photosRoot: "fotos",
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
        "Projetos personalizados para organizar, conservar e valorizar cada garrafa.",
      cardText: "Projeto de adega planejada",
      enabled: true,
      files: ["adega-04.jpeg"],
    },

    {
      slug: "armario",
      title: "Armário",
      description:
        "Soluções planejadas para organização e aproveitamento inteligente do espaço.",
      cardText: "Projeto de armário planejado",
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
        "Marcenaria funcional, resistente e adaptada às medidas do ambiente.",
      cardText: "Projeto de banheiro planejado",
      enabled: true,
      files: ["banheiro-01.jpeg"],
    },

    {
      slug: "cozinha",
      title: "Cozinha",
      description:
        "Móveis planejados para otimizar circulação, armazenamento e rotina.",
      cardText: "Projeto de cozinha planejada",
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
        "Ambientes funcionais para trabalho, atendimento e organização.",
      cardText: "Projeto de escritório planejado",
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
        "Projetos comerciais que valorizam a apresentação e a identidade do espaço.",
      cardText: "Projeto de recepção planejada",
      enabled: true,
      files: ["recepcao-01.jpeg"],
    },
  ],
};

const CONFIG_URL = new URL(
  "projects.json",
  document.baseURI,
).href;

const environmentList = document.querySelector(
  "#environment-list",
);

const projectGrid = document.querySelector(
  "#project-grid",
);

const filters = document.querySelector(
  "#filters",
);

const portfolioStatus = document.querySelector(
  "#portfolio-status",
);

const heroMedia = document.querySelector(
  ".hero-media",
);

const heroTotal = document.querySelector(
  "#hero-total",
);

const aboutImage = document.querySelector(
  "#about-image",
);

let projects = [];
let activeFilter = "Todos";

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

function createPhotoPath(
  config,
  environment,
  file,
) {
  const normalizedFile = normalizePath(file);

  if (normalizedFile.includes("/")) {
    return normalizedFile;
  }

  const photosRoot = normalizePath(
    config.settings?.photosRoot || "fotos",
  );

  const slug = normalizePath(
    environment.slug || "",
  );

  return `${photosRoot}/${slug}/${normalizedFile}`;
}

function createProjectTitle(
  environment,
  index,
) {
  return `${environment.title} ${String(
    index + 1,
  ).padStart(2, "0")}`;
}

function buildProjects(config) {
  const output = [];

  const environments =
    config.environments.filter(
      (environment) =>
        environment.enabled !== false,
    );

  environments.forEach((environment) => {
    const files = Array.isArray(
      environment.files,
    )
      ? environment.files
      : [];

    files.forEach((file, index) => {
      output.push({
        title: createProjectTitle(
          environment,
          index,
        ),

        category: environment.title,

        description:
          environment.cardText ||
          "Projeto MFEL",

        image: createPhotoPath(
          config,
          environment,
          file,
        ),
      });
    });
  });

  return output;
}

async function loadConfig() {
  try {
    const response = await fetch(CONFIG_URL, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(
        `Erro HTTP ${response.status}`,
      );
    }

    const config = await response.json();

    if (
      !config ||
      !Array.isArray(config.environments)
    ) {
      throw new Error(
        "O projects.json não possui environments.",
      );
    }

    return config;
  } catch (error) {
    console.warn(
      "Não foi possível carregar projects.json. O site usará a configuração de segurança existente no main.js.",
      error,
    );

    return DEFAULT_CONFIG;
  }
}

function renderEnvironments(config) {
  if (!environmentList) {
    return;
  }

  const environments =
    config.environments.filter(
      (environment) =>
        environment.enabled !== false,
    );

  environmentList.innerHTML = environments
    .map((environment, index) => {
      const title = escapeHtml(
        environment.title,
      );

      const description = escapeHtml(
        environment.description ||
          "Projeto planejado sob medida.",
      );

      return `
        <article
          class="environment-item"
          data-filter="${title}"
          tabindex="0"
          role="button"
          aria-label="Ver projetos de ${title}"
        >
          <span class="number">
            ${String(index + 1).padStart(2, "0")}
          </span>

          <h3>${title}</h3>

          <p>${description}</p>

          <span class="arrow">↗</span>
        </article>
      `;
    })
    .join("");
}

function renderFilters() {
  if (!filters) {
    return;
  }

  const categories = [
    "Todos",
    ...new Set(
      projects.map(
        (project) => project.category,
      ),
    ),
  ];

  filters.innerHTML = categories
    .map((category) => {
      const safeCategory =
        escapeHtml(category);

      const activeClass =
        category === activeFilter
          ? "active"
          : "";

      return `
        <button
          type="button"
          class="${activeClass}"
          data-filter="${safeCategory}"
        >
          ${safeCategory}
        </button>
      `;
    })
    .join("");
}

function renderProjects(
  filter = "Todos",
) {
  activeFilter = filter;

  const visibleProjects =
    filter === "Todos"
      ? projects
      : projects.filter(
          (project) =>
            project.category === filter,
        );

  filters
    ?.querySelectorAll(
      "button[data-filter]",
    )
    .forEach((button) => {
      button.classList.toggle(
        "active",
        button.dataset.filter === filter,
      );
    });

  if (!visibleProjects.length) {
    if (projectGrid) {
      projectGrid.innerHTML = "";
    }

    if (portfolioStatus) {
      portfolioStatus.hidden = false;

      portfolioStatus.textContent =
        filter === "Todos"
          ? "Nenhuma foto foi encontrada."
          : `Nenhuma foto foi encontrada em ${filter}.`;
    }

    return;
  }

  if (portfolioStatus) {
    portfolioStatus.hidden = true;
  }

  if (!projectGrid) {
    return;
  }

  projectGrid.innerHTML =
    visibleProjects
      .map((project, index) => {
        const featured =
          index % 3 === 0
            ? "featured"
            : "";

        const lazyLoading =
          index > 1
            ? 'loading="lazy"'
            : "";

        return `
          <article
            class="project-card ${featured}"
          >
            <div class="project-image">
              <img
                src="${encodeURI(project.image)}"
                alt="${escapeHtml(project.title)}"
                ${lazyLoading}
              />
            </div>

            <div class="project-meta">
              <div>
                <p>
                  ${escapeHtml(project.category)}
                </p>

                <h3>
                  ${escapeHtml(project.title)}
                </h3>
              </div>

              <span>
                ${escapeHtml(
                  project.description,
                )}
              </span>
            </div>
          </article>
        `;
      })
      .join("");
}

function setFilter(filter) {
  const exists = projects.some(
    (project) =>
      project.category === filter,
  );

  if (!exists) {
    return;
  }

  renderProjects(filter);

  document
    .querySelector("#projetos")
    ?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
}

function applyPageImages(config) {
  const heroImage =
    config.settings?.heroFile ||
    "fotos/escritorio/escritorio-04.jpeg";

  const aboutImagePath =
    config.settings?.aboutFile ||
    "fotos/escritorio/escritorio-05.jpeg";

  if (heroMedia) {
    heroMedia.style.backgroundImage =
      `url("${encodeURI(heroImage)}")`;
  }

  if (aboutImage) {
    aboutImage.src = aboutImagePath;

    aboutImage.alt =
      "Ambiente planejado produzido pela MFEL";
  }

  if (heroTotal) {
    const totalEnvironments =
      config.environments.filter(
        (environment) =>
          environment.enabled !== false,
      ).length;

    heroTotal.textContent = String(
      totalEnvironments,
    ).padStart(2, "0");
  }
}

function configureWhatsApp(config) {
  const number = String(
    config.settings?.whatsappNumber || "",
  ).replace(/\D/g, "");

  const text =
    config.settings?.whatsappMessage ||
    "Olá! Vi o site da MFEL e gostaria de solicitar um orçamento para móveis planejados.";

  const message =
    encodeURIComponent(text);

  document
    .querySelectorAll(".whatsapp-link")
    .forEach((link) => {
      if (!number) {
        link.href = "#contato";
        return;
      }

      link.href =
        `https://wa.me/${number}?text=${message}`;

      link.target = "_blank";
      link.rel = "noreferrer";
    });
}

function configurePortfolioEvents() {
  filters?.addEventListener(
    "click",
    (event) => {
      const button =
        event.target.closest(
          "button[data-filter]",
        );

      if (!button) {
        return;
      }

      renderProjects(
        button.dataset.filter || "Todos",
      );
    },
  );

  environmentList?.addEventListener(
    "click",
    (event) => {
      const environment =
        event.target.closest(
          ".environment-item[data-filter]",
        );

      if (!environment) {
        return;
      }

      setFilter(
        environment.dataset.filter,
      );
    },
  );

  environmentList?.addEventListener(
    "keydown",
    (event) => {
      if (
        event.key !== "Enter" &&
        event.key !== " "
      ) {
        return;
      }

      const environment =
        event.target.closest(
          ".environment-item[data-filter]",
        );

      if (!environment) {
        return;
      }

      event.preventDefault();

      setFilter(
        environment.dataset.filter,
      );
    },
  );
}

function configureMobileMenu() {
  const menuButton =
    document.querySelector(
      ".menu-toggle",
    );

  const navigation =
    document.querySelector("nav");

  if (!menuButton || !navigation) {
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
  configurePortfolioEvents();
  configureMobileMenu();

  const config = await loadConfig();

  projects = buildProjects(config);

  renderEnvironments(config);
  renderFilters();
  renderProjects("Todos");
  applyPageImages(config);
  configureWhatsApp(config);
}

initializeSite();