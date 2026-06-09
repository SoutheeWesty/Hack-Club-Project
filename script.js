const resources = [
  {
    title: "MDN Web Docs",
    description: "Reference guides for HTML, CSS, JavaScript, browser APIs, and web accessibility.",
    href: "https://developer.mozilla.org/",
    tags: ["docs", "html", "javascript"],
  },
  {
    title: "Hack Club Workshops",
    description: "Project-based coding workshops made for students and clubs.",
    href: "https://workshops.hackclub.com/",
    tags: ["hack club", "projects", "learning"],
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

const authBaseUrl = "https://auth.hackclub.com/oauth/authorize";

const resourceGrid = document.querySelector("#resourceGrid");
const resourceSearch = document.querySelector("#resourceSearch");
const authForm = document.querySelector("#authForm");
const authMessage = document.querySelector("#authMessage");
const clientIdInput = document.querySelector("#clientId");
const redirectUriInput = document.querySelector("#redirectUri");
const scopesInput = document.querySelector("#scopes");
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

function setDefaultRedirectUri() {
  const currentUrl = new URL(window.location.href);
  currentUrl.search = "";
  currentUrl.hash = "";
  redirectUriInput.value = currentUrl.toString();
}

function showAuthorizationCodeMessage() {
  const params = new URLSearchParams(window.location.search);
  const code = params.get("code");

  if (!code) {
    return;
  }

  authMessage.textContent =
    "Hack Club returned an authorization code. Send it to your backend callback to finish sign-in securely.";
}

function openHackClubSignIn(event) {
  event.preventDefault();

  const clientId = clientIdInput.value.trim();
  const redirectUri = redirectUriInput.value.trim();
  const scopes = scopesInput.value.trim();

  if (!clientId || !redirectUri) {
    authMessage.textContent = "Add your Hack Club client ID and redirect URI first.";
    return;
  }

  const authUrl = new URL(authBaseUrl);
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", scopes || "openid profile email");

  window.location.href = authUrl.toString();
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

authForm.addEventListener("submit", openHackClubSignIn);
copyStepsButton.addEventListener("click", copyFriendSteps);

setDefaultRedirectUri();
showAuthorizationCodeMessage();
renderResources();
