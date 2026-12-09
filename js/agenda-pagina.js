
document.addEventListener("DOMContentLoaded", () => {

    loadFullAgenda();

    const filterButtons = document.querySelectorAll(".filter-button");

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {

            const band = button.dataset.band;

            // Remove active state from all buttons
            filterButtons.forEach(btn => {
                btn.classList.remove("active");
            });

            // Make clicked button active
            button.classList.add("active");

            // Display selected events
            displayEvents(band);
        });
    });
});


let allEvents = [];

// Number of past events shown at a time
const pastEventsPerLoad = 10;

// Number of past events currently displayed
let pastEventsShown = 0;


// =========================================================
// LOAD AGENDA
// =========================================================

async function loadFullAgenda() {

    const container = document.getElementById("full-agenda");

    if (!container) return;

    try {

        const response = await fetch("data/agenda.json");

        if (!response.ok) {
            throw new Error("Agenda kon niet worden geladen.");
        }

        allEvents = await response.json();

        displayEvents("all");

    } catch (error) {

        console.error(error);

        container.innerHTML =
            "<p>Agenda kon niet worden geladen.</p>";
    }
}


// =========================================================
// DISPLAY EVENTS
// =========================================================

function displayEvents(band) {

    const container =
        document.getElementById("full-agenda");

    const controls =
        document.getElementById("past-events-controls");

    if (!container || !controls) return;


    // Reset past events
    pastEventsShown = 0;


    // =====================================================
    // TODAY
    // =====================================================

    const today = new Date();

    today.setHours(0, 0, 0, 0);


    // =====================================================
    // UPCOMING EVENTS
    // =====================================================

    let upcoming = allEvents.filter(event => {

        return parseDate(event.date) >= today;

    });


    // Apply band filter
    if (band !== "all") {

        upcoming = upcoming.filter(event => {

            return event.band === band;

        });

    }


    // Sort upcoming events:
    // soonest first
    upcoming.sort((a, b) => {

        return parseDate(a.date) - parseDate(b.date);

    });


    // =====================================================
    // PAST EVENTS
    // =====================================================

    let past = allEvents.filter(event => {

        return parseDate(event.date) < today;

    });


    // Apply band filter
    if (band !== "all") {

        past = past.filter(event => {

            return event.band === band;

        });

    }


    // Sort past events:
    // newest first
    past.sort((a, b) => {

        return parseDate(b.date) - parseDate(a.date);

    });


    // =====================================================
    // DISPLAY UPCOMING EVENTS
    // =====================================================

    container.innerHTML = "";


    if (upcoming.length === 0) {

        container.innerHTML =
            "<p>Er zijn geen geplande optredens voor deze selectie.</p>";

    } else {

        upcoming.forEach(event => {

            container.appendChild(
                createEventCard(event)
            );

        });

    }


    // =====================================================
    // CLEAR PAST EVENTS AREA
    // =====================================================

    controls.innerHTML = "";


    // If there are no past events,
    // don't create the checkbox
    if (past.length === 0) {
        return;
    }


    // =====================================================
    // CHECKBOX
    // =====================================================

    const toggleWrapper =
        document.createElement("div");

    toggleWrapper.className =
        "past-events-toggle";

    toggleWrapper.innerHTML = `
        <label>
            <input type="checkbox" id="showPastEvents">
            Toon eerdere optredens
        </label>
    `;

    controls.appendChild(toggleWrapper);


    // =====================================================
    // PAST EVENTS GRID
    // =====================================================

    const pastContainer =
        document.createElement("div");

    pastContainer.id =
        "past-events";

    // IMPORTANT:
    // Use the exact same grid class
    // as the upcoming events
    pastContainer.className =
        "agenda-grid";

    pastContainer.style.display =
        "none";

    controls.appendChild(pastContainer);


    // =====================================================
    // LOAD MORE BUTTON
    // =====================================================

    const loadMoreButton =
    document.createElement("button");

    loadMoreButton.classList.add("btn", "btn-orange");

    loadMoreButton.id =
        "load-more-events";

    loadMoreButton.textContent =
        "Laad meer";

    loadMoreButton.style.display =
        "none";

    controls.appendChild(loadMoreButton);


    // =====================================================
    // CHECKBOX BEHAVIOUR
    // =====================================================

    const checkbox =
        document.getElementById("showPastEvents");


    checkbox.addEventListener("change", () => {

        if (checkbox.checked) {

            // Show past event grid
            pastContainer.style.display = "grid";


            // Reset
            pastEventsShown = 0;

            pastContainer.innerHTML = "";


            // Load first 10 events
            loadMorePastEvents(
                past,
                pastContainer,
                loadMoreButton
            );

        } else {

            // Hide past events
            pastContainer.style.display = "none";


            // Hide button
            loadMoreButton.style.display = "none";

        }

    });


    // =====================================================
    // LOAD MORE BUTTON
    // =====================================================

    loadMoreButton.addEventListener("click", () => {

        loadMorePastEvents(
            past,
            pastContainer,
            loadMoreButton
        );

    });
}


// =========================================================
// LOAD MORE PAST EVENTS
// =========================================================

function loadMorePastEvents(
    past,
    pastContainer,
    loadMoreButton
) {

    const start =
        pastEventsShown;

    const end =
        pastEventsShown + pastEventsPerLoad;


    const eventsToAdd =
        past.slice(start, end);


    // =====================================================
    // ADD EVENTS
    // =====================================================

    eventsToAdd.forEach(event => {

        const year =
            parseDate(event.date).getFullYear();


        // -------------------------------------------------
        // YEAR DIVIDER
        // -------------------------------------------------

        /*
         * Check if this year already has a divider.
         *
         * The year divider is a direct child of the grid,
         * just like the event cards.
         */

        let yearDivider =
            pastContainer.querySelector(
                `.past-year-divider[data-year="${year}"]`
            );


        if (!yearDivider) {

            yearDivider =
                document.createElement("div");

            yearDivider.className =
                "past-year-divider";

            yearDivider.dataset.year =
                year;


            yearDivider.innerHTML = `
                <span>${year}</span>
            `;


            pastContainer.appendChild(
                yearDivider
            );
        }


        // -------------------------------------------------
        // EVENT CARD
        // -------------------------------------------------

        pastContainer.appendChild(
            createEventCard(event)
        );

    });


    // Update counter
    pastEventsShown +=
        eventsToAdd.length;


    // =====================================================
    // LOAD MORE BUTTON
    // =====================================================

    if (pastEventsShown >= past.length) {

        loadMoreButton.style.display =
            "none";

    } else {

        loadMoreButton.style.display =
            "block";

    }
}


// =========================================================
// CREATE EVENT CARD
// =========================================================

function createEventCard(event) {

    const card =
        document.createElement("div");

    card.className =
        "event";


    card.innerHTML = `
        <h3>${event.title}</h3>
        <p>${formatDate(event.date)}</p>
        <p>${event.location} | ${event.time}</p>
    `;


    return card;
}


// =========================================================
// PARSE DATE
// =========================================================

function parseDate(dateString) {

    const [day, month, year] =
        dateString.split("-");


    return new Date(
        year,
        month - 1,
        day
    );
}


// =========================================================
// FORMAT DATE
// =========================================================

function formatDate(dateString) {

    const date =
        parseDate(dateString);


    return date.toLocaleDateString(
        "nl-NL",
        {
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );
}
