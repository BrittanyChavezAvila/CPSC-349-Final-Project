// Registration and login for account.html.
// Passwords are never stored as plain text, only as a salted hash.

const form = document.querySelector("#account-form");
const message = document.querySelector("#form-message");
// Convert raw bytes to a hex string so they can be stored
const toHex = bytes => [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, "0")).join("");

// Derive a 256-bit hash with PBKDF2 (SHA-256, 100,000 iterations)
async function hashPassword(password, salt) {
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
    return toHex(await crypto.subtle.deriveBits(
        { name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: 100000 }, key, 256));
}

// One form handles both buttons: "Log in" and "Create account"
form.addEventListener("submit", async event => {
    event.preventDefault();
    const creating = event.submitter.value === "signup";
    // Usernames are not case-sensitive
    const name = form.username.value.trim().toLowerCase();
    const password = form.password.value;
    const accounts = read("artfolio-users", {});
    const exists = Object.hasOwn(accounts, name);

    try {
        // Sign up: validate, then save a new random salt and the hash.
        // Log in: hash the typed password with the saved salt and compare.
        if (creating) {
            if (exists) throw new Error("That username is taken. Try another.");
            if (password.length < 8) throw new Error("Use at least 8 characters for your password.");
            const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
            accounts[name] = { salt, hash: await hashPassword(password, salt) };
            write("artfolio-users", accounts);
        } else if (!exists || accounts[name].hash !== await hashPassword(password, accounts[name].salt)) {
            throw new Error("Username or password is incorrect.");
        }
        // Start the session and open the gallery
        write("artfolio-session", name);
        location.href = "gallery.html";
    } catch (error) {
        message.textContent = error.message;
    }
});
