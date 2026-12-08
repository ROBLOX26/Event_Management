/* ==========================================================================
   EventXpress — Events Management Dashboard Script (Vanilla JS)
   ========================================================================== */

/**
 * Helper to generate crisp purple/pink/blue gradient SVG artwork data URIs
 * so cards render cleanly offline without broken external images.
 * Replace `image` fields with real CDN/API URLs whenever available.
 */
function makeArtwork(c1, c2, c3, accent) {
    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240">
            <defs>
                <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="${c1}"/>
                    <stop offset="55%" stop-color="${c2}"/>
                    <stop offset="100%" stop-color="${c3}"/>
                </linearGradient>
                <radialGradient id="glow" cx="50%" cy="42%" r="55%">
                    <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.72"/>
                    <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
                </radialGradient>
            </defs>
            <rect width="400" height="240" fill="url(#bg)"/>
            <circle cx="200" cy="108" r="118" fill="url(#glow)"/>
            <path d="M-20,210 C90,130 210,165 420,95 L420,240 L-20,240 Z" fill="${accent}" opacity="0.22"/>
            <circle cx="315" cy="64" r="28" fill="#FFFFFF" opacity="0.26"/>
            <circle cx="88" cy="74" r="18" fill="#FFFFFF" opacity="0.22"/>
        </svg>
    `.trim();
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Sample Events Data Array
 * --------------------------------------------------------------------------
 * JAVA BACKEND INTEGRATION POINT:
 * Replace this static array with an async fetch() call to your Spring Boot
 * REST controller (`GET /api/events`) or Jakarta Servlet (`GET /portal/events`):
 *
 *   async function loadEventsFromJavaBackend() {
 *       const res = await fetch("http://localhost:8080/api/events");
 *       const apiEvents = await res.json();
 *       // Map backend EventResponse fields -> UI card model and call render()
 *   }
 */
const EVENTS_DATA = [
    // --- 8 Core Active Sample Events (Page 1) ---
    {
        id: 1,
        title: "Adventure Gear Show",
        category: "Outdoor & Adventure",
        status: "active",
        date: "June 5, 2029",
        time: "3:00 PM",
        month: "June 2029",
        location: "Rocky Ridge Exhibition Hall, Denver, CO",
        progress: 65,
        price: 40,
        image: makeArtwork("#EAE4FF", "#D8C8FA", "#F5D0FE", "#9333EA"),
    },
    {
        id: 2,
        title: "Symphony Under the Stars",
        category: "Music",
        status: "active",
        date: "Apr 20, 2029",
        time: "7:00 PM",
        month: "Apr 2029",
        location: "Sunset Park, Los Angeles, CA",
        progress: 75,
        price: 50,
        image: makeArtwork("#1E1B5E", "#3B3F9E", "#6366F1", "#A5B4FC"),
    },
    {
        id: 3,
        title: "Runway Revolution 2029",
        category: "Fashion",
        status: "active",
        date: "May 1, 2029",
        time: "6:00 PM",
        month: "May 2029",
        location: "Vogue Hall, New York, NY",
        progress: 50,
        price: 100,
        image: makeArtwork("#FDF2F8", "#FBCFE8", "#E9D5FF", "#EC4899"),
    },
    {
        id: 4,
        title: "Global Wellness Summit",
        category: "Health & Wellness",
        status: "active",
        date: "May 5, 2029",
        time: "9:00 AM",
        month: "May 2029",
        location: "Wellness Arena, Miami, FL",
        progress: 40,
        price: 75,
        image: makeArtwork("#E0F2FE", "#E9D5FF", "#FCE7F3", "#38BDF8"),
    },
    {
        id: 5,
        title: "Artistry Unveiled Expo",
        category: "Art & Design",
        status: "active",
        date: "May 15, 2029",
        time: "10:00 AM",
        month: "May 2029",
        location: "Modern Art Gallery, Chicago, IL",
        progress: 85,
        price: 20,
        image: makeArtwork("#DBEAFE", "#E0E7FF", "#F5F3FF", "#60A5FA"),
    },
    {
        id: 6,
        title: "Culinary Delights Festival",
        category: "Food & Culinary",
        status: "active",
        date: "May 25, 2029",
        time: "11:00 AM",
        month: "May 2029",
        location: "Gourmet Plaza, San Francisco, CA",
        progress: 60,
        price: 45,
        image: makeArtwork("#581C87", "#BE185D", "#F472B6", "#FDE68A"),
    },
    {
        id: 7,
        title: "Echo Beats Festival",
        category: "Music",
        status: "active",
        date: "May 20, 2029",
        time: "6:00 PM",
        month: "May 2029",
        location: "Sunset Park, Los Angeles, CA",
        progress: 70,
        price: 60,
        image: makeArtwork("#312E81", "#6D28D9", "#E255F2", "#38BDF8"),
    },
    {
        id: 8,
        title: "Tech Future Expo",
        category: "Technology",
        status: "active",
        date: "June 1, 2029",
        time: "10:00 AM",
        month: "June 2029",
        location: "Silicon Valley, San Jose, CA",
        progress: 55,
        price: 80,
        image: makeArtwork("#3B0764", "#9333EA", "#F472B6", "#E879F9"),
    },

    // --- Additional Active Events for Working Page 2+ ---
    {
        id: 9,
        title: "Cloud Native Summit 2029",
        category: "Technology",
        status: "active",
        date: "June 12, 2029",
        time: "9:30 AM",
        month: "June 2029",
        location: "Moscone West, San Francisco, CA",
        progress: 78,
        price: 95,
        image: makeArtwork("#312E81", "#4F46E5", "#A855F7", "#C084FC"),
    },
    {
        id: 10,
        title: "Neon Horizon Indie Live",
        category: "Music",
        status: "active",
        date: "May 29, 2029",
        time: "8:00 PM",
        month: "May 2029",
        location: "Red Rocks Amphitheatre, Morrison, CO",
        progress: 90,
        price: 65,
        image: makeArtwork("#1E1B4B", "#7E22CE", "#EC4899", "#F472B6"),
    },
    {
        id: 11,
        title: "Alpine Trail Runners Meet",
        category: "Outdoor & Adventure",
        status: "active",
        date: "Apr 26, 2029",
        time: "7:00 AM",
        month: "Apr 2029",
        location: "Cascade Basecamp, Seattle, WA",
        progress: 48,
        price: 35,
        image: makeArtwork("#E0E7FF", "#C7D2FE", "#FCE7F3", "#6366F1"),
    },
    {
        id: 12,
        title: "Minimalist Design Forum",
        category: "Art & Design",
        status: "active",
        date: "June 18, 2029",
        time: "11:00 AM",
        month: "June 2029",
        location: "SoHo Creative Loft, New York, NY",
        progress: 62,
        price: 55,
        image: makeArtwork("#F3E8FF", "#E0E7FF", "#FDF2F8", "#A855F7"),
    },

    // --- Draft Events ---
    {
        id: 13,
        title: "Autumn Couture Preview",
        category: "Fashion",
        status: "draft",
        date: "June 24, 2029",
        time: "5:00 PM",
        month: "June 2029",
        location: "Atelier Pavilion, Los Angeles, CA",
        progress: 20,
        price: 120,
        image: makeArtwork("#FCE7F3", "#F5D0FE", "#DDD6FE", "#EC4899"),
    },
    {
        id: 14,
        title: "Mindful Breathwork Retreat",
        category: "Health & Wellness",
        status: "draft",
        date: "May 30, 2029",
        time: "8:30 AM",
        month: "May 2029",
        location: "Serenity Cove, Austin, TX",
        progress: 15,
        price: 45,
        image: makeArtwork("#E0F2FE", "#EDE9FE", "#FCE7F3", "#818CF8"),
    },
    {
        id: 15,
        title: "Artisan Pastry & Roast Fair",
        category: "Food & Culinary",
        status: "draft",
        date: "June 28, 2029",
        time: "10:00 AM",
        month: "June 2029",
        location: "Harbor Market Hall, Boston, MA",
        progress: 30,
        price: 30,
        image: makeArtwork("#6B21A8", "#DB2777", "#FBCFE8", "#F9A8D4"),
    },

    // --- Past Events ---
    {
        id: 16,
        title: "Spring AI Builders Conference",
        category: "Technology",
        status: "past",
        date: "Apr 4, 2029",
        time: "9:00 AM",
        month: "Apr 2029",
        location: "Convention Center, Austin, TX",
        progress: 100,
        price: 85,
        image: makeArtwork("#1E1B5E", "#6D28D9", "#C084FC", "#F0ABFC"),
    },
    {
        id: 17,
        title: "Moonlight Jazz Collective",
        category: "Music",
        status: "past",
        date: "Apr 10, 2029",
        time: "7:30 PM",
        month: "Apr 2029",
        location: "Blue Note Hall, Chicago, IL",
        progress: 96,
        price: 55,
        image: makeArtwork("#172554", "#4338CA", "#A855F7", "#93C5FD"),
    },
    {
        id: 18,
        title: "Sculpture & Light Biennale",
        category: "Art & Design",
        status: "past",
        date: "Apr 14, 2029",
        time: "12:00 PM",
        month: "Apr 2029",
        location: "Civic Museum, Portland, OR",
        progress: 88,
        price: 25,
        image: makeArtwork("#DBEAFE", "#EDE9FE", "#FCE7F3", "#8B5CF6"),
    },
];

// Application State
const state = {
    status: "active",
    search: "",
    category: "all",
    month: "all",
    sortMode: "default", // default | price-asc | progress-desc
    viewMode: "grid",    // grid | list
    page: 1,
    pageSize: 8,
};

// DOM References
const eventsContainer = document.getElementById("eventsContainer");
const searchInput = document.getElementById("searchInput");
const categorySelect = document.getElementById("categorySelect");
const monthSelect = document.getElementById("monthSelect");
const sortFilterBtn = document.getElementById("sortFilterBtn");
const gridViewBtn = document.getElementById("gridViewBtn");
const listViewBtn = document.getElementById("listViewBtn");
const pageSizeSelect = document.getElementById("pageSizeSelect");
const totalCountText = document.getElementById("totalCountText");
const paginationControls = document.getElementById("paginationControls");
const tabPills = document.querySelectorAll(".tab-pill");

// Mobile Sidebar Drawer Elements
const sidebar = document.getElementById("sidebar");
const sidebarOverlay = document.getElementById("sidebarOverlay");
const openSidebarBtn = document.getElementById("openSidebarBtn");
const closeSidebarBtn = document.getElementById("closeSidebarBtn");

function updateTabCounts() {
    const activeCount = EVENTS_DATA.filter((e) => e.status === "active").length;
    const draftCount = EVENTS_DATA.filter((e) => e.status === "draft").length;
    const pastCount = EVENTS_DATA.filter((e) => e.status === "past").length;

    document.getElementById("countActive").textContent = String(activeCount);
    document.getElementById("countDraft").textContent = String(draftCount);
    document.getElementById("countPast").textContent = String(pastCount);
}

function getFilteredEvents() {
    const q = state.search.trim().toLowerCase();

    const filtered = EVENTS_DATA.filter((ev) => {
        if (ev.status !== state.status) return false;
        if (state.category !== "all" && ev.category !== state.category) return false;
        if (state.month !== "all" && ev.month !== state.month) return false;
        if (q) {
            const haystack = `${ev.title} ${ev.location} ${ev.category}`.toLowerCase();
            if (!haystack.includes(q)) return false;
        }
        return true;
    });

    if (state.sortMode === "price-asc") {
        return [...filtered].sort((a, b) => a.price - b.price);
    }
    if (state.sortMode === "progress-desc") {
        return [...filtered].sort((a, b) => b.progress - a.progress);
    }
    return filtered;
}

function createEventCardHTML(ev) {
    const statusLabel = ev.status.charAt(0).toUpperCase() + ev.status.slice(1);
    const dotClass =
        ev.status === "draft"
            ? "status-dot status-dot--draft"
            : ev.status === "past"
              ? "status-dot status-dot--past"
              : "status-dot";

    return `
        <article class="event-card" data-event-id="${ev.id}">
            <div class="event-card__media">
                <img class="event-card__img" src="${ev.image}" alt="${ev.title}" loading="lazy" />
                <div class="event-card__chips">
                    <span class="chip">${ev.category}</span>
                    <span class="chip chip--status">
                        <span class="${dotClass}" aria-hidden="true"></span>
                        ${statusLabel}
                    </span>
                </div>
            </div>

            <div class="event-card__body">
                <div class="event-card__date">${ev.date} &mdash; ${ev.time}</div>
                <h2 class="event-card__title" title="${ev.title}">${ev.title}</h2>
                <div class="event-card__location" title="${ev.location}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                        <path d="M12 21s-6-5.33-6-10a6 6 0 1112 0c0 4.67-6 10-6 10z" />
                        <circle cx="12" cy="11" r="2.2" />
                    </svg>
                    <span>${ev.location}</span>
                </div>
            </div>

            <div class="event-card__footer">
                <div class="progress-wrap">
                    <div class="progress-track">
                        <div class="progress-fill" style="width: ${ev.progress}%"></div>
                    </div>
                    <span class="progress-pct">${ev.progress}%</span>
                </div>
                <div class="event-card__price">$${ev.price}</div>
            </div>
        </article>
    `;
}

function renderPagination(totalItems) {
    const totalPages = Math.max(1, Math.ceil(totalItems / state.pageSize));
    if (state.page > totalPages) state.page = totalPages;

    const buttons = [];

    // Prev button
    buttons.push(`
        <button class="page-btn" type="button" data-page="${state.page - 1}" ${state.page <= 1 ? "disabled" : ""} aria-label="Previous page">
            &lsaquo;
        </button>
    `);

    for (let i = 1; i <= totalPages; i++) {
        buttons.push(`
            <button
                class="page-btn ${i === state.page ? "page-btn--active" : ""}"
                type="button"
                data-page="${i}"
                aria-current="${i === state.page ? "page" : "false"}"
            >
                ${i}
            </button>
        `);
    }

    // Next button (dark navy circle)
    buttons.push(`
        <button class="page-btn page-btn--next" type="button" data-page="${state.page + 1}" ${state.page >= totalPages ? "disabled" : ""} aria-label="Next page">
            &rsaquo;
        </button>
    `);

    paginationControls.innerHTML = buttons.join("");
}

function render() {
    const filtered = getFilteredEvents();
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / state.pageSize));
    if (state.page > totalPages) state.page = totalPages;

    const start = (state.page - 1) * state.pageSize;
    const paged = filtered.slice(start, start + state.pageSize);

    eventsContainer.className = state.viewMode === "list" ? "events-grid events-grid--list" : "events-grid";

    if (paged.length === 0) {
        eventsContainer.innerHTML = `
            <div class="empty-state">
                No events match your current filters. Try clearing the search or choosing another category.
            </div>
        `;
    } else {
        eventsContainer.innerHTML = paged.map(createEventCardHTML).join("");
    }

    totalCountText.textContent = String(total);
    renderPagination(total);
}

// ==========================================================================
// EVENT LISTENERS
// ==========================================================================

// Status tabs (Active / Draft / Past)
tabPills.forEach((pill) => {
    pill.addEventListener("click", () => {
        tabPills.forEach((p) => {
            p.classList.remove("tab-pill--active");
            p.setAttribute("aria-selected", "false");
        });
        pill.classList.add("tab-pill--active");
        pill.setAttribute("aria-selected", "true");

        state.status = pill.dataset.status;
        state.page = 1;
        render();
    });
});

// Live search
searchInput.addEventListener("input", (e) => {
    state.search = e.target.value;
    state.page = 1;
    render();
});

// Category dropdown
categorySelect.addEventListener("change", (e) => {
    state.category = e.target.value;
    state.page = 1;
    render();
});

// Month dropdown
monthSelect.addEventListener("change", (e) => {
    state.month = e.target.value;
    state.page = 1;
    render();
});

// Sort button cycle
sortFilterBtn.addEventListener("click", () => {
    const order = ["default", "progress-desc", "price-asc"];
    const nextIdx = (order.indexOf(state.sortMode) + 1) % order.length;
    state.sortMode = order[nextIdx];
    const labels = {
        default: "Sort: Default",
        "progress-desc": "Sort: Highest Booked %",
        "price-asc": "Sort: Lowest Price",
    };
    sortFilterBtn.title = labels[state.sortMode];
    state.page = 1;
    render();
});

// Grid / List toggle
gridViewBtn.addEventListener("click", () => {
    state.viewMode = "grid";
    gridViewBtn.classList.add("view-toggle__btn--active");
    listViewBtn.classList.remove("view-toggle__btn--active");
    render();
});

listViewBtn.addEventListener("click", () => {
    state.viewMode = "list";
    listViewBtn.classList.add("view-toggle__btn--active");
    gridViewBtn.classList.remove("view-toggle__btn--active");
    render();
});

// Showing N dropdown
pageSizeSelect.addEventListener("change", (e) => {
    state.pageSize = Number(e.target.value);
    state.page = 1;
    render();
});

// Pagination click delegation
paginationControls.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-page]");
    if (!btn || btn.disabled) return;
    state.page = Number(btn.dataset.page);
    render();
});

// Sidebar active highlight (visual demo)
document.querySelectorAll(".nav-item").forEach((link) => {
    link.addEventListener("click", (e) => {
        e.preventDefault();
        document.querySelectorAll(".nav-item").forEach((el) => el.classList.remove("nav-item--active"));
        link.classList.add("nav-item--active");
        closeDrawer();
    });
});

// Mobile Drawer Toggle
function openDrawer() {
    sidebar.classList.add("sidebar--open");
    sidebarOverlay.classList.add("sidebar-overlay--visible");
}

function closeDrawer() {
    sidebar.classList.remove("sidebar--open");
    sidebarOverlay.classList.remove("sidebar-overlay--visible");
}

openSidebarBtn.addEventListener("click", openDrawer);
closeSidebarBtn.addEventListener("click", closeDrawer);
sidebarOverlay.addEventListener("click", closeDrawer);

// Initial render
updateTabCounts();
render();

// Optional live sync with Spring Boot REST API (falls back gracefully to local EVENTS_DATA when offline)
(async function syncFromJavaBackend() {
    try {
        const res = await fetch("http://localhost:8080/api/events", { headers: { Accept: "application/json" } });
        if (!res.ok) return;
        const apiEvents = await res.json();
        if (!Array.isArray(apiEvents) || apiEvents.length === 0) return;

        const mapped = apiEvents.map((ev) => {
            const total = Math.max(1, ev.totalSeats || 100);
            const sold = Math.max(0, total - (ev.availableSeats ?? total));
            const pct = Math.min(100, Math.round((sold / total) * 100));
            const dt = ev.startTime ? new Date(ev.startTime) : new Date();
            const dateStr = dt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
            const timeStr = dt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
            return {
                id: ev.id,
                title: ev.title,
                category: ev.formatName || ev.category,
                status: ev.status === "PUBLISHED" ? "active" : ev.status === "DRAFT" ? "draft" : "past",
                date: dateStr,
                time: timeStr,
                month: dt.toLocaleDateString("en-US", { month: "short", year: "numeric" }),
                location: ev.venue ? `${ev.venue.name}, ${ev.venue.city}` : "TBA",
                progress: pct,
                price: ev.ticketPrice ?? 0,
                image: makeArtwork("#EAE4FF", "#D8C8FA", "#F5D0FE", "#9333EA"),
            };
        });
        EVENTS_DATA.splice(0, EVENTS_DATA.length, ...mapped);
        updateTabCounts();
        render();
    } catch {
        // Offline / file:// fallback: keep built-in EVENTS_DATA
    }
})();
