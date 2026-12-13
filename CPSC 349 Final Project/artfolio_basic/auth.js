// Shared helpers for every page: localStorage access, the current
// session, saved uploads, and the login-aware navigation links.
// Load after works.js and before the page's own script.

// Browser-only accounts and uploads. A class demo, not real security.
// Read a JSON value; return the fallback if it is missing or unreadable

const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
};
// Save a value as a JSON string
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

// A session only counts if it matches a registered account
const users = read("artfolio-users", {});
const sessionName = read("artfolio-session", null);
const currentUser = Object.hasOwn(users, sessionName) ? sessionName : null;

// Add uploaded pieces to the built-in artwork
artworks.push(...read("artfolio-works", []));

// Add a link to the header and mark it if it is the current page
const nav = document.querySelector(".site-header nav");
function navLink(text, href) {
    const link = document.createElement("a");
    link.textContent = text;
    link.href = href;
    if (location.pathname.endsWith(href)) link.setAttribute("aria-current", "page");
    nav.append(link);
    return link;
}

// Signed-in users get Add art and Log out; visitors get Log in
if (currentUser) {
    navLink("Add art", "add.html");
    navLink("Log out (" + currentUser + ")", "index.html").addEventListener("click", () => {
        localStorage.removeItem("artfolio-session");
    });
} else {
    navLink("Log in", "account.html");
}
