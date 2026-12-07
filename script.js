/* =====================================================================
   Green Club – shared JavaScript
   1. Form validation (register, login, contact)
   2. Light / dark mode
   3. Interactive responsive navigation menu
   4. Image slider + gallery preview (lightbox)
   5. Search (products, care tips, pages)
   + shopping cart & toast helpers
   ===================================================================== */
(function () {
    "use strict";

    /* ---------- tiny helpers ---------- */
    const $ = (s, r) => (r || document).querySelector(s);
    const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
    const store = {
        get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
        set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } }
    };
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const rupee = (n) => "\u20B9" + n.toLocaleString("en-IN");

    /* ---------- product + page data (used by search and cart) ---------- */
    const PLANTS = [
        { id: "snake-plant",  name: "Snake Plant",  price: 399, type: "easy",   label: "Easy care",  desc: "Hardy and beginner-friendly.",    img: "images/snake-plant.webp" },
        { id: "money-plant",  name: "Money Plant",  price: 299, type: "easy",   label: "Easy care",  desc: "Trailing green foliage.",         img: "images/money-plant.webp" },
        { id: "aloe-vera",    name: "Aloe Vera",    price: 349, type: "low",    label: "Low water",  desc: "Sun-loving succulent.",           img: "images/aloe-vera.webp" },
        { id: "peace-lily",   name: "Peace Lily",   price: 599, type: "flower", label: "Flowering",  desc: "Elegant flowering foliage.",      img: "images/peace-lily.webp" },
        { id: "spider-plant", name: "Spider Plant", price: 329, type: "easy",   label: "Easy care",  desc: "Great for shelves.",              img: "images/spider-plant.webp" },
        { id: "zz-plant",     name: "ZZ Plant",     price: 649, type: "low",    label: "Low water",  desc: "Tolerates lower light.",          img: "images/zz-plant.webp" },
        { id: "anthurium",    name: "Anthurium",    price: 699, type: "flower", label: "Flowering",  desc: "Colourful indoor blooms.",        img: "images/anthurium.webp" },
        { id: "rubber-plant", name: "Rubber Plant", price: 899, type: "easy",   label: "Easy care",  desc: "Glossy statement leaves.",        img: "images/rubber-plant.webp" },
        { id: "jade-plant",   name: "Jade Plant",   price: 449, type: "low",    label: "Low water",  desc: "Compact succulent beauty.",       img: "images/jade-plant.webp" },
        { id: "areca-palm",   name: "Areca Palm",   price: 799, type: "easy",   label: "Easy care",  desc: "Soft tropical foliage.",          img: "images/areca-palm.webp" },
        { id: "gerbera",      name: "Gerbera",      price: 499, type: "flower", label: "Flowering",  desc: "Bright indoor colour.",           img: "images/gerbera.webp" },
        { id: "philodendron", name: "Philodendron", price: 749, type: "easy",   label: "Easy care",  desc: "Lush heart-shaped leaves.",       img: "images/philodendron.webp" }
    ];
    const PAGES = [
        { title: "Watering guide",   kind: "Care",    icon: "\uD83D\uDCA7", url: "care.html#watering", text: "water watering overwater soil moisture drainage schedule" },
        { title: "Light guide",      kind: "Care",    icon: "\u2600\uFE0F", url: "care.html#light",    text: "light sun bright indirect direct shade sunlight" },
        { title: "Soil guide",       kind: "Care",    icon: "\uD83C\uDF31", url: "care.html#soil",     text: "soil mix well-draining repot potting" },
        { title: "Pot guide",        kind: "Care",    icon: "\uD83E\uDEB4", url: "care.html#pot",      text: "pot planter drainage holes roots container" },
        { title: "Plant care",       kind: "Page",    icon: "\uD83C\uDF3F", url: "care.html",          text: "care tips advice habits guide help service" },
        { title: "Customer reviews", kind: "Page",    icon: "\u2B50",       url: "reviews.html",       text: "reviews ratings testimonials customers feedback stars" },
        { title: "About Green Club", kind: "Page",    icon: "\uD83C\uDFE1", url: "about.html",         text: "about story values team mission simple thoughtful green" },
        { title: "Contact us",       kind: "Page",    icon: "\u2709\uFE0F", url: "contact.html",       text: "contact email phone location rajkot gujarat message enquiry support order question" },
        { title: "Log in",           kind: "Account", icon: "\uD83D\uDD11", url: "login.html",         text: "login sign in account" },
        { title: "Create an account",kind: "Account", icon: "\uD83D\uDC64", url: "register.html",      text: "register sign up join create account" },
        { title: "Care guide with every order", kind: "Service", icon: "\uD83D\uDCD8", url: "care.html", text: "service free care guide delivery order included" }
    ];

    /* =================================================================
       Toast
       ================================================================= */
    let toastEl, toastTimer;
    function toast(msg) {
        if (!toastEl) {
            toastEl = document.createElement("div");
            toastEl.className = "toast";
            toastEl.setAttribute("role", "status");
            toastEl.setAttribute("aria-live", "polite");
            document.body.appendChild(toastEl);
        }
        toastEl.textContent = msg;
        toastEl.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
    }

    /* =================================================================
       2. LIGHT / DARK MODE
       ================================================================= */
    const root = document.documentElement;
    function applyTheme(dark) {
        root.classList.toggle("dark", dark);
        $$(".theme-toggle").forEach((b) => {
            b.textContent = dark ? "\u2600\uFE0F" : "\uD83C\uDF19";
            b.setAttribute("aria-pressed", String(dark));
            b.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
            b.title = dark ? "Light mode" : "Dark mode";
        });
    }
    (function initTheme() {
        let saved = store.get("gc_theme", null);
        if (saved === null && window.matchMedia) saved = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        applyTheme(saved === "dark");
        $$(".theme-toggle").forEach((b) =>
            b.addEventListener("click", () => {
                const dark = !root.classList.contains("dark");
                applyTheme(dark);
                store.set("gc_theme", dark ? "dark" : "light");
            })
        );
    })();

    /* =================================================================
       3. INTERACTIVE NAVIGATION MENU
       ================================================================= */
    (function initMenu() {
        const btn = $(".burger");
        const list = $("#nav-links");
        if (!btn || !list) return;
        const set = (open) => {
            list.classList.toggle("open", open);
            btn.setAttribute("aria-expanded", String(open));
            btn.textContent = open ? "\u2715" : "\u2630";
            btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        };
        set(false);
        btn.addEventListener("click", (e) => { e.stopPropagation(); set(!list.classList.contains("open")); });
        $$("a", list).forEach((a) => a.addEventListener("click", () => set(false)));
        document.addEventListener("click", (e) => { if (!list.contains(e.target) && e.target !== btn) set(false); });
        document.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
        window.addEventListener("resize", () => { if (window.innerWidth > 860) set(false); });
    })();

    /* ---- show logged-in user in the nav ---- */
    (function initSession() {
        const s = store.get("gc_session", null);
        const link = $('#nav-links a[href="login.html"]');
        if (!s || !link) return;
        link.textContent = "Logout (" + s.name.split(" ")[0] + ")";
        link.href = "#";
        link.addEventListener("click", (e) => {
            e.preventDefault();
            try { localStorage.removeItem("gc_session"); } catch (err) { /* ignore */ }
            toast("You have been logged out.");
            setTimeout(() => { window.location.href = "home.html"; }, 700);
        });
    })();

    /* =================================================================
       Shopping cart (shared across pages, saved in localStorage)
       ================================================================= */
    let cart = store.get("gc_cart", []);
    const drawer = document.createElement("aside");
    drawer.className = "cart-drawer";
    drawer.setAttribute("aria-label", "Shopping cart");
    drawer.innerHTML =
        '<div class="cart-head"><h3>Your cart</h3><button class="icon-btn cart-close" aria-label="Close cart">\u2715</button></div>' +
        '<ul class="cart-items"></ul>' +
        '<div class="cart-foot"><div class="cart-total"><span>Total</span><strong id="cart-total">\u20B90</strong></div>' +
        '<button class="btn" id="checkout-btn" type="button">Checkout</button></div>';
    const overlay = document.createElement("div");
    overlay.className = "overlay";
    document.body.append(overlay, drawer);

    function saveCart() { store.set("gc_cart", cart); }
    function renderCart() {
        const count = cart.reduce((n, i) => n + i.qty, 0);
        $$(".cart-count").forEach((c) => (c.textContent = count));
        const list = $(".cart-items", drawer);
        if (!cart.length) {
            list.innerHTML = '<li class="cart-empty">Your cart is empty.<br>Browse the <a href="shop.html" style="text-decoration:underline">shop</a> to add plants.</li>';
        } else {
            list.innerHTML = cart.map((i) => {
                const p = PLANTS.find((x) => x.id === i.id) || {};
                return '<li class="cart-item" data-id="' + esc(i.id) + '">' +
                    '<img src="' + esc(p.img || "") + '" alt="">' +
                    '<div class="info"><strong>' + esc(i.name) + '</strong><span>' + rupee(i.price) + ' each</span>' +
                    '<div class="qty"><button type="button" data-act="dec" aria-label="Decrease quantity">\u2212</button><span>' + i.qty +
                    '</span><button type="button" data-act="inc" aria-label="Increase quantity">+</button></div></div>' +
                    '<button type="button" class="cart-remove" data-act="rm">Remove</button></li>';
            }).join("");
        }
        $("#cart-total", drawer).textContent = rupee(cart.reduce((s, i) => s + i.price * i.qty, 0));
    }
    function addToCart(id) {
        const p = PLANTS.find((x) => x.id === id);
        if (!p) return;
        const line = cart.find((i) => i.id === id);
        if (line) line.qty += 1; else cart.push({ id: p.id, name: p.name, price: p.price, qty: 1 });
        saveCart(); renderCart();
        toast(p.name + " added to cart \u2014 " + rupee(p.price));
    }
    function openCart(open) {
        drawer.classList.toggle("open", open);
        overlay.classList.toggle("open", open);
        if (open) $(".cart-close", drawer).focus();
    }
    drawer.addEventListener("click", (e) => {
        const b = e.target.closest("[data-act]");
        if (!b) return;
        const id = b.closest(".cart-item").dataset.id;
        const line = cart.find((i) => i.id === id);
        if (!line) return;
        if (b.dataset.act === "inc") line.qty += 1;
        if (b.dataset.act === "dec") line.qty -= 1;
        if (b.dataset.act === "rm" || line.qty <= 0) cart = cart.filter((i) => i.id !== id);
        saveCart(); renderCart();
    });
    $$(".cart-toggle").forEach((b) => b.addEventListener("click", () => openCart(true)));
    $(".cart-close", drawer).addEventListener("click", () => openCart(false));
    overlay.addEventListener("click", () => openCart(false));
    $("#checkout-btn", drawer).addEventListener("click", () => {
        if (!cart.length) return toast("Your cart is empty.");
        if (!store.get("gc_session", null)) { toast("Please log in to checkout."); setTimeout(() => (window.location.href = "login.html"), 900); return; }
        cart = []; saveCart(); renderCart(); openCart(false);
        toast("Thank you! Your order has been placed.");
    });
    $$(".add-to-cart").forEach((b) => b.addEventListener("click", () => addToCart(b.dataset.id)));
    renderCart();

    /* =================================================================
       4. IMAGE SLIDER + GALLERY PREVIEW (LIGHTBOX)
       ================================================================= */
    (function initSlider() {
        const slider = $(".slider");
        if (!slider) return;
        const track = $(".slider-track", slider);
        const slides = $$(".slide", slider);
        const dotsBox = $(".slider-dots");
        let index = 0, timer;
        const dots = slides.map((_, i) => {
            const d = document.createElement("button");
            d.type = "button";
            d.setAttribute("aria-label", "Go to slide " + (i + 1));
            d.addEventListener("click", () => { go(i); restart(); });
            dotsBox.appendChild(d);
            return d;
        });
        function go(i) {
            index = (i + slides.length) % slides.length;
            track.style.transform = "translateX(-" + index * 100 + "%)";
            dots.forEach((d, n) => d.classList.toggle("active", n === index));
            slides.forEach((s, n) => s.setAttribute("aria-hidden", String(n !== index)));
        }
        function restart() {
            clearInterval(timer);
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
            timer = setInterval(() => go(index + 1), 4500);
        }
        $(".slider-btn.prev", slider).addEventListener("click", () => { go(index - 1); restart(); });
        $(".slider-btn.next", slider).addEventListener("click", () => { go(index + 1); restart(); });
        slider.addEventListener("mouseenter", () => clearInterval(timer));
        slider.addEventListener("mouseleave", restart);
        slider.addEventListener("focusin", () => clearInterval(timer));
        slider.addEventListener("focusout", restart);
        slider.setAttribute("tabindex", "0");
        slider.addEventListener("keydown", (e) => {
            if (e.key === "ArrowLeft") { go(index - 1); restart(); }
            if (e.key === "ArrowRight") { go(index + 1); restart(); }
        });
        // touch swipe
        let sx = null;
        slider.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
        slider.addEventListener("touchend", (e) => {
            if (sx === null) return;
            const dx = e.changedTouches[0].clientX - sx;
            if (Math.abs(dx) > 40) { go(index + (dx < 0 ? 1 : -1)); restart(); }
            sx = null;
        });
        go(0); restart();
    })();

    (function initLightbox() {
        const items = $$("[data-lightbox]");
        if (!items.length) return;
        const box = document.createElement("div");
        box.className = "lightbox";
        box.setAttribute("role", "dialog");
        box.setAttribute("aria-modal", "true");
        box.setAttribute("aria-label", "Image preview");
        box.innerHTML =
            '<button class="lb-btn lb-close" aria-label="Close preview">\u2715</button>' +
            '<button class="lb-btn lb-prev" aria-label="Previous image">\u276E</button>' +
            '<img alt=""><div class="lb-caption"></div><div class="lb-count"></div>' +
            '<button class="lb-btn lb-next" aria-label="Next image">\u276F</button>';
        document.body.appendChild(box);
        const img = $("img", box), cap = $(".lb-caption", box), cnt = $(".lb-count", box);
        let group = [], cur = 0, opener = null;

        function show(i) {
            cur = (i + group.length) % group.length;
            const el = group[cur];
            const src = el.dataset.full || el.currentSrc || el.src;
            img.src = src;
            img.alt = el.alt || "";
            cap.textContent = el.alt || "";
            cnt.textContent = group.length > 1 ? (cur + 1) + " / " + group.length : "";
            $(".lb-prev", box).style.display = $(".lb-next", box).style.display = group.length > 1 ? "" : "none";
        }
        function open(el) {
            const g = el.dataset.lightbox;
            group = items.filter((x) => x.dataset.lightbox === g);
            opener = el;
            show(group.indexOf(el));
            box.classList.add("open");
            $(".lb-close", box).focus();
        }
        function close() { box.classList.remove("open"); if (opener) opener.focus(); }

        items.forEach((el) => {
            el.classList.add("zoomable");
            if (!el.hasAttribute("tabindex") && el.tagName === "IMG") el.setAttribute("tabindex", "0");
            el.addEventListener("click", () => open(el));
            el.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && el.tagName === "IMG") { e.preventDefault(); open(el); } });
        });
        $(".lb-close", box).addEventListener("click", close);
        $(".lb-prev", box).addEventListener("click", (e) => { e.stopPropagation(); show(cur - 1); });
        $(".lb-next", box).addEventListener("click", (e) => { e.stopPropagation(); show(cur + 1); });
        box.addEventListener("click", (e) => { if (e.target === box) close(); });
        document.addEventListener("keydown", (e) => {
            if (!box.classList.contains("open")) return;
            if (e.key === "Escape") close();
            if (e.key === "ArrowLeft") show(cur - 1);
            if (e.key === "ArrowRight") show(cur + 1);
        });
    })();

    /* =================================================================
       5. SEARCH (products, care tips, services, pages)
       ================================================================= */
    (function initSearch() {
        const toggles = $$(".search-toggle");
        if (!toggles.length) return;
        const panel = document.createElement("div");
        panel.className = "search-panel";
        panel.setAttribute("role", "search");
        panel.innerHTML =
            '<input type="search" id="site-search" placeholder="Search plants, care tips, pages\u2026" aria-label="Search the site" autocomplete="off">' +
            '<ul class="search-results" id="search-results" role="listbox"></ul>' +
            '<p class="search-hint">Try \u201Csnake\u201D, \u201Cflowering\u201D, \u201Cwatering\u201D or \u201Ccontact\u201D \u00B7 Press Esc to close</p>';
        document.body.appendChild(panel);
        const input = $("#site-search", panel);
        const list = $("#search-results", panel);
        let active = -1;

        const haystack = (x) => (x.name ? [x.name, x.label, x.desc, x.type === "easy" ? "beginner indoor" : x.type === "low" ? "succulent drought" : "bloom flowers", "plant"].join(" ") : x.title + " " + x.text + " " + x.kind).toLowerCase();
        function search(q) {
            const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
            if (!terms.length) return [];
            const out = [];
            PLANTS.forEach((p) => {
                const h = haystack(p);
                if (terms.every((t) => h.includes(t))) out.push({ score: p.name.toLowerCase().includes(terms[0]) ? 0 : 1, html: p });
            });
            PAGES.forEach((p) => {
                const h = haystack(p);
                if (terms.every((t) => h.includes(t))) out.push({ score: p.title.toLowerCase().includes(terms[0]) ? 0.5 : 2, html: p });
            });
            return out.sort((a, b) => a.score - b.score).slice(0, 8).map((o) => o.html);
        }
        function render(q) {
            active = -1;
            if (!q.trim()) { list.innerHTML = ""; return; }
            const res = search(q);
            if (!res.length) { list.innerHTML = '<li class="search-empty">No results for \u201C' + esc(q) + '\u201D. Try another word.</li>'; return; }
            list.innerHTML = res.map((r) => {
                if (r.name) {
                    return '<li><a href="shop.html?q=' + encodeURIComponent(r.name) + '"><img src="' + r.img + '" alt=""><span><strong>' + esc(r.name) +
                        '</strong><small>' + esc(r.desc) + ' \u00B7 ' + rupee(r.price) + '</small></span><span class="kind">Plant</span></a></li>';
                }
                return '<li><a href="' + r.url + '"><span class="ico">' + r.icon + '</span><span><strong>' + esc(r.title) + '</strong><small>' + esc(r.kind) +
                    '</small></span><span class="kind">' + esc(r.kind) + '</span></a></li>';
            }).join("");
        }
        function setActive(n) {
            const links = $$("a", list);
            if (!links.length) return;
            active = (n + links.length) % links.length;
            links.forEach((a, i) => a.classList.toggle("active", i === active));
            links[active].scrollIntoView({ block: "nearest" });
        }
        function open(o) {
            panel.classList.toggle("open", o);
            if (o) { input.focus(); input.select(); }
        }
        toggles.forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); open(!panel.classList.contains("open")); }));
        document.addEventListener("click", (e) => { if (!panel.contains(e.target)) open(false); });
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") open(false);
            if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); open(true); }
        });
        input.addEventListener("input", () => { render(input.value); filterShop(input.value); });
        input.addEventListener("keydown", (e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
            if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
            if (e.key === "Enter") {
                e.preventDefault();
                const links = $$("a", list);
                if (active >= 0 && links[active]) window.location.href = links[active].href;
                else if (input.value.trim()) window.location.href = "shop.html?q=" + encodeURIComponent(input.value.trim());
            }
        });

        /* --- live filtering of the shop grid (shop page only) --- */
        const grid = $("#plant-list");
        const cards = grid ? $$(".plant", grid) : [];
        let banner = null;
        function filterShop(q) {
            if (!grid) return;
            const term = q.trim().toLowerCase();
            const terms = term.split(/\s+/).filter(Boolean);
            let shown = 0;
            cards.forEach((c) => {
                const ok = !terms.length || terms.every((t) => c.textContent.toLowerCase().includes(t));
                c.hidden = !ok;
                if (ok) shown++;
            });
            let msg = $("#no-results");
            if (terms.length && !shown) {
                if (!msg) { msg = document.createElement("p"); msg.id = "no-results"; msg.className = "no-results"; grid.appendChild(msg); }
                msg.textContent = "No plants found for \u201C" + q.trim() + "\u201D. Try \u201Ceasy\u201D, \u201Cflowering\u201D or a plant name.";
            } else if (msg) msg.remove();
            if (terms.length) {
                if (!banner) {
                    banner = document.createElement("div");
                    banner.className = "search-banner";
                    grid.parentNode.insertBefore(banner, grid);
                }
                banner.innerHTML = "<span>Showing " + shown + " result" + (shown === 1 ? "" : "s") + " for <strong>\u201C" + esc(q.trim()) + "\u201D</strong></span><button type=\"button\">Clear search</button>";
                $("button", banner).addEventListener("click", () => { input.value = ""; filterShop(""); render(""); history.replaceState(null, "", "shop.html"); });
            } else if (banner) { banner.remove(); banner = null; }
        }
        const q = new URLSearchParams(window.location.search).get("q");
        if (q && grid) { input.value = q; filterShop(q); }
    })();

    /* =================================================================
       1. FORM VALIDATION (register, login, contact)
       ================================================================= */
    const RULES = {
        required: (v) => (v.trim() ? "" : "This field is required."),
        name: (v) => {
            v = v.trim();
            if (!v) return "Full name is required.";
            if (v.length < 2) return "Name must be at least 2 characters.";
            if (v.length > 50) return "Name must be under 50 characters.";
            if (!/^[A-Za-z][A-Za-z\s.'-]*$/.test(v)) return "Use letters only (spaces, . ' - allowed).";
            return "";
        },
        email: (v) => {
            v = v.trim();
            if (!v) return "Email address is required.";
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Enter a valid email, e.g. you@example.com.";
            return "";
        },
        mobile: (v) => {
            v = v.trim();
            if (!v) return "Mobile number is required.";
            if (!/^\d+$/.test(v)) return "Mobile number must contain digits only.";
            if (v.length !== 10) return "Mobile number must be exactly 10 digits.";
            if (!/^[6-9]/.test(v)) return "Mobile number must start with 6, 7, 8 or 9.";
            return "";
        },
        password: (v) => {
            if (!v) return "Password is required.";
            if (v.length < 8) return "Password must be at least 8 characters.";
            if (!/[a-z]/.test(v)) return "Add at least one lowercase letter.";
            if (!/[A-Z]/.test(v)) return "Add at least one uppercase letter.";
            if (!/\d/.test(v)) return "Add at least one number.";
            if (/\s/.test(v)) return "Password cannot contain spaces.";
            return "";
        },
        loginPassword: (v) => (v ? (v.length < 8 ? "Password must be at least 8 characters." : "") : "Password is required."),
        message: (v) => {
            v = v.trim();
            if (!v) return "Please write a message.";
            if (v.length < 10) return "Message must be at least 10 characters.";
            if (v.length > 500) return "Message must be under 500 characters.";
            return "";
        }
    };

    function fieldOf(input) { return input.closest(".field"); }
    function setError(input, msg) {
        const f = fieldOf(input);
        if (!f) return;
        let err = $(".field-error", f);
        if (!err) {
            err = document.createElement("span");
            err.className = "field-error";
            err.id = input.id + "-error";
            err.setAttribute("role", "alert");
            f.appendChild(err);
        }
        err.textContent = msg;
        f.classList.toggle("invalid", !!msg);
        f.classList.toggle("valid", !msg && !!input.value);
        input.setAttribute("aria-invalid", msg ? "true" : "false");
        if (msg) input.setAttribute("aria-describedby", err.id); else input.removeAttribute("aria-describedby");
    }
    function formMsg(form, msg, ok) {
        let el = $(".form-msg", form);
        if (!el) { el = document.createElement("p"); el.className = "form-msg"; el.setAttribute("role", "status"); form.appendChild(el); }
        el.textContent = msg;
        el.className = "form-msg " + (ok ? "ok" : "err");
    }
    /* attach live validation: validators = { fieldName: fn(value, form) } */
    function wire(form, validators) {
        const check = (input) => {
            const fn = validators[input.name];
            if (!fn) return "";
            const msg = fn(input.type === "checkbox" ? input.checked : input.value, form);
            setError(input, msg);
            return msg;
        };
        const inputs = Object.keys(validators).map((n) => form.elements[n]).filter(Boolean);
        inputs.forEach((i) => {
            let touched = false;
            i.addEventListener("blur", () => { touched = true; check(i); });
            i.addEventListener(i.type === "checkbox" || i.tagName === "SELECT" ? "change" : "input", () => {
                if (touched || fieldOf(i).classList.contains("invalid")) check(i);
            });
        });
        return () => {
            let firstBad = null;
            inputs.forEach((i) => { if (check(i) && !firstBad) firstBad = i; });
            if (firstBad) firstBad.focus();
            return !firstBad;
        };
    }
    function addPasswordToggles(form) {
        $$(".pw-toggle", form).forEach((b) =>
            b.addEventListener("click", () => {
                const inp = $("input", b.parentElement);
                const show = inp.type === "password";
                inp.type = show ? "text" : "password";
                b.textContent = show ? "Hide" : "Show";
                b.setAttribute("aria-label", show ? "Hide password" : "Show password");
            })
        );
    }
    async function hashPw(pw) {
        if (window.crypto && crypto.subtle) {
            const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(pw));
            return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
        }
        return btoa(unescape(encodeURIComponent(pw)));
    }

    /* ---- Register ---- */
    (function () {
        const form = $("#registerForm");
        if (!form) return;
        addPasswordToggles(form);
        const pw = form.elements.password;
        const meter = $(".pw-meter span", form);
        const validate = wire(form, {
            name: RULES.name,
            email: RULES.email,
            mobile: RULES.mobile,
            password: RULES.password,
            confirm: (v, f) => (!v ? "Please confirm your password." : v !== f.elements.password.value ? "Passwords do not match." : ""),
            terms: (checked) => (checked ? "" : "You must accept the terms to continue.")
        });
        form.elements.mobile.addEventListener("input", (e) => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 10); });
        pw.addEventListener("input", () => {
            const v = pw.value;
            let s = 0;
            if (v.length >= 8) s++;
            if (/[a-z]/.test(v) && /[A-Z]/.test(v)) s++;
            if (/\d/.test(v)) s++;
            if (/[^A-Za-z0-9]/.test(v) || v.length >= 12) s++;
            meter.style.width = (v ? s * 25 : 0) + "%";
            meter.style.background = ["#c0392b", "#c0392b", "#e0a030", "#8bb35a", "#2f6b47"][v ? s : 0];
            if (form.elements.confirm.value) { form.elements.confirm.dispatchEvent(new Event("input")); }
        });
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            if (!validate()) return formMsg(form, "Please fix the highlighted fields.", false);
            const email = form.elements.email.value.trim().toLowerCase();
            const users = store.get("gc_users", []);
            if (users.some((u) => u.email === email)) {
                setError(form.elements.email, "An account with this email already exists.");
                form.elements.email.focus();
                return formMsg(form, "This email is already registered. Try logging in.", false);
            }
            users.push({ name: form.elements.name.value.trim(), email, mobile: form.elements.mobile.value.trim(), password: await hashPw(pw.value) });
            store.set("gc_users", users);
            form.reset(); meter.style.width = "0";
            $$(".field", form).forEach((f) => f.classList.remove("valid", "invalid"));
            formMsg(form, "Registration successful! Redirecting to login\u2026", true);
            setTimeout(() => { window.location.href = "login.html"; }, 1300);
        });
    })();

    /* ---- Login ---- */
    (function () {
        const form = $("#loginForm");
        if (!form) return;
        addPasswordToggles(form);
        const validate = wire(form, { email: RULES.email, password: RULES.loginPassword });
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            if (!validate()) return formMsg(form, "Please fix the highlighted fields.", false);
            const email = form.elements.email.value.trim().toLowerCase();
            const user = store.get("gc_users", []).find((u) => u.email === email);
            if (!user || user.password !== (await hashPw(form.elements.password.value))) {
                return formMsg(form, "Incorrect email or password. New here? Create an account first.", false);
            }
            store.set("gc_session", { name: user.name, email: user.email });
            formMsg(form, "Welcome back, " + user.name.split(" ")[0] + "! Redirecting\u2026", true);
            setTimeout(() => { window.location.href = "home.html"; }, 900);
        });
    })();

    /* ---- Contact ---- */
    (function () {
        const form = $("#contactForm");
        if (!form) return;
        const validate = wire(form, {
            name: RULES.name,
            email: RULES.email,
            mobile: RULES.mobile,
            topic: RULES.required,
            message: RULES.message
        });
        form.elements.mobile.addEventListener("input", (e) => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 10); });
        const counter = $("#msg-count");
        if (counter) form.elements.message.addEventListener("input", () => { counter.textContent = form.elements.message.value.length + " / 500"; });
        form.addEventListener("submit", (e) => {
            e.preventDefault();
            if (!validate()) return formMsg(form, "Please fix the highlighted fields.", false);
            const msgs = store.get("gc_messages", []);
            msgs.push({ name: form.elements.name.value.trim(), email: form.elements.email.value.trim(), mobile: form.elements.mobile.value.trim(), topic: form.elements.topic.value, message: form.elements.message.value.trim(), at: new Date().toISOString() });
            store.set("gc_messages", msgs);
            form.reset();
            if (counter) counter.textContent = "0 / 500";
            $$(".field", form).forEach((f) => f.classList.remove("valid", "invalid"));
            formMsg(form, "Thank you! Your message has been sent. We'll reply soon.", true);
            toast("Message sent successfully.");
        });
    })();

    /* footer year */
    $$(".year").forEach((y) => (y.textContent = new Date().getFullYear()));
})();
