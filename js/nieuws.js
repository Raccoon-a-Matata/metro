let news = [];
let events = [];

let currentPhotos = [];
let currentPhoto = 0;

// ========================================
// LOAD JSON
// ========================================

fetch("data/nieuws.json")


.then(response => response.json())

.then(data => {

    news = data.news || [];
    events = data.events || [];

    showLatest();
    showAllNews();
    showAllEvents();
    showGallerij();

})

.catch(error => {

    console.error("Could not load nieuws.json:", error);

});


// ========================================
// DATE
// ========================================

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

// ========================================
// CREATE PHOTO FILENAMES
// ========================================

function getPhotos(event) {


let photos = [];

for (let i = 1; i <= event.numberOfImages; i++) {

    photos.push(
        event.folder + i + ".jpg"
    );

}

return photos;


}

// ========================================
// NEWS ITEM
// ===================================

function createNewsItem(item) {

    // Join all paragraphs together
    const fullText = item.text.join("\n\n");

    // Number of characters shown before "Read more"
    const previewLength = 350;

    const isLongText = fullText.length > previewLength;

    const previewText = isLongText
        ? fullText.substring(0, previewLength) + "..."
        : fullText;


    return `

        <article class="news-item">

            <img
                src="${item.image}"
                alt="${item.title}"
            >

            <div>

                <h2>${item.title}</h2>
                
                <small>
                    ${formatDate(item.date)}
                </small>

                <p class="news-text">

                    <span class="preview-text">
                        ${previewText}
                    </span>

                    ${
                        isLongText
                        ? `
                            <span
                                class="full-text"
                                style="display: none;"
                            >
                                ${item.text.join("<br><br>")}
                            </span>

                            <button
                                class="read-more"
                                type="button"
                                onclick="toggleNewsText(this)"
                            >
                                Lees meer
                            </button>
                        `
                        : ""
                    }

                </p>

            </div>

        </article>

    `;

}

// ========================================
// READ MORE / READ LESS
// ========================================

function toggleNewsText(button) {

    const newsText = button.closest(".news-text");

    const previewText =
        newsText.querySelector(".preview-text");

    const fullText =
        newsText.querySelector(".full-text");


    if (fullText.style.display === "none") {

        // Show full text
        previewText.style.display = "none";
        fullText.style.display = "inline";

        button.textContent = "Lees minder";

    } else {

        // Show preview
        previewText.style.display = "inline";
        fullText.style.display = "none";

        button.textContent = "Lees meer";

    }

}


// ========================================
// EVENT ITEM
// ========================================

function createEventItem(event) {
    const photos = getPhotos(event);

    return `
        <article class="news-item event-item">

            <img
                src="${photos[0]}"
                alt="${event.title}"
            >

            <div>

                <h2>${event.title}</h2>

                <small>
                    ${formatDate(event.date)}
                </small>

                <p class="news-text">
                    Bekijk <a href="gallerij.html?event=${encodeURIComponent(event.title)}#gallery">hier</a> de foto's van het optreden.
                </p>

            </div>

        </article>
    `;
}


// ========================================
// LATEST 3
// ========================================

function showLatest() {


const latest = document.getElementById("latest");

if (!latest) return;


let allItems = [

    ...news.map(item => ({
        ...item,
        type: "news"
    })),

    ...events.map(event => ({
        ...event,
        type: "event"
    }))

];


allItems.sort((a, b) => {

    return new Date(b.date) - new Date(a.date);

});


const newest = allItems.slice(0, 3);


latest.innerHTML = newest.map(item => {

    if (item.type === "news") {

        return createNewsItem(item);

    }

    return createEventItem(item);

}).join("");


}

// ========================================
// ALL NEWS
// ========================================

let newsPage = 1;
let newsPerPage = 5;

