/* =====================================================
   INDORE SMART CITY — JAVASCRIPT
   
   JavaScript is what makes the website INTERACTIVE.
   HTML = the structure (bones)
   CSS  = the appearance (skin)
   JS   = the behavior (brain)
   
   TABLE OF CONTENTS:
   1. SLIDESHOW         → Auto-rotating hero images
   2. ACTIVE NAV LINK   → Highlights current page in navbar
   3. ISSUE SYSTEM      → Save, load, display complaints
   4. FORM SUBMIT       → Handles the report form
   5. DASHBOARD RENDER  → Shows all issues with filters
   6. DELETE ISSUE      → Remove individual issues
   ===================================================== */


/* ─────────────────────────────────────────
   1. SLIDESHOW
   
   DOMContentLoaded fires when the HTML page is fully
   loaded and ready. We put most code inside this to
   ensure the page elements exist before we try to use them.
   ───────────────────────────────────────── */

document.addEventListener("DOMContentLoaded", function () {

  // querySelectorAll gets ALL elements matching a CSS selector
  // Returns a NodeList (like an array)
  const slides = document.querySelectorAll(".slide");
  const dots   = document.querySelectorAll(".dot");
  let current  = 0; // Which slide is currently showing (index)

  function goToSlide(index) {
    // Remove "active" class from current slide and dot
    slides[current].classList.remove("active");
    if (dots[current]) dots[current].classList.remove("active");

    // Update current index
    current = index;

    // Add "active" to new slide and dot
    slides[current].classList.add("active");
    if (dots[current]) dots[current].classList.add("active");
  }

  // Auto-advance slides every 3500 milliseconds (3.5 seconds)
  // setInterval calls a function repeatedly at a given interval
  if (slides.length > 0) {
    setInterval(() => {
      // The % operator (modulo) wraps the index back to 0 after the last slide
      // e.g., if 5 slides: 4+1=5, 5%5=0 → goes back to first
      goToSlide((current + 1) % slides.length);
    }, 3500);
  }

  // Make each dot clickable to jump to that slide
  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => goToSlide(i));
  });


  /* ─────────────────────────────────────────
     2. ACTIVE NAV LINK
     
     This reads the current page URL and adds
     the "active" CSS class to the matching nav link.
     That gives it the orange underline.
     ───────────────────────────────────────── */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    if (link.getAttribute('href') === currentPage) {
      link.classList.add('active');
    }
  });

}); // End of DOMContentLoaded


/* ─────────────────────────────────────────
   3. ISSUE DATA SYSTEM
   
   localStorage is the browser's built-in storage.
   Think of it like a notepad that saves data even
   after you close the browser tab.
   
   JSON.stringify converts a JavaScript array/object
   to a text string so it can be stored.
   
   JSON.parse converts the text string back to
   a JavaScript array/object so we can work with it.
   ───────────────────────────────────────── */

// Load issues from storage, or start with empty array if none exist
let issues = JSON.parse(localStorage.getItem("smartcity_issues")) || [];

// Save the issues array back to localStorage
function saveIssues() {
  localStorage.setItem("smartcity_issues", JSON.stringify(issues));
}

// Generate a unique ID for each issue using timestamp
// Date.now() returns milliseconds since Jan 1, 1970 — always unique
function generateId() {
  return "ISS-" + Date.now();
}

// Format a date nicely, e.g., "25 Feb 2026, 10:30 AM"
function formatDate(dateString) {
  const d = new Date(dateString);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}


/* ─────────────────────────────────────────
   4. FORM SUBMIT — Add New Issue
   
   This function runs when the user clicks "Submit Issue"
   on the report.html page.
   ───────────────────────────────────────── */
function addIssue() {
  // document.getElementById gets an element by its id="" attribute
  // .value reads what the user typed into it
  const title       = document.getElementById("title").value.trim();
  const description = document.getElementById("description").value.trim();
  const category    = document.getElementById("category").value;
  const ward        = document.getElementById("ward")?.value || "Not specified";

  // .trim() removes whitespace from start and end of text
  // Validate: don't submit if fields are empty
  if (!title || !description) {
    // Show error state
    if (!title)       document.getElementById("title").style.borderColor = "#e53e3e";
    if (!description) document.getElementById("description").style.borderColor = "#e53e3e";
    return; // Stop the function here
  }

  // Create a new issue object (like a data record)
  const newIssue = {
    id:          generateId(),
    title:       title,
    description: description,
    category:    category,
    ward:        ward,
    status:      "Open",           // New issues start as "Open"
    date:        new Date().toISOString() // ISO format: "2026-02-25T10:30:00.000Z"
  };

  // .push() adds the new issue to the end of the array
  issues.push(newIssue);

  // Save to localStorage so it persists
  saveIssues();

  // Show success message
  const toast = document.getElementById("successToast");
  if (toast) {
    toast.classList.add("show");
    // Hide it again after 3 seconds
    setTimeout(() => toast.classList.remove("show"), 3000);
  }

  // Clear the form fields
  document.getElementById("title").value       = "";
  document.getElementById("description").value = "";
  document.getElementById("title").style.borderColor       = "";
  document.getElementById("description").style.borderColor = "";
}


