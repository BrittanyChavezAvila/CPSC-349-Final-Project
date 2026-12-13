// Artwork submission for add.html: compresses the image and
// saves the new piece to localStorage.

// Only signed-in users can add artwork
if (!currentUser) location.replace("account.html");

const form = document.querySelector("#art-form");
const message = document.querySelector("#form-message");

// Shrink the image so it fits in browser storage
async function resize(file) {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1000 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d");
    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.8);
}

// Build the artwork record, save it, then show its details page
form.addEventListener("submit", async event => {
    event.preventDefault();
    const data = new FormData(form);
    // Get a form field without extra spaces
    const text = field => data.get(field).trim();
    const button = form.querySelector("button");
    // Prevent double submissions while the image is processed
    button.disabled = true;

    try {
        const work = {
            id: crypto.randomUUID(), owner: currentUser,
            title: text("title"), category: text("category"), medium: text("medium"),
            year: text("year"), description: text("description"), alt: text("alt"),
            image: await resize(data.get("image"))
        };
        write("artfolio-works", [...read("artfolio-works", []), work]);
        location.href = "artwork.html?id=" + work.id;
    } catch (error) {
        message.textContent = error.name === "QuotaExceededError"
            ? "Browser storage is full. Delete a piece and try again."
            : "That image could not be saved. Try a JPG, PNG, or WebP file.";
        button.disabled = false;
    }
});
