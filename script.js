/* =========================================================
   DAVID OLWANGU - PORTFOLIO INTERACTIONS
   This file controls the interactive features of the website.
   ========================================================= */

// Add a class so CSS can enable reveal animations only when JS works.
document.documentElement.classList.add("js-enabled");

document.addEventListener("DOMContentLoaded", () => {
    // Cache frequently used page elements.
    const body = document.body;
    const themeToggle = document.getElementById("themeToggle");
    const themeIcon = document.getElementById("themeIcon");
    const menuToggle = document.getElementById("menuToggle");
    const navigation = document.getElementById("navigation");
    const siteSearch = document.getElementById("siteSearch");
    const backToTop = document.getElementById("backToTop");
    const scrollProgress = document.getElementById("scrollProgress");

    /* -----------------------------------------------------
       1. LIGHT AND DARK THEME
       The selected theme is saved in localStorage so it
       remains selected when the visitor returns.
       ----------------------------------------------------- */
    const savedTheme = localStorage.getItem("portfolio-theme");

    if (savedTheme === "dark") {
        body.classList.add("dark-theme");
    }

    updateThemeButton();

    themeToggle?.addEventListener("click", () => {
        body.classList.toggle("dark-theme");

        const currentTheme = body.classList.contains("dark-theme") ? "dark" : "light";
        localStorage.setItem("portfolio-theme", currentTheme);
        updateThemeButton();
    });

    function updateThemeButton() {
        const darkModeIsActive = body.classList.contains("dark-theme");

        if (themeIcon) {
            themeIcon.textContent = darkModeIsActive ? "☀" : "☾";
        }

        if (themeToggle) {
            themeToggle.setAttribute(
                "aria-label",
                darkModeIsActive ? "Switch to light theme" : "Switch to dark theme"
            );
        }
    }

    /* -----------------------------------------------------
       2. MOBILE NAVIGATION
       Opens and closes the navigation menu on small screens.
       ----------------------------------------------------- */
    menuToggle?.addEventListener("click", () => {
        const menuIsOpen = navigation.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", String(menuIsOpen));
        menuToggle.setAttribute(
            "aria-label",
            menuIsOpen ? "Close navigation menu" : "Open navigation menu"
        );
        menuToggle.querySelector("span").textContent = menuIsOpen ? "×" : "☰";
    });

    // Close the mobile menu after a navigation link is selected.
    document.querySelectorAll(".nav-link").forEach((link) => {
        link.addEventListener("click", () => {
            navigation.classList.remove("open");
            menuToggle?.setAttribute("aria-expanded", "false");

            if (menuToggle) {
                menuToggle.setAttribute("aria-label", "Open navigation menu");
                menuToggle.querySelector("span").textContent = "☰";
            }
        });
    });

    /* -----------------------------------------------------
       3. TYPING ANIMATION
       Cycles through professional interests in the hero area.
       ----------------------------------------------------- */
    const typingText = document.getElementById("typingText");
    const roles = [
        "TVET Trainer",
        "Information Science Professional",
        "Records Management Practitioner",
        "Digital Skills Learner"
    ];

    let roleIndex = 0;
    let characterIndex = 0;
    let deleting = false;

    function runTypingAnimation() {
        if (!typingText || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            if (typingText) typingText.textContent = roles[0];
            return;
        }

        const currentRole = roles[roleIndex];

        if (deleting) {
            characterIndex--;
        } else {
            characterIndex++;
        }

        typingText.textContent = currentRole.substring(0, characterIndex);

        let delay = deleting ? 45 : 85;

        if (!deleting && characterIndex === currentRole.length) {
            deleting = true;
            delay = 1300;
        } else if (deleting && characterIndex === 0) {
            deleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
            delay = 350;
        }

        window.setTimeout(runTypingAnimation, delay);
    }

    runTypingAnimation();

    /* -----------------------------------------------------
       4. SCROLL PROGRESS, BACK-TO-TOP AND NAVIGATION STATE
       A single scroll listener updates these page indicators.
       ----------------------------------------------------- */
    function handleScroll() {
        const scrollableHeight =
            document.documentElement.scrollHeight - window.innerHeight;
        const scrollAmount = window.scrollY;

        const progress = scrollableHeight > 0
            ? (scrollAmount / scrollableHeight) * 100
            : 0;

        if (scrollProgress) {
            scrollProgress.style.width = `${progress}%`;
        }

        backToTop?.classList.toggle("visible", scrollAmount > 450);
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    backToTop?.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Highlight the navigation link for the section currently in view.
    const pageSections = document.querySelectorAll("main section[id]");
    const navigationLinks = document.querySelectorAll(".nav-link");

    if ("IntersectionObserver" in window) {
        const sectionObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;

                navigationLinks.forEach((link) => {
                    const isCurrent = link.getAttribute("href") === `#${entry.target.id}`;
                    link.classList.toggle("active", isCurrent);
                });
            });
        }, { rootMargin: "-35% 0px -55% 0px" });

        pageSections.forEach((section) => sectionObserver.observe(section));
    }

    /* -----------------------------------------------------
       5. SEARCH THE PORTFOLIO
       Filters cards and sections based on the visitor's text.
       Clearing the search restores all content.
       ----------------------------------------------------- */
    const searchableCards = document.querySelectorAll(".searchable-card");
    const searchableSections = document.querySelectorAll("main section[id]");

    siteSearch?.addEventListener("input", () => {
        const query = siteSearch.value.trim().toLowerCase();

        searchableCards.forEach((card) => {
            const matches = card.textContent.toLowerCase().includes(query);
            card.classList.toggle("is-hidden", query !== "" && !matches);
        });

        searchableSections.forEach((section) => {
            const cards = section.querySelectorAll(".searchable-card");
            if (cards.length === 0) return;

            const hasMatch = Array.from(cards).some(
                (card) => !card.classList.contains("is-hidden")
            );

            section.classList.toggle("search-no-match", query !== "" && !hasMatch);
        });
    });

    /* -----------------------------------------------------
       6. SKILLS FILTER
       Shows all skills or only the selected skill category.
       ----------------------------------------------------- */
    setupCardFilter(
        "[data-skill-filter]",
        "#skillsGrid .skill-card",
        "data-skill-filter"
    );

    /* -----------------------------------------------------
       7. PROJECT FILTER
       Shows projects by digital skills, information studies,
       training, or all categories.
       ----------------------------------------------------- */
    setupCardFilter(
        "[data-project-filter]",
        "#projectGrid .project-card",
        "data-project-filter"
    );

    function setupCardFilter(buttonSelector, cardSelector, dataAttribute) {
        const filterButtons = document.querySelectorAll(buttonSelector);
        const cards = document.querySelectorAll(cardSelector);

        filterButtons.forEach((button) => {
            button.addEventListener("click", () => {
                const selectedCategory = button.dataset[
                    dataAttribute.replace("data-", "").replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())
                ];

                filterButtons.forEach((item) => item.classList.remove("active"));
                button.classList.add("active");

                cards.forEach((card) => {
                    const shouldShow =
                        selectedCategory === "all" ||
                        card.dataset.category === selectedCategory;

                    card.classList.toggle("is-hidden", !shouldShow);
                });
            });
        });
    }

    /* -----------------------------------------------------
       8. PROJECT DETAILS DIALOG
       Each project button opens a dialog containing its details.
       ----------------------------------------------------- */
    const projectDialog = document.getElementById("projectDialog");
    const dialogTitle = document.getElementById("dialogTitle");
    const dialogDescription = document.getElementById("dialogDescription");
    const dialogClose = document.getElementById("dialogClose");

    document.querySelectorAll(".project-details-button").forEach((button) => {
        button.addEventListener("click", () => {
            dialogTitle.textContent = button.dataset.title;
            dialogDescription.textContent = button.dataset.description;

            if (typeof projectDialog.showModal === "function") {
                projectDialog.showModal();
            } else {
                alert(`${button.dataset.title}\n\n${button.dataset.description}`);
            }
        });
    });

    dialogClose?.addEventListener("click", () => projectDialog.close());

    // Clicking the dark backdrop also closes the project dialog.
    projectDialog?.addEventListener("click", (event) => {
        if (event.target === projectDialog) {
            projectDialog.close();
        }
    });

    /* -----------------------------------------------------
       9. CONTACT FORM VALIDATION AND EMAIL PREPARATION
       The form does not send or save information on a server.
       It opens the visitor's default email application.
       ----------------------------------------------------- */
    const contactForm = document.getElementById("contactForm");
    const formFeedback = document.getElementById("formFeedback");

    contactForm?.addEventListener("submit", (event) => {
        event.preventDefault();

        if (!contactForm.checkValidity()) {
            contactForm.reportValidity();
            return;
        }

        const formData = new FormData(contactForm);
        const name = String(formData.get("name")).trim();
        const email = String(formData.get("email")).trim();
        const subject = String(formData.get("subject")).trim();
        const message = String(formData.get("message")).trim();

        const emailBody =
            `Hello David,\n\n${message}\n\nRegards,\n${name}\n${email}`;

        const mailtoLink =
            `mailto:shujaadave@gmail.com?subject=${encodeURIComponent(subject)}` +
            `&body=${encodeURIComponent(emailBody)}`;

        if (formFeedback) {
            formFeedback.textContent =
                "Your email application should open with the message prepared.";
        }

        window.location.href = mailtoLink;
    });

    /* -----------------------------------------------------
       10. DYNAMIC FOOTER YEAR
       Automatically updates the copyright year.
       ----------------------------------------------------- */
    const currentYear = document.getElementById("currentYear");

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    /* -----------------------------------------------------
       11. SCROLL-REVEAL EFFECT
       Elements appear gently as the visitor scrolls down.
       ----------------------------------------------------- */
    const revealElements = document.querySelectorAll(
        ".section-heading, .info-card, .timeline-item, .skill-card, .project-card, .contact-layout"
    );

    revealElements.forEach((element) => element.classList.add("reveal"));

    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        revealElements.forEach((element) => revealObserver.observe(element));
    } else {
        // Older browsers show all content without the reveal animation.
        revealElements.forEach((element) => element.classList.add("is-visible"));
    }
});