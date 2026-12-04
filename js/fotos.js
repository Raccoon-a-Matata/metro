// ================= GALLERY =================

fetch("data/fotos.json")
    .then(response => response.json())
    .then(data => {

        // Sort photos from newest to oldest
        const photos = data.photos.sort((a, b) => {

        const [dayA, monthA, yearA] = a.date.split("-");
        const [dayB, monthB, yearB] = b.date.split("-");

        const dateA = new Date(yearA, monthA - 1, dayA);
        const dateB = new Date(yearB, monthB - 1, dayB);

        return dateB - dateA;});


        // ================= HOMEPAGE =================

        const recentGallery = document.getElementById("recent-gallery");

        if (recentGallery) {

            // Only show the 6 most recent photos
            const recentPhotos = photos.slice(0, 6);

recentPhotos.forEach(photo => {

    const wrapper = document.createElement("div");
    wrapper.className = "photo";

    const image = document.createElement("img");

    image.src = `afbeeldingen/gallerij/${photo.file}`;
    image.alt = photo.title;

    wrapper.appendChild(image);
    recentGallery.appendChild(wrapper);

});

        }


        // ================= FULL GALLERY =================

        const fullGallery = document.getElementById("full-gallery");

        if (fullGallery) {

            photos.forEach(photo => {

                const image = document.createElement("img");

                image.src = `afbeeldingen/${photo.file}`;
                image.alt = photo.title;

                fullGallery.appendChild(image);

            });

        }

    })
    .catch(error => {
        console.error("Could not load gallery:", error);
    });