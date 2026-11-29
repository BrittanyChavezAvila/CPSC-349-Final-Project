function artworkCard(work) {
    const card = document.querySelector("#card-template").content.cloneNode(true);
    const link = card.querySelector("a");
    link.href = "artwork.html?id=" + encodeURIComponent(work.id);
    const image = card.querySelector("img");
    image.src = work.image;
    image.alt = work.alt;
    card.querySelector("h3").textContent = work.title;
    card.querySelector(".medium").textContent = work.medium;
    return card;    
}

const grid = document.querySelector("[data-gallery]");
if (grid) {
    const filters = document.querySelector(".filters");
    const status = document.querySelector("#gallery-status");

    function showCategory(category) {
        const results = category === "All work"
            ? artworks
            : artworks.filter(work => work.category === category);
        
        grid.replaceChildren(...results.map(artworkCard));
        status.textContent = results.length + (results.length === 1 ? " artwork" : " artworks");
        for (const button of filters.querySelectorAll("button")) {
            button.setAttribute("aria-pressed", String(button.textContent === category));
        }
    }

    for (const category of ["All work", ...new Set(artworks.map(work => work.category))]) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = category;
        button.addEventListener("click", () => showCategory(category));
        filters.append(button);
    }
    showCategory("All work");
}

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
    } else {
        document.querySelector("#missing-artwork").hidden = false;
        document.title = "Artwork unavailable | Artfolio";
    }
}