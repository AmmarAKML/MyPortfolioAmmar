(function () {
    "use strict";

    var $ = function (sel, root) { return (root || document).querySelector(sel); };
    var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

    /* ---------- 1. Live clock + last-updated date (footer) ---------- */
    function tick() {
        var el = $("#clock");
        if (el) el.textContent = new Date().toLocaleString("en-MY", { dateStyle: "medium", timeStyle: "medium" });
    }
    tick();
    setInterval(tick, 1000);

    var upd = $("#updated");
    if (upd) {
        var d = new Date(document.lastModified);
        upd.textContent = isNaN(d) ? "28 Nov 2026" : d.toLocaleDateString("en-MY", { day: "numeric", month: "short", year: "numeric" });
    }

    /* ---------- 2. Scroll progress bar ---------- */
    var bar = $("#progress");
    function onScroll() {
        if (!bar) return;
        var h = document.documentElement;
        var pct = (h.scrollTop / (h.scrollHeight - h.clientHeight || 1)) * 100;
        bar.style.width = pct + "%";
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* ---------- 3. Mobile menu ---------- */
    var menuBtn = $(".menu-btn"), links = $(".nav-links");
    if (menuBtn && links) {
        menuBtn.addEventListener("click", function () {
            var open = links.classList.toggle("open");
            menuBtn.setAttribute("aria-expanded", open);
            menuBtn.textContent = open ? "CLOSE" : "MENU";
        });
    }

    /* ---------- 4. Time-based greeting + typing effect (home) ---------- */
    var greet = $("#greeting");
    if (greet) {
        var hr = new Date().getHours();
        greet.textContent = hr < 12 ? "Good morning" : hr < 18 ? "Good afternoon" : "Good evening";
    }

    var typed = $("#typed");
    if (typed) {
        var words = ["Diploma student.", "Information Management.", "Web design learner.", "Future professional."];
        var w = 0, c = 0, del = false;
        (function type() {
            var word = words[w];
            typed.textContent = word.substring(0, c);
            if (!del && c === word.length) { del = true; return setTimeout(type, 1500); }
            if (del && c === 0) { del = false; w = (w + 1) % words.length; }
            c += del ? -1 : 1;
            setTimeout(type, del ? 35 : 80);
        })();
    }

    /* ---------- 5. Reveal-on-scroll + skill bars + counters ---------- */
    function countUp(el) {
        var target = parseInt(el.getAttribute("data-count"), 10), n = 0;
        var step = Math.max(1, Math.ceil(target / 40));
        var t = setInterval(function () {
            n = Math.min(target, n + step);
            el.textContent = n + (el.getAttribute("data-suffix") || "");
            if (n >= target) clearInterval(t);
        }, 30);
    }
    if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (!e.isIntersecting) return;
                e.target.classList.add("in");
                $$(".bar i", e.target).forEach(function (i) { i.style.width = i.getAttribute("data-w") + "%"; });
                $$("[data-count]", e.target).forEach(countUp);
                io.unobserve(e.target);
            });
        }, { threshold: 0.15 });
        $$(".reveal").forEach(function (el) { io.observe(el); });
    } else {
        $$(".reveal").forEach(function (el) { el.classList.add("in"); });
        $$(".bar i").forEach(function (i) { i.style.width = i.getAttribute("data-w") + "%"; });
    }

    /* ---------- 6. Gallery lightbox (click, arrows, Esc) ---------- */
    var box = $("#lightbox");
    if (box) {
        var imgs = $$(".gallery img"), idx = 0;
        var big = $("#bigPhoto"), cap = $("#bigCaption");
        function show(i) {
            idx = (i + imgs.length) % imgs.length;
            big.src = imgs[idx].src;
            big.alt = imgs[idx].alt;
            var fc = imgs[idx].parentNode.querySelector("figcaption");
            cap.textContent = (fc ? fc.textContent : "") + "   ( " + (idx + 1) + " / " + imgs.length + " )   ← →  to browse";
            box.classList.add("open");
        }
        imgs.forEach(function (im, i) { im.addEventListener("click", function () { show(i); }); });
        box.addEventListener("click", function () { box.classList.remove("open"); });
        document.addEventListener("keydown", function (e) {
            if (!box.classList.contains("open")) return;
            if (e.key === "Escape") box.classList.remove("open");
            if (e.key === "ArrowRight") show(idx + 1);
            if (e.key === "ArrowLeft") show(idx - 1);
        });
    }

    /* ---------- 7. Image map: keep hotspots aligned when the photo resizes ---------- */
    var mapImg = $("#familyPhoto");
    if (mapImg) {
        var areas = $$("map[name='familymap'] area");
        areas.forEach(function (a) { a.setAttribute("data-orig", a.getAttribute("coords")); });
        var BASE_W = 640;   // coords were measured on a 640px-wide photo
        function scaleMap() {
            var r = mapImg.clientWidth / BASE_W;
            areas.forEach(function (a) {
                var scaled = a.getAttribute("data-orig").split(",").map(function (n) { return Math.round(n * r); });
                a.setAttribute("coords", scaled.join(","));
            });
        }
        window.addEventListener("resize", scaleMap);
        mapImg.addEventListener("load", scaleMap);
        scaleMap();
        // highlight the card that was clicked in the image map
        window.addEventListener("hashchange", function () {
            var t = document.getElementById(location.hash.slice(1));
            if (t && t.classList.contains("tl-item")) {
                t.style.borderColor = "var(--accent)";
                setTimeout(function () { t.style.borderColor = ""; }, 1800);
            }
        });
    }

    /* ---------- 8. Audio: spin the vinyl while the song plays ---------- */
    var audio = $("#song"), vinyl = $(".vinyl");
    if (audio && vinyl) {
        audio.addEventListener("play", function () { vinyl.classList.add("spin"); });
        audio.addEventListener("pause", function () { vinyl.classList.remove("spin"); });
        audio.addEventListener("ended", function () { vinyl.classList.remove("spin"); });
    }

    /* ---------- 9. Experience table: count the rows ---------- */
    var total = $("#total");
    if (total) {
        var n = $$("#expTable tbody tr").length;
        total.textContent = n + (n === 1 ? " experience" : " experiences");
    }

    /* ---------- 10. Contact form: validation + toast notification ---------- */
    var toast = $("#toast");
    function notify(msg) {
        if (!toast) return;
        toast.textContent = msg;
        toast.classList.add("show");
        setTimeout(function () { toast.classList.remove("show"); }, 3600);
    }

    var form = $("#contactForm");
    if (form) {
        var msg = $("#message"), count = $("#count");
        msg.addEventListener("input", function () { count.textContent = msg.value.length + " / 500"; });

        form.addEventListener("submit", function (e) {
            e.preventDefault();
            var name = $("#name").value.trim(), email = $("#email").value.trim(), ok = true;
            $("#nameErr").textContent = "";
            $("#emailErr").textContent = "";
            $("#msgErr").textContent = "";

            if (name.length < 2) { $("#nameErr").textContent = "Please enter your name."; ok = false; }
            if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { $("#emailErr").textContent = "Please enter a valid email."; ok = false; }
            if (msg.value.trim().length < 10) { $("#msgErr").textContent = "Message must be at least 10 characters."; ok = false; }
            if (!ok) return;

            // Static site (GitHub Pages) has no server, so open the visitor's mail app instead.
            var subject = encodeURIComponent($("#subject").value + " - from " + name);
            var body = encodeURIComponent(msg.value + "\n\n" + name + " (" + email + ")");
            notify("Thank you, " + name + "! Opening your email app...");
            setTimeout(function () { window.location.href = "mailto:akmalammar@gmail.com?subject=" + subject + "&body=" + body; }, 900);
            form.reset();
            count.textContent = "0 / 500";
        });
    }
})();
