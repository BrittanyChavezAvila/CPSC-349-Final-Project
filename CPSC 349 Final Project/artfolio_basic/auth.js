// Browser-only accounts and uploads. A class demo, not real security.
const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
};
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

const users = read("artfolio-users", {});
const sessionName = read("artfolio-session", null);
const currentUser = Object.hasOwn(users, sessionName) ? sessionName : null;

// Add uploaded pieces to the built-in artwork
artworks.push(...read("artfolio-works", []));

const nav = document.querySelector(".site-header nav");
function navLink(text, href) {
    const link = document.createElement("a");
    link.textContent = text;
    link.href = href;
    if (location.pathname.endsWith(href)) link.setAttribute("aria-current", "page");
    nav.append(link);
    return link;
}

if (currentUser) {
    navLink("Add art", "add.html");
    navLink("Log out (" + currentUser + ")", "index.html").addEventListener("click", () => {
        localStorage.removeItem("artfolio-session");
    });
} else {
    navLink("Log in", "account.html");
}
