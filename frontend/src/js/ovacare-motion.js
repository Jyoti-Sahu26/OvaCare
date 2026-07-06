(function () {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function ready(fn) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", fn, { once: true });
        } else {
            fn();
        }
    }

    function createProgressBar() {
        const bar = document.createElement("div");
        bar.className = "oc-scroll-progress";
        document.body.appendChild(bar);

        const update = () => {
            const doc = document.documentElement;
            const max = doc.scrollHeight - window.innerHeight;
            const progress = max > 0 ? (window.scrollY / max) * 100 : 0;
            bar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
        };

        update();
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
    }

    function getCinemaScene() {
        const path = window.location.pathname.toLowerCase();

        if (path.includes("stress")) {
            return {
                name: "stress",
                poster: "/static/images/stress-bg.jpg",
                videos: ["/static/videos/stress-wellness.webm", "/static/videos/stress-wellness.mp4"]
            };
        }

        if (path.includes("diet")) {
            return {
                name: "diet",
                poster: "/static/images/diet-bg.png",
                videos: ["/static/videos/nutrition.webm", "/static/videos/nutrition.mp4"]
            };
        }

        if (path.includes("bmi")) {
            return {
                name: "bmi",
                poster: "/static/images/bmi-bg.png",
                videos: ["/static/videos/health-tracking.webm", "/static/videos/health-tracking.mp4"]
            };
        }

        if (path.includes("chatbot")) {
            return {
                name: "assistant",
                poster: "/static/images/ovella.png",
                videos: ["/static/videos/assistant.webm", "/static/videos/assistant.mp4"]
            };
        }

        if (
            path.includes("login") ||
            path.includes("register") ||
            path.includes("password") ||
            path.includes("verify")
        ) {
            return {
                name: "welcome",
                poster: "/static/images/istockphoto-1262631365-612x612.jpg",
                videos: ["/static/videos/welcome.webm", "/static/videos/welcome.mp4"]
            };
        }

        return {
            name: "wellness",
            poster: "/static/images/pcod_test-bg.png",
            videos: ["/static/videos/wellness.webm", "/static/videos/wellness.mp4"]
        };
    }

    function createCinemaBackground() {
        if (document.querySelector(".oc-cinema-bg")) return;

        const scene = getCinemaScene();
        document.body.classList.add("oc-cinema-active", `oc-cinema-${scene.name}`);

        const layer = document.createElement("div");
        layer.className = "oc-cinema-bg";
        layer.setAttribute("aria-hidden", "true");

        const poster = document.createElement("div");
        poster.className = "oc-cinema-poster";
        poster.style.setProperty("--oc-cinema-image", `url("${scene.poster}")`);

        const video = document.createElement("video");
        video.className = "oc-cinema-video";
        video.muted = true;
        video.loop = true;
        video.autoplay = true;
        video.playsInline = true;
        video.preload = "metadata";
        video.poster = scene.poster;

        scene.videos.forEach((src) => {
            const source = document.createElement("source");
            source.src = src;
            source.type = src.endsWith(".webm") ? "video/webm" : "video/mp4";
            video.appendChild(source);
        });

        const overlay = document.createElement("div");
        overlay.className = "oc-cinema-overlay";

        const vignette = document.createElement("div");
        vignette.className = "oc-cinema-vignette";

        const grain = document.createElement("div");
        grain.className = "oc-cinema-grain";

        const ribbons = document.createElement("div");
        ribbons.className = "oc-cinema-ribbons";
        ribbons.innerHTML = "<span></span><span></span><span></span>";

        video.addEventListener("canplay", () => {
            video.classList.add("oc-loaded");
            video.play().catch(() => {});
        }, { once: true });

        video.addEventListener("error", () => {
            video.remove();
        }, { once: true });

        window.setTimeout(() => {
            if (!video.classList.contains("oc-loaded")) {
                video.remove();
            }
        }, 2600);

        layer.append(poster, video, overlay, vignette, grain, ribbons);
        document.body.prepend(layer);
    }

    function revealContent() {
        const selectors = [
            ".hero",
            ".page-header",
            ".welcome-box",
            ".card",
            ".summary-card",
            ".info-card",
            ".form-card",
            ".result-card",
            ".note-card",
            ".warning-box",
            ".graph-card",
            ".mini-card",
            ".chat-panel",
            ".sidebar",
            ".contact-card",
            ".contact-form",
            ".auth-card",
            ".login-card",
            ".register-card",
            ".reset-card",
            ".form-box",
            ".box",
            ".question-card",
            ".plan-card",
            ".result-box",
            ".stress-box",
            ".info-box"
        ];

        const nodes = Array.from(document.querySelectorAll(selectors.join(",")))
            .filter((node) => !node.closest("nav") && !node.classList.contains("oc-reveal"));

        nodes.forEach((node, index) => {
            node.classList.add("oc-reveal");
            node.style.setProperty("--oc-delay", `${Math.min(index % 8, 7) * 55}ms`);
        });

        if (prefersReduced || !("IntersectionObserver" in window)) {
            nodes.forEach((node) => node.classList.add("oc-visible"));
            return;
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("oc-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });

        nodes.forEach((node) => observer.observe(node));
    }

    function bindRipple() {
        const selector = [
            "button",
            ".btn",
            ".filled",
            ".outline",
            ".login-btn",
            ".download-btn",
            ".next-btn",
            ".send-btn",
            ".clear-btn",
            ".top-btn",
            ".chip"
        ].join(",");

        document.addEventListener("click", (event) => {
            const target = event.target.closest(selector);
            if (!target || target.disabled || prefersReduced) return;

            const rect = target.getBoundingClientRect();
            const ripple = document.createElement("span");
            ripple.className = "oc-ripple";
            ripple.style.left = `${event.clientX - rect.left}px`;
            ripple.style.top = `${event.clientY - rect.top}px`;
            target.appendChild(ripple);
            ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
        });
    }

    function bindTilt() {
        if (prefersReduced || window.matchMedia("(pointer: coarse)").matches) return;

        document.body.classList.add("oc-tilt");
        const cards = document.querySelectorAll([
            ".card",
            ".summary-card",
            ".info-card",
            ".form-card",
            ".mini-card",
            ".graph-card",
            ".contact-card",
            ".auth-card",
            ".login-card",
            ".register-card",
            ".reset-card",
            ".form-box",
            ".box",
            ".question-card",
            ".plan-card"
        ].join(","));

        cards.forEach((card) => {
            card.classList.add("oc-tiltable");

            card.addEventListener("pointermove", (event) => {
                const rect = card.getBoundingClientRect();
                const x = ((event.clientX - rect.left) / rect.width) - 0.5;
                const y = ((event.clientY - rect.top) / rect.height) - 0.5;
                card.style.setProperty("--oc-tilt-x", `${x * 3.5}deg`);
                card.style.setProperty("--oc-tilt-y", `${y * -3.5}deg`);
            });

            card.addEventListener("pointerleave", () => {
                card.style.setProperty("--oc-tilt-x", "0deg");
                card.style.setProperty("--oc-tilt-y", "0deg");
            });
        });
    }

    function bindPageTransitions() {
        if (prefersReduced) return;

        document.addEventListener("click", (event) => {
            const link = event.target.closest("a[href]");
            if (!link) return;
            if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            if (link.target && link.target !== "_self") return;
            if (link.hasAttribute("download")) return;

            const url = new URL(link.href, window.location.href);
            if (url.origin !== window.location.origin) return;
            if (url.pathname === window.location.pathname && url.hash) return;

            event.preventDefault();
            document.body.classList.add("oc-page-exit");
            window.setTimeout(() => {
                window.location.href = url.href;
            }, 170);
        });
    }

    function animateChatMessages() {
        const chat = document.getElementById("chat");
        if (!chat || !("MutationObserver" in window)) return;

        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1 && node.classList.contains("message")) {
                        node.animate(
                            [
                                { opacity: 0, transform: "translateY(10px) scale(0.98)" },
                                { opacity: 1, transform: "translateY(0) scale(1)" }
                            ],
                            { duration: 260, easing: "cubic-bezier(.2,.8,.2,1)" }
                        );
                    }
                });
            });
        });

        observer.observe(chat, { childList: true });
    }

    ready(() => {
        document.body.classList.add("oc-js");
        createCinemaBackground();
        createProgressBar();
        revealContent();
        bindRipple();
        bindTilt();
        bindPageTransitions();
        animateChatMessages();

        requestAnimationFrame(() => {
            document.body.classList.add("oc-ready");
        });
    });
})();
