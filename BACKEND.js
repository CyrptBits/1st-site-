// ============================
// IMPORTS & FIREBASE SETUP
// ============================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getDatabase, ref, get, set, update } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

// Your Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyAsXYLa_4VoZU_4PJBqoZZ1-7eJWLScqts",
  authDomain: "phym-3e951.firebaseapp.com",
  databaseURL: "https://phym-3e951-default-rtdb.firebaseio.com",
  projectId: "phym-3e951",
  storageBucket: "phym-3e951.appspot.com",
  messagingSenderId: "203057908977",
  appId: "1:203057908977:web:06aa8e5339383ae0312d50",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// ============================
// POLL SYSTEM
// ============================
const polls = {
  1: ["Sarah Discaya", "Henry Alcantara", "Brice Hernandez", "Zaldy Co"],
  2: ["Education", "Health", "Infrastructure", "Others"],
};

// Add a loading indicator
const loadingOverlay = document.createElement("div");
loadingOverlay.id = "loading-overlay";
loadingOverlay.innerHTML = `<div class="spinner"></div><p>Loading...</p>`;
document.body.appendChild(loadingOverlay);

function showLoading(show) {
  loadingOverlay.style.display = show ? "flex" : "none";
}

// Vote function
async function vote(pollId, choice) {
  const voteKey = `poll${pollId}-voted`;
  if (localStorage.getItem(voteKey)) {
    alert("You’ve already voted in this poll.");
    return;
  }

  try {
    showLoading(true);
    const voteRef = ref(db, `polls/${pollId}/${choice}`);
    const snapshot = await get(voteRef);
    const currentVotes = snapshot.exists() ? snapshot.val() : 0;
    await set(voteRef, currentVotes + 1);
    localStorage.setItem(voteKey, "true");
    await showResults(pollId);
  } catch (error) {
    console.error("Voting error:", error);
    alert("Something went wrong while voting.");
  } finally {
    showLoading(false);
  }
}

// Show results
async function showResults(pollId) {
  showLoading(true);
  const container = document.getElementById("results-container");
  container.innerHTML = "";
  document.getElementById("results").style.display = "block";

  const pollRef = ref(db, `polls/${pollId}`);
  const snapshot = await get(pollRef);
  const results = snapshot.exists() ? snapshot.val() : {};

  const totalVotes = Object.values(results).reduce((a, b) => a + b, 0);

  for (const option of polls[pollId]) {
    const votes = results[option] || 0;
    const percent = totalVotes ? Math.round((votes / totalVotes) * 100) : 0;

    const label = document.createElement("div");
    label.className = "bar-label";
    label.innerHTML = `<span>${option}</span><span>${percent}%</span>`;

    const bar = document.createElement("div");
    bar.className = "bar";

    const fill = document.createElement("div");
    fill.className = "bar-fill";
    fill.style.width = "0";

    bar.appendChild(fill);
    container.appendChild(label);
    container.appendChild(bar);

    setTimeout(() => (fill.style.width = percent + "%"), 100);
  }

  showLoading(false);
}

// ============================
// NAVIGATION (Home / About / Donate)
// ============================
const pollsSection = document.getElementById("polls-section");
const aboutSection = document.getElementById("about-section");
const donateSection = document.getElementById("donate-section");

document.getElementById("home-link").addEventListener("click", () => {
  showSection("home");
});
document.getElementById("about-link").addEventListener("click", () => {
  showSection("about");
});
document.getElementById("donate-link").addEventListener("click", () => {
  showSection("donate");
});

function showSection(section) {
  pollsSection.style.display = section === "home" ? "block" : "none";
  aboutSection.style.display = section === "about" ? "block" : "none";
  donateSection.style.display = section === "donate" ? "block" : "none";
  document.getElementById("results").style.display = section === "home" ? "block" : "none";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ============================
// PAGE LOADING ANIMATION
// ============================
document.addEventListener("DOMContentLoaded", () => {
  showLoading(false);
  showSection("home");
});

// ============================
// STYLES FOR LOADING ANIMATION
// ============================
const style = document.createElement("style");
style.textContent = `
#loading-overlay {
  display: none;
  position: fixed;
  inset: 0;
  background: rgba(255,255,255,0.9);
  z-index: 9999;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  font-family: Poppins, sans-serif;
  color: #003399;
  font-weight: 600;
  font-size: 1rem;
}
.spinner {
  border: 4px solid #e9f2ff;
  border-top: 4px solid #003399;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
`;
document.head.appendChild(style);

// Make vote and showResults globally accessible (for inline buttons)
window.vote = vote;
window.showResults = showResults;