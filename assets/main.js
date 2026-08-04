const CONFIG_URL = "projects.json";
const IMAGE_EXTENSIONS = /\.(avif|gif|jpe?g|png|webp)$/i;

const environmentList = document.querySelector("#environment-list");
const projectGrid = document.querySelector("#project-grid");
const filters = document.querySelector("#filters");
const portfolioStatus = document.querySelector("#portfolio-status");
const heroMedia = document.querySelector(".hero-media");
const heroTotal = document.querySelector("#hero-total");
const aboutImage = document.querySelector("#about-image");

let siteConfig = null;
let projects = [];
let activeFilter = "Todos";

function normalizeText(value = "") {
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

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
    .replace(/^\/+|\/+$/g, "")
    .replace(/\\/g, "/");
}

function basename(path = "") {
  return normalizePath(path).split("/").pop() || "";
}

function filenameWithoutExtension(path = "") {
  return basename(path).replace(/\.[^.]+$/, "");
}

function resolveRepository(config) {
  const github = config.github || {};

  const owner = String(github.owner || "").trim();
  const repository = String(github.repository || "").trim();
  const branch = String(github.branch || "main").trim() || "main";

  if (owner && repository) {
    return {
      owner,
      repository,
      branch,
    };
  }

  const hostname = window.location.hostname.toLowerCase();

  if (!hostname.endsWith(".github.io")) {
    return null;
  }

  const detectedOwner = hostname.split(".")[0];
  const pathParts = window.location.pathname
    .split("/")
    .filter(Boolean);

  const detectedRepository =
    pathParts[0] || `${detectedOwner}.github.io`;

  return {
    owner: detectedOwner,
    repository: detectedRepository,
    branch,
  };
}

