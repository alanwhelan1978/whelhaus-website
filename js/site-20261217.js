const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".main-nav");

if (menuButton && navigation) {
    const closeNavigation = () => {
        navigation.classList.remove("active");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation");
    };
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && navigation.classList.contains("active")) {
            closeNavigation();
            menuButton.focus();
        }
    });
    document.addEventListener("click", event => {
        if (!menuButton.contains(event.target)) closeNavigation();
    });
    document.addEventListener("focusin", event => {
        if (!navigation.contains(event.target) && event.target !== menuButton) closeNavigation();
    });
    window.matchMedia("(max-width: 950px)").addEventListener("change", closeNavigation);
    menuButton.addEventListener("click", () => {
        const isOpen = navigation.classList.toggle("active");

        menuButton.setAttribute("aria-expanded", String(isOpen));
        menuButton.setAttribute(
            "aria-label",
            isOpen ? "Close navigation" : "Open navigation"
        );
    });
}


const projectForm = document.querySelector("#project-form");

if (projectForm) {
    const formStatus = document.querySelector("#form-status");
    const submitButton = projectForm.querySelector('button[type="submit"]');
    function confirmation(data) {
        const name = String(data.get("name") || "").trim().split(/\s+/)[0];
        const thanks = name ? "Thanks, " + name + "." : "Thank you.";
        const service = data.get("service");
        if (service === "Complimentary website review") {
            return thanks + " We’ve received your request for a complimentary website review. Alan will spend 15 minutes reviewing your site and aims to email you practical recommendations within 3 working days.";
        }
        const topic = service && service !== "Not sure yet" ? " about " + service : "";
        return thanks + " We’ve received your enquiry" + topic + ". Alan will reply by email with a suggested next step.";
    }

    projectForm.addEventListener("input", () => {
        if (!submitButton.disabled) setFormStatus("", "");
    });

    const setFormStatus = (message, state) => {
        formStatus.textContent = message;
        formStatus.className = "form-status form-group-full";

        if (state) {
            formStatus.classList.add(`is-${state}`);
        }
    };

    projectForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (!projectForm.checkValidity()) {
            projectForm.reportValidity();
            return;
        }

        if (submitButton.disabled) return;
        const defaultButtonText = submitButton.textContent;
        const data = new FormData(projectForm);
        submitButton.disabled = true;
        submitButton.textContent = "Sending enquiry…";
        projectForm.setAttribute("aria-busy", "true");
        setFormStatus("Sending your enquiry…", "sending");

        try {
            const response = await fetch(projectForm.action, {
                method: "POST",
                body: data,
                headers: {
                    Accept: "application/json"
                }
            });

            if (!response.ok) {
                throw new Error("Form submission failed");
            }

            projectForm.reset();
            setFormStatus(confirmation(data), "success");
            formStatus.focus();
        } catch (error) {
            setFormStatus(
                "We couldn’t send the form. Please email alan@whelhaus.ie instead.",
                "error"
            );
            formStatus.focus();
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = defaultButtonText;
            projectForm.removeAttribute("aria-busy");
        }
    });
}
