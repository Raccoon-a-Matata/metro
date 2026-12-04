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


let allPartners = [];

async function loadPartners() {
    const container = document.getElementById("partners");

    if (!container) return;

    try {
        const response = await fetch("data/partners.json");

        if (!response.ok) {
            throw new Error("Partners konden niet worden geladen.");
        }

        allPartners = await response.json();

        displayPartners();

    } catch (error) {
        console.error(error);
        container.innerHTML = "<p>Partners konden niet worden geladen.</p>";
    }
}

function displayPartners() {
    const container = document.getElementById("partners");

    if (!container) return;

    // Clear the container first
    container.innerHTML = "";

    allPartners.forEach(partner => {
        const card = document.createElement("div");
        card.className = "partner";

        card.innerHTML = `
            <img 
                src="afbeeldingen/sponsors/${partner.logo}" 
                alt="Logo van ${partner.naam}"
                class="partner-logo"
            >
            <h3>${partner.naam}</h3>
        `;
        container.appendChild(card);
    });
}

// Load the partners when the page is ready
loadPartners();