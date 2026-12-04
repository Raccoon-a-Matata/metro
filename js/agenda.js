document.addEventListener("DOMContentLoaded", () => {
    loadAgenda();
});

async function loadAgenda() {

    const container = document.getElementById("agenda");

    if (!container) return;

    try {

        const response = await fetch("data/agenda.json");
        const events = await response.json();

        const today = new Date();

        // Remove the time so today counts as today
        today.setHours(0, 0, 0, 0);

        const upcoming = events
            .filter(event => parseDate(event.date) >= today)
            .sort((a, b) => parseDate(a.date) - parseDate(b.date))
            .slice(0, 3);

        container.innerHTML = "";

        if (upcoming.length === 0) {

            container.innerHTML =
                "<p>Er zijn momenteel geen geplande optredens.</p>";

            return;
        }

        upcoming.forEach(event => {

            const card = document.createElement("div");
        card.className = "event";
//            <p>${event.description}</p>
        card.innerHTML = `
            <h3>${event.title}</h3>
            <p>${formatDate(event.date)}</p>
            <p>${event.location} | ${event.time}</p>`;

        container.appendChild(card);
    });

    } catch (error) {

        console.error(error);

        container.innerHTML =
            "<p>Agenda kon niet worden geladen.</p>";

    }

}

function formatDate(dateString) {

    const date = parseDate(dateString);

    return date.toLocaleDateString("nl-NL", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

}

function parseDate(dateString) {

    const [day, month, year] = dateString.split("-");

    return new Date(year, month - 1, day);
}