function showAllNews() {
    const container = document.getElementById("all-news");

    if (!container) return;

    // Sort newest first
    news.sort((a, b) => {
        return new Date(b.date) - new Date(a.date);
    });

    const itemsToShow = news.slice(0, newsPage * newsPerPage);

    container.innerHTML = itemsToShow
        .map(item => createNewsItem(item))
        .join("");

    // Remove old button
    const oldButton = document.getElementById("load-more-news");
    if (oldButton) {
        oldButton.remove();
    }

    // Only show button if there are more articles
    if (itemsToShow.length < news.length) {
        const button = document.createElement("button");

        button.id = "load-more-news";
        button.textContent = "Meer laden";
        button.className = "btn btn-outline";

        button.addEventListener("click", () => {
            newsPage++;
            showAllNews();
        });

        container.parentElement.appendChild(button);
    }
}

// ========================================
// ALL EVENTS
// ========================================

function showAllEvents() {


const container =
    document.getElementById("all-events");

if (!container) return;


events.sort((a, b) => {

    return new Date(b.date) - new Date(a.date);

});


container.innerHTML = events
    .map(event => createEventItem(event))
    .join("");


}

// ========================================
// GALLERY PAGE
// ========================================

function showGallerij() {


const gallery =
    document.getElementById("gallery");

if (!gallery) return;


const params =
    new URLSearchParams(window.location.search);


const eventTitle =
    params.get("event");


const event =
    events.find(item => item.title === eventTitle);


if (!event) {

    gallery.innerHTML =
        "<p>Event not found.</p>";

    return;

}


currentPhotos = getPhotos(event);


gallery.innerHTML = `

    <h2>${event.title}</h2>

    <p>${formatDate(event.date)}, ${event.location}</p>

    <div class="photo-grid">

        ${currentPhotos.map((photo, index) => `

            <img
                src="${photo}"
                alt="${event.title} photo ${index + 1}"
                data-index="${index}"
            >

        `).join("")}

    </div>

`;


// Make each photo clickable

const images =
    gallery.querySelectorAll(".photo-grid img");


images.forEach((image, index) => {

    image.addEventListener("click", function() {

        openLightbox(index);

    });

});


}

// ========================================
// OPEN LIGHTBOX
// ========================================

function openLightbox(index) {


currentPhoto = index;


const lightbox =
    document.getElementById("lightbox");


const largeImage =
    document.getElementById("large-image");


largeImage.src =
    currentPhotos[currentPhoto];


lightbox.style.display = "flex";


}

// ========================================
// CLOSE LIGHTBOX
// ========================================

function closeLightbox() {


const lightbox =
    document.getElementById("lightbox");


lightbox.style.display = "none";


}

// ========================================
// NEXT PHOTO
// ========================================

function nextPhoto() {


currentPhoto++;


if (currentPhoto >= currentPhotos.length) {

    currentPhoto = 0;

}


updateLargeImage();


}

// ========================================
// PREVIOUS PHOTO
// ========================================

function previousPhoto() {


currentPhoto--;


if (currentPhoto < 0) {

    currentPhoto =
        currentPhotos.length - 1;

}


updateLargeImage();


}

// ========================================
// UPDATE LARGE IMAGE
// ========================================

function updateLargeImage() {


const largeImage =
    document.getElementById("large-image");


largeImage.src =
    currentPhotos[currentPhoto];


}

// ========================================
// LIGHTBOX BUTTONS
// ========================================

document.addEventListener("DOMContentLoaded", function() {


const previous =
    document.getElementById("previous");

const next =
    document.getElementById("next");

const close =
    document.getElementById("close");


if (previous) {

    previous.addEventListener(
        "click",
        previousPhoto
    );

}


if (next) {

    next.addEventListener(
        "click",
        nextPhoto
    );

}


if (close) {

    close.addEventListener(
        "click",
        closeLightbox
    );

}


});

// ========================================
// KEYBOARD NAVIGATION
// ========================================

document.addEventListener("keydown", function(event) {


const lightbox =
    document.getElementById("lightbox");


if (!lightbox) return;


if (lightbox.style.display !== "flex") {

    return;

}


if (event.key === "ArrowRight") {

    nextPhoto();

}


if (event.key === "ArrowLeft") {

    previousPhoto();

}


if (event.key === "Escape") {

    closeLightbox();

}


});
