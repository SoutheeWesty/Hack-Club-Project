const resources = [
  {
    title: "MDN Web Docs",
    description: "Reference guides for HTML, CSS, JavaScript, browser APIs, and web accessibility.",
    href: "https://developer.mozilla.org/",
    tags: ["docs", "html", "javascript"],
  },
  {
    title: "CodePen",
    description: "A quick place to prototype front-end ideas and share small website demos.",
    href: "https://codepen.io/",
    tags: ["frontend", "projects", "sharing"],
  },
  {
    title: "Scratch",
    description: "A beginner-friendly place to build animations, games, and interactive stories.",
    href: "https://scratch.mit.edu/",
    tags: ["games", "beginner", "creative"],
  },
  {
    title: "GitHub Skills",
    description: "Short interactive courses for learning GitHub, pull requests, and Markdown.",
    href: "https://skills.github.com/",
    tags: ["git", "github", "collaboration"],
  },
  {
    title: "The Coding Train",
    description: "Friendly creative-coding videos covering p5.js, visuals, games, and simulations.",
    href: "https://thecodingtrain.com/",
    tags: ["creative", "videos", "games"],
  },
  {
    title: "FreeCodeCamp",
    description: "Structured lessons and practice projects for web development and programming.",
    href: "https://www.freecodecamp.org/",
    tags: ["courses", "practice", "web"],
  },
];

const resourceGrid = document.querySelector("#resourceGrid");
const resourceSearch = document.querySelector("#resourceSearch");
const loginMessage = document.querySelector("#loginMessage");
const copyStepsButton = document.querySelector("#copySteps");
const copyMessage = document.querySelector("#copyMessage");

function renderResources(filter = "") {
  const normalizedFilter = filter.trim().toLowerCase();
  const visibleResources = resources.filter((resource) => {
    const text = [resource.title, resource.description, ...resource.tags].join(" ").toLowerCase();
    return text.includes(normalizedFilter);
  });

  resourceGrid.innerHTML = "";

  if (visibleResources.length === 0) {
    resourceGrid.innerHTML = '<p class="notice">No approved links match that search yet.</p>';
    return;
  }

  visibleResources.forEach((resource) => {
    const card = document.createElement("article");
    card.className = "resource-card";

    const tags = resource.tags.map((tag) => `<span class="tag">${tag}</span>`).join("");

    card.innerHTML = `
      <div>
        <h3>${resource.title}</h3>
        <p>${resource.description}</p>
        <div class="tag-list" aria-label="Tags">${tags}</div>
      </div>
      <a class="button secondary" href="${resource.href}" target="_blank" rel="noreferrer">
        Open resource
      </a>
    `;

    resourceGrid.append(card);
  });
}

function showLoginMessage() {
  const params = new URLSearchParams(window.location.search);
  const login = params.get("login");

  if (!login || !loginMessage) {
    return;
  }

  loginMessage.textContent =
    login === "success" ? "You are logged in." : "You have been logged out.";
}

async function copyFriendSteps() {
  const steps = [...document.querySelectorAll("#friendSteps li")]
    .map((step, index) => `${index + 1}. ${step.textContent}`)
    .join("\n");

  try {
    await navigator.clipboard.writeText(steps);
    copyMessage.textContent = "Copied the friend setup steps.";
  } catch {
    copyMessage.textContent = "Could not copy automatically. Select the steps and copy them manually.";
  }
}

resourceSearch.addEventListener("input", (event) => {
  renderResources(event.target.value);
});

copyStepsButton.addEventListener("click", copyFriendSteps);

showLoginMessage();
renderResources();
