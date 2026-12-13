// Gallery (filters and favorites) and the artwork details page.
// Each section runs only if its container exists on the current page.

const grid = document.querySelector("[data-gallery]");

// Gallery page
if (grid) {
    const filters = document.querySelector(".filters");
    const status = document.querySelector("#gallery-status");
    const template = document.querySelector("#card-template");
    const storageKey = "artfolio-favorites";
    // A Set keeps each saved artwork id only once
    let favorites = new Set();

    try {
        const saved = JSON.parse(localStorage.getItem(storageKey));
        if (Array.isArray(saved)) {
            favorites = new Set(saved);
        }
    } catch {
        // Favorites still work during this visit if storage is unavailable.
    }

    // Show a filled or outlined heart and report the state to screen readers
    function updateHeart(button, id) {
        const isSaved = favorites.has(id);
        button.textContent = isSaved ? "♥" : "♡";
        button.setAttribute("aria-pressed", String(isSaved));
    }

    // Build one gallery card from the HTML template
    function artworkCard(work, category) {
        const card = template.content.cloneNode(true);
        const link = card.querySelector("a");
        link.href = "artwork.html?id=" + encodeURIComponent(work.id);

        const image = card.querySelector("img");
        image.src = work.image;
        image.alt = work.alt;
        card.querySelector("h3").textContent = work.title;
        card.querySelector(".medium").textContent = work.medium;

        const heart = card.querySelector(".favorite-button");
        heart.setAttribute("aria-label", "Favorite " + work.title);
        updateHeart(heart, work.id);

        // Toggle the favorite and save the change
        heart.addEventListener("click", () => {
            if (favorites.has(work.id)) {
                favorites.delete(work.id);
            } else {
                favorites.add(work.id);
            }

            try {
                localStorage.setItem(storageKey, JSON.stringify([...favorites]));
            } catch {
                // Keep the change for this visit if storage is unavailable.
            }

            if (category === "Saved") {
                showCategory("Saved");
                filters.querySelector('[aria-pressed="true"]').focus();
            } else {
                updateHeart(heart, work.id);
            }
        });

        return card;
    }

    // Show the artwork matching a filter and update the count
    function showCategory(category) {
        let results = artworks;

        if (category === "Saved") {
            results = artworks.filter(work => favorites.has(work.id));
        } else if (category ===  "My art") {
            results = artworks.filter(work => work.owner === currentUser);
        } else if (category !== "All work") {
            results = artworks.filter(work => work.category === category);
        }

        grid.replaceChildren(...results.map(work => artworkCard(work, category)));

        status.textContent = category === "Saved" && results.length === 0
            ? "No favorites yet. Use the heart on an artwork to save it."
            : results.length + (results.length === 1 ? " artwork" : " artworks");

        for (const button of filters.querySelectorAll("button")) {
            button.setAttribute("aria-pressed", String(button.textContent === category));
        }
    }

    // Show the artwork matching a filter and update the count
    const categories = [...new Set(artworks.map(work => work.category))];

    for (const category of ["All work", ...categories, "Saved", ...(currentUser ? ["My art"] : [])]) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = category;
        button.addEventListener("click", () => showCategory(category));
        filters.append(button);
    }

    showCategory("All work");
}

// Details page: the id in the URL chooses which artwork to show
const detail = document.querySelector("[data-detail]");
if (detail) {
    const id = new URLSearchParams(window.location.search).get("id");
    const work = artworks.find(w => w.id === id);
    if (work) {
        const image = detail.querySelector("img");
        image.src = work.image;
        image.alt = work.alt;
        for (const field of ["title", "category", "description", "medium", "year"]) {
            detail.querySelector("[data-" + field + "]").textContent = work[field];
        }
        document.title = work.title + " | Artfolio";
        detail.hidden = false;

        // Only the owner sees the delete button
        if (currentUser && work.owner === currentUser) {
            const remove = document.createElement("button");
            remove.type = "button";
            remove.textContent = "Delete artwork";
            remove.addEventListener("click", () => {
                // A second click confirms
                if (remove.textContent === "Delete artwork") {
                    remove.textContent = "Click again to delete";
                    return;
                }
                write("artfolio-works", read("artfolio-works", []).filter(w => w.id !== work.id));
                location.href = "gallery.html";
            });
            detail.querySelector(".detail-copy").append(remove);
        }
    } else {
        document.querySelector("#missing-artwork").hidden = false;
        document.title = "Artwork unavailable | Artfolio";
    }
}