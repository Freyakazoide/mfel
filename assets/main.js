const WHATSAPP_NUMBER = "5548999999999"; // Troque pelo numero comercial da MFEL.

const environments = [
  ["01", "Cozinhas", "Fluxo, ergonomia e acabamento para o coração da casa."],
  ["02", "Dormitórios e closets", "Soluções que organizam e acolhem com naturalidade."],
  ["03", "Salas e home", "Marcenaria integrada para receber, viver e descansar."],
  ["04", "Banheiros", "Aproveitamento inteligente mesmo nos menores espaços."],
  ["05", "Escritórios", "Ambientes produtivos, confortáveis e com identidade."],
  ["06", "Comerciais", "Projetos que traduzem sua marca em cada detalhe."],
];

const projects = [
  ["Cozinha Aurora", "Cozinhas", "Projeto residencial", "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1400&q=85"],
  ["Dormitório Essenza", "Dormitórios", "Suíte planejada", "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1400&q=85"],
  ["Living Orla", "Salas", "Integração e conforto", "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85"],
  ["Closet Lumière", "Closets", "Organização sob medida", "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=85"],
  ["Home Office Frame", "Escritórios", "Funcionalidade e foco", "https://images.unsplash.com/photo-1593476550610-87baa860004a?auto=format&fit=crop&w=1400&q=85"],
  ["Banho Origem", "Banheiros", "Leveza nos detalhes", "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1400&q=85"],
];

const environmentList = document.querySelector("#environment-list");
const projectGrid = document.querySelector("#project-grid");
const filters = document.querySelector("#filters");

environmentList.innerHTML = environments.map(([number, title, description]) => `
  <article><span class="number">${number}</span><h3>${title}</h3><p>${description}</p><span class="arrow">↗</span></article>
`).join("");

function renderProjects(filter = "Todos") {
  const visible = filter === "Todos" ? projects : projects.filter((project) => project[1] === filter);
  projectGrid.innerHTML = visible.map(([title, category, location, image], index) => `
    <article class="project-card ${index % 3 === 0 ? "featured" : ""}">
      <div class="project-image"><img src="${image}" alt="${title} - ${category}" ${index > 1 ? 'loading="lazy"' : ""}></div>
      <div class="project-meta"><div><p>${category}</p><h3>${title}</h3></div><span>${location}</span></div>
    </article>
  `).join("");
}

const categories = ["Todos", ...new Set(projects.map((project) => project[1]))];
filters.innerHTML = categories.map((category, index) => `<button type="button" class="${index === 0 ? "active" : ""}" data-filter="${category}">${category}</button>`).join("");
filters.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  filters.querySelectorAll("button").forEach((item) => item.classList.toggle("active", item === button));
  renderProjects(button.dataset.filter);
});
renderProjects();

const message = encodeURIComponent("Olá! Vi o site da MFEL e gostaria de solicitar um orçamento para móveis planejados.");
document.querySelectorAll(".whatsapp-link").forEach((link) => {
  link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
  link.target = "_blank";
  link.rel = "noreferrer";
});

const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector("nav");
menuButton.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  menuButton.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
  nav.classList.remove("is-open");
  menuButton.classList.remove("is-open");
  menuButton.setAttribute("aria-expanded", "false");
}));