async function loadConfig() {
  const response = await fetch(CONFIG_URL, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Não foi possível carregar ${CONFIG_URL}.`
    );
  }

  const config = await response.json();

  if (!Array.isArray(config.environments)) {
    throw new Error(
      "O projects.json não possui uma lista válida de ambientes."
    );
  }

  return config;
}

async function fetchRepositoryTree(repositoryInfo) {
  const {
    owner,
    repository,
    branch,
  } = repositoryInfo;

  const cacheKey =
    `mfel-tree:${owner}/${repository}@${branch}`;

  const cached = sessionStorage.getItem(cacheKey);

  if (cached) {
    try {
      return JSON.parse(cached);
    } catch {
      sessionStorage.removeItem(cacheKey);
    }
  }

  const endpoint =
    `https://api.github.com/repos/` +
    `${encodeURIComponent(owner)}/` +
    `${encodeURIComponent(repository)}/` +
    `git/trees/${encodeURIComponent(branch)}` +
    `?recursive=1`;

  const response = await fetch(endpoint, {
    headers: {
      Accept: "application/vnd.github+json",
    },
  });

  if (!response.ok) {
    throw new Error(
      `O GitHub não liberou a leitura das fotos (${response.status}).`
    );
  }

  const payload = await response.json();

  const paths = Array.isArray(payload.tree)
    ? payload.tree
        .filter((item) => {
          return (
            item.type === "blob" &&
            IMAGE_EXTENSIONS.test(item.path || "")
          );
        })
        .map((item) => normalizePath(item.path))
    : [];

  sessionStorage.setItem(
    cacheKey,
    JSON.stringify(paths)
  );

  return paths;
}

function getManualPaths(config) {
  const photosRoot = normalizePath(
    config.settings?.photosRoot || "fotos"
  );

  const paths = [];

  for (const environment of config.environments) {
    const slug = normalizePath(
      environment.slug || ""
    );

    const folder = normalizePath(
      environment.folder ||
      `${photosRoot}/${slug}`
    );

    const files = Array.isArray(environment.files)
      ? environment.files
      : [];

    for (const file of files) {
      const normalizedFile = normalizePath(file);

      if (
        !normalizedFile ||
        !IMAGE_EXTENSIONS.test(normalizedFile)
      ) {
        continue;
      }

      paths.push(
        normalizedFile.includes("/")
          ? normalizedFile
          : `${folder}/${normalizedFile}`
      );
    }
  }

  return paths;
}

function buildProjects(config, discoveredPaths) {
  const photosRoot = normalizePath(
    config.settings?.photosRoot || "fotos"
  );

  const allPaths = [
    ...new Set([
      ...discoveredPaths,
      ...getManualPaths(config),
    ]),
  ];

  const output = [];

  config.environments
    .filter((environment) => {
      return environment.enabled !== false;
    })
    .forEach((environment, environmentIndex) => {
      const slug = normalizePath(
        environment.slug || ""
      );

      const title = String(
        environment.title ||
        slug ||
        "Ambiente"
      ).trim();

      const folder = normalizePath(
        environment.folder ||
        `${photosRoot}/${slug}`
      );

      const folderPrefix = `${folder}/`;

      const images = allPaths
        .filter((path) => {
          return (
            path.startsWith(folderPrefix) &&
            IMAGE_EXTENSIONS.test(path)
          );
        })
        .sort((a, b) => {
          return a.localeCompare(
            b,
            "pt-BR",
            {
              numeric: true,
              sensitivity: "base",
            }
          );
        });

      images.forEach((image, imageIndex) => {
        output.push({
          title:
            `${title} ` +
            String(imageIndex + 1).padStart(2, "0"),

          category: title,

          description:
            environment.cardText ||
            "Projeto MFEL",

          image,
          slug,
          environmentIndex,
          imageIndex,
        });
      });
    });

  return output;
}

function findConfiguredImage(
  configuredFile,
  fallback = ""
) {
  const target = normalizeText(
    filenameWithoutExtension(configuredFile)
  );

  if (!target) {
    return fallback;
  }

  const exactPath = projects.find((project) => {
    return (
      normalizeText(project.image) ===
      normalizeText(configuredFile)
    );
  });

  if (exactPath) {
    return exactPath.image;
  }

  const byFilename = projects.find((project) => {
    return (
      normalizeText(
        filenameWithoutExtension(project.image)
      ) === target
    );
  });

  return byFilename?.image || fallback;
}

function applyImages(config) {
  const settings = config.settings || {};

  const fallbackHero =
    "fotos/escritorio/escritorio-04.jpg";

  const heroImage = findConfiguredImage(
    settings.heroFile,
    fallbackHero
  );

  const aboutFallback =
    projects.find((project) => {
      return project.image !== heroImage;
    })?.image || heroImage;

  const aboutPath = findConfiguredImage(
    settings.aboutFile,
    aboutFallback
  );

  if (heroMedia) {
    heroMedia.style.backgroundImage =
      `url("${encodeURI(heroImage)}")`;
  }

  if (aboutImage) {
    aboutImage.src = aboutPath;
    aboutImage.alt =
      "Ambiente planejado produzido pela MFEL";
  }

  if (heroTotal) {
    heroTotal.textContent = String(
      Math.max(projects.length, 1)
    ).padStart(2, "0");
  }
}

function renderEnvironments(config) {
  if (!environmentList) {
    return;
  }

  const enabled = config.environments.filter(
    (environment) => {
      return environment.enabled !== false;
    }
  );

  environmentList.innerHTML = enabled
    .map((environment, index) => {
      const title = escapeHtml(
        environment.title ||
        environment.slug ||
        "Ambiente"
      );

      const description = escapeHtml(
        environment.description ||
        "Projeto planejado sob medida."
      );

      return `
        <button
          type="button"
          class="environment-item"
          data-filter="${title}"
          aria-label="Ver projetos de ${title}"
        >
          <span class="number">
            ${String(index + 1).padStart(2, "0")}
          </span>

          <h3>${title}</h3>

          <p>${description}</p>

          <span class="arrow">↗</span>
        </button>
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
      projects.map((project) => project.category)
    ),
  ];

  filters.innerHTML = categories
    .map((category) => {
      const safeCategory = escapeHtml(category);

      return `
        <button
          type="button"
          class="${category === activeFilter ? "active" : ""}"
          data-filter="${safeCategory}"
        >
          ${safeCategory}
        </button>
      `;
    })
    .join("");
}

function renderProjects(filter = "Todos") {
  activeFilter = filter;

  const visible =
    filter === "Todos"
      ? projects
      : projects.filter((project) => {
          return project.category === filter;
        });

  if (filters) {
    filters
      .querySelectorAll("button")
      .forEach((button) => {
        button.classList.toggle(
          "active",
          button.dataset.filter === filter
        );
      });
  }

  if (!visible.length) {
    if (projectGrid) {
      projectGrid.innerHTML = "";
    }

    if (portfolioStatus) {
      portfolioStatus.hidden = false;

      portfolioStatus.textContent =
        filter === "Todos"
          ? "Nenhuma foto foi encontrada nas pastas configuradas."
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

  projectGrid.innerHTML = visible
    .map((project, index) => {
      return `
        <article
          class="project-card ${
            index % 3 === 0 ? "featured" : ""
          }"
        >
          <div class="project-image">
            <img
              src="${encodeURI(project.image)}"
              alt="${escapeHtml(project.title)}"
              ${index > 1 ? 'loading="lazy"' : ""}
            >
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
              ${escapeHtml(project.description)}
            </span>
          </div>
        </article>
      `;
    })
    .join("");
}

function setFilter(filter) {
  const categoryExists = projects.some(
    (project) => {
      return project.category === filter;
    }
  );

  if (!categoryExists) {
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

function configureInteractions() {
  if (filters) {
    filters.addEventListener("click", (event) => {
      const button = event.target.closest(
        "button[data-filter]"
      );

      if (!button) {
        return;
      }

      renderProjects(
        button.dataset.filter || "Todos"
      );
    });
  }

  if (environmentList) {
    environmentList.addEventListener(
      "click",
      (event) => {
        const button = event.target.closest(
          "button[data-filter]"
        );

        if (!button) {
          return;
        }

        setFilter(
          button.dataset.filter || "Todos"
        );
      }
    );
  }

  const menuButton =
    document.querySelector(".menu-toggle");

  const nav =
    document.querySelector("nav");

  if (!menuButton || !nav) {
    return;
  }

  menuButton.addEventListener("click", () => {
    const open =
      nav.classList.toggle("is-open");

    menuButton.classList.toggle(
      "is-open",
      open
    );

    menuButton.setAttribute(
      "aria-expanded",
      String(open)
    );
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      menuButton.classList.remove("is-open");

      menuButton.setAttribute(
        "aria-expanded",
        "false"
      );
    });
  });
}

function configureWhatsApp(config) {
  const number = String(
    config.settings?.whatsappNumber || ""
  ).replace(/\D/g, "");

  const message = encodeURIComponent(
    config.settings?.whatsappMessage ||
    "Olá! Vi o site da MFEL e gostaria de solicitar um orçamento para móveis planejados."
  );

  document
    .querySelectorAll(".whatsapp-link")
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

async function initializePortfolio() {
  configureInteractions();

  try {
    siteConfig = await loadConfig();

    configureWhatsApp(siteConfig);
    renderEnvironments(siteConfig);

    let discoveredPaths = [];

    const repositoryInfo =
      resolveRepository(siteConfig);

    const autoDiscover =
      siteConfig.settings
        ?.autoDiscoverFromGitHub !== false;

    if (autoDiscover && repositoryInfo) {
      try {
        discoveredPaths =
          await fetchRepositoryTree(
            repositoryInfo
          );
      } catch (error) {
        console.warn(error);

        if (portfolioStatus) {
          portfolioStatus.textContent =
            "Não foi possível ler automaticamente o repositório. Tentando a lista manual do JSON...";
        }
      }
    }

    projects = buildProjects(
      siteConfig,
      discoveredPaths
    );

    renderFilters();
    renderProjects();
    applyImages(siteConfig);
  } catch (error) {
    console.error(error);

    if (portfolioStatus) {
      portfolioStatus.hidden = false;

      portfolioStatus.textContent =
        "Não foi possível carregar o portfólio. Confira o arquivo projects.json e publique o site por um servidor HTTP.";
    }
  }
}

initializePortfolio();