/* ─────────────────────────────────────────
   5. DASHBOARD RENDER
   
   This function builds all the issue cards on dashboard.html
   It runs automatically when the page loads (via onload="renderDashboard()")
   
   "filter" parameter: which status to show
   "All" = show everything, otherwise show only matching status
   ───────────────────────────────────────── */
function renderDashboard(filter = "All") {
  // Try to find the container div on the page
  const container = document.getElementById("issuesContainer");
  if (!container) return; // If not on dashboard page, stop

  // Always reload from localStorage for fresh data
  issues = JSON.parse(localStorage.getItem("smartcity_issues")) || [];

  // ── Count how many issues are in each status ──
  let open = 0, progress = 0, resolved = 0;
  issues.forEach(issue => {
    if (issue.status === "Open")        open++;
    if (issue.status === "In Progress") progress++;
    if (issue.status === "Resolved")    resolved++;
  });

  // Update the 4 stat number boxes
  // Optional chaining (?.) prevents errors if element doesn't exist
  const totalEl    = document.getElementById("totalCount");
  const openEl     = document.getElementById("openCount");
  const progressEl = document.getElementById("progressCount");
  const resolvedEl = document.getElementById("resolvedCount");

  if (totalEl)    totalEl.innerText    = issues.length;
  if (openEl)     openEl.innerText     = open;
  if (progressEl) progressEl.innerText = progress;
  if (resolvedEl) resolvedEl.innerText = resolved;

  // ── Filter the issues based on selected filter ──
  // .filter() creates a new array with only elements that pass a test
  const filtered = filter === "All"
    ? issues
    : issues.filter(issue => issue.status === filter);

  // Clear existing cards
  container.innerHTML = "";

  // Show empty state if no issues
  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📋</div>
        <h3>${filter === "All" ? "No Issues Reported Yet" : `No ${filter} Issues`}</h3>
        <p>Issues submitted from the Report page will appear here.</p>
      </div>`;
    return;
  }

  // ── Build HTML card for each issue ──
  // .forEach() loops through each item in the array
  // We display them newest first (.reverse() flips the array order)
  [...filtered].reverse().forEach((issue, index) => {

    // Map status to CSS class for color coding
    const statusClass = {
      "Open":        "status-open",
      "In Progress": "status-progress",
      "Resolved":    "status-resolved"
    }[issue.status] || "status-open";

    // Create a new <div> element
    const div = document.createElement("div");
    div.className = "issue-card";

    // animation-delay staggers each card's entrance
    // so they appear one after another, not all at once
    div.style.animationDelay = `${index * 0.08}s`;

    // Template literal (backtick string) lets us write HTML with variables
    // ${...} injects a JavaScript value into the string
    div.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:10px;">
        <span class="category-tag">${issue.category || 'General'}</span>
        <button onclick="deleteIssue('${issue.id}')" 
          style="background:none; border:none; cursor:pointer; color:#ccc; font-size:16px;"
          title="Delete issue">✕</button>
      </div>
      <h3>${issue.title}</h3>
      <p>${issue.description}</p>
      <p style="margin-top:6px; font-size:12px; color:#999;">
        📍 ${issue.ward || 'Location not specified'}
      </p>
      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:12px;">
        <span class="status-badge ${statusClass}">${issue.status}</span>
        <span style="font-size:11px; color:#aaa;">${issue.date ? formatDate(issue.date) : ''}</span>
      </div>
    `;

    // .appendChild() inserts the new card into the container div
    container.appendChild(div);
  });

  // Highlight the active filter button
  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.filter === filter);
  });
}


/* ─────────────────────────────────────────
   6. DELETE ISSUE
   
   Removes an issue by its ID when user clicks ✕
   ───────────────────────────────────────── */
function deleteIssue(id) {
  // Confirm before deleting — better UX
  if (!confirm("Remove this issue?")) return;

  // .filter() keeps all issues EXCEPT the one with matching id
  issues = issues.filter(issue => issue.id !== id);
  saveIssues();
  renderDashboard(); // Re-render to reflect the deletion
}