
var MY_EMAIL = "saramohameed2021@gmail.com";

// true when the visitor's device asks for less animation
var reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;


/* ---------- 1. Typing effect for the tagline ---------- */
function typeTagline() {
    var tagline = document.getElementById("tagline");
    var fullText = tagline.textContent;   // the text written in index.html
    var position = 0;

    if (reduceMotion) {
        return;   // keep the text as it is
    }

    tagline.textContent = "";
    tagline.classList.add("typing");

    // add one more letter every 55 milliseconds
    var timer = window.setInterval(function () {
        position = position + 1;
        tagline.textContent = fullText.substring(0, position);

        if (position >= fullText.length) {
            window.clearInterval(timer);
            // let the cursor blink a little, then remove it
            window.setTimeout(function () {
                tagline.classList.remove("typing");
            }, 1500);
        }
    }, 55);
}


/* ---------- 2. Night mode ---------- */
function setNightMode(isNight) {
    var text = document.getElementById("theme-text");
    var icon = document.getElementById("theme-icon");

    if (isNight) {
        document.body.classList.add("night");
        text.textContent = "Day mode";
        icon.textContent = "☀";
    } else {
        document.body.classList.remove("night");
        text.textContent = "Night mode";
        icon.textContent = "☾";
    }
}

// called by the button's onclick in index.html
function toggleNightMode() {
    var isNight = !document.body.classList.contains("night");
    setNightMode(isNight);

    // remember the choice (some browsers block storage, so use try)
    try {
        window.localStorage.setItem("sara-cv-theme", isNight ? "night" : "day");
    } catch (error) {
        // storage not available: the page still works, it just won't remember
    }
}

function loadSavedTheme() {
    var saved = null;
    try {
        saved = window.localStorage.getItem("sara-cv-theme");
    } catch (error) {
        saved = null;
    }
    setNightMode(saved === "night");
}


/* ---------- 3. Certificate pop-up ---------- */
var lastCertificate = null;   // the certificate that was clicked

// called by each certificate's onclick in index.html
function openCertificate(certButton) {
    var image = certButton.querySelector("img");
    var caption = certButton.querySelector(".cert-caption");

    document.getElementById("lightbox-image").src = image.src;
    document.getElementById("lightbox-image").alt = image.alt;
    document.getElementById("lightbox-caption").textContent = caption.textContent;

    lastCertificate = certButton;
    document.getElementById("lightbox").hidden = false;
    document.getElementById("lightbox-close").focus();
}

// closes the pop-up from the × button, a click outside the card, or Escape
function closeCertificate(event) {
    var lightbox = document.getElementById("lightbox");

    // a click inside the white card should not close it
    if (event && event.target !== lightbox) {
        return;
    }

    lightbox.hidden = true;

    // put keyboard focus back on the certificate that was open
    if (lastCertificate) {
        lastCertificate.focus();
    }
}

document.addEventListener("keydown", function (event) {
    var lightbox = document.getElementById("lightbox");
    if (event.key === "Escape" && !lightbox.hidden) {
        closeCertificate();
    }
});


/* ---------- 4. Contact form ---------- */
// called by onsubmit="return sendLetter();" in index.html
function sendLetter() {
    var name = document.getElementById("visitor-name").value.trim();
    var message = document.getElementById("visitor-message").value.trim();
    var status = document.getElementById("form-status");

    // simple check: both boxes must be filled in
    if (name === "" || message === "") {
        status.textContent = "Please write your name and a message first.";
        status.className = "form-status error";
        return false;
    }

    var subject = "Hello from " + name;
    var body = message + "\n\n- " + name;

    // build a mailto link (as in the "Linking to an e-mail address" lab)
    var mailLink = "mailto:" + MY_EMAIL +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);

    status.textContent = "Opening your email app... thank you for writing!";
    status.className = "form-status";
    window.location.href = mailLink;

    return false;   // stop the page from reloading
}

// called by the Clear button
function clearFormStatus() {
    var status = document.getElementById("form-status");
    status.textContent = "";
    status.className = "form-status";
}


/* ---------- 5. Sparkles where the visitor clicks ---------- */
var sparkleShapes = ["✦", "✧", "★", "♡"];
var sparkleColors = ["#F3C969", "#E8A6B4", "#A34C66", "#9DC08B"];

function makeSparkles(x, y) {
    var count = 7;

    for (var i = 0; i < count; i++) {
        var sparkle = document.createElement("span");
        var angle = (Math.PI * 2 * i) / count;
        var distance = 30 + Math.random() * 25;

        sparkle.className = "sparkle";
        sparkle.textContent = sparkleShapes[i % sparkleShapes.length];
        sparkle.style.color = sparkleColors[i % sparkleColors.length];
        sparkle.style.left = x + "px";
        sparkle.style.top = y + "px";
        // where this sparkle flies to (used by the CSS animation)
        sparkle.style.setProperty("--dx", Math.cos(angle) * distance + "px");
        sparkle.style.setProperty("--dy", Math.sin(angle) * distance + "px");

        document.body.appendChild(sparkle);
        removeLater(sparkle);
    }
}

// delete each sparkle once its animation has finished
function removeLater(element) {
    window.setTimeout(function () {
        element.remove();
    }, 900);
}

document.addEventListener("click", function (event) {
    // no sparkles while the certificate pop-up is open
    if (reduceMotion || !document.getElementById("lightbox").hidden) {
        return;
    }
    makeSparkles(event.clientX, event.clientY);
});


/* ---------- 6. Sections fade in while scrolling ---------- */
var posts = document.querySelectorAll(".post");

function revealPosts() {
    var screenHeight = window.innerHeight;

    for (var i = 0; i < posts.length; i++) {
        var top = posts[i].getBoundingClientRect().top;
        if (top < screenHeight - 60) {
            posts[i].classList.add("visible");
        }
    }
}

function setUpReveal() {
    if (reduceMotion) {
        return;
    }
    for (var i = 0; i < posts.length; i++) {
        posts[i].classList.add("reveal");
    }
    revealPosts();
    window.addEventListener("scroll", revealPosts);
    window.addEventListener("resize", revealPosts);
}


/* ---------- 7. Current year in the footer ---------- */
function showYear() {
    document.getElementById("year").textContent = new Date().getFullYear();
}


/* ---------- Start everything when the page has loaded ---------- */
window.addEventListener("load", function () {
    typeTagline();
});

// these run straight away (the script is at the end of <body>)
loadSavedTheme();
setUpReveal();
showYear();
