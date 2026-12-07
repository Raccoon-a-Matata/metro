const menuToggle = document.querySelector(".menu-toggle");
const menu = document.querySelector(".nav-menu");
const backdrop = document.querySelector(".menu-backdrop");

function setMenuOpen(open) {
    menuToggle.setAttribute("aria-expanded", open);
    menu.classList.toggle("is-open", open);
    backdrop.classList.toggle("is-visible", open);
    document.body.classList.toggle("menu-is-open", open);
}

menuToggle.addEventListener("click", () => {
    const isOpen =
        menuToggle.getAttribute("aria-expanded") === "true";

    setMenuOpen(!isOpen);
});

backdrop.addEventListener("click", () => setMenuOpen(false));

menu.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => setMenuOpen(false));
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") setMenuOpen(false);
});