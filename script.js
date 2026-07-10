/*=========================================
    WEB PLUM - script.js
=========================================*/

// ===========================
// Mobile Navigation
// ===========================

const menuBtn = document.querySelector(".menu-btn");
const navbar = document.querySelector(".navbar");

const storageKeys = {
    admins: "webplum_admins",
    messages: "webplum_messages",
    activeAdmin: "webplum_active_admin"
};

const defaultAdmin = { username: "Harrison", password: "Harrison2025" };

function getStoredAdmins() {
    const saved = localStorage.getItem(storageKeys.admins);
    if (!saved) {
        localStorage.setItem(storageKeys.admins, JSON.stringify([defaultAdmin]));
        return [defaultAdmin];
    }

    try {
        const parsed = JSON.parse(saved);
        if (!Array.isArray(parsed) || parsed.length === 0) {
            localStorage.setItem(storageKeys.admins, JSON.stringify([defaultAdmin]));
            return [defaultAdmin];
        }
        return parsed;
    } catch (error) {
        localStorage.setItem(storageKeys.admins, JSON.stringify([defaultAdmin]));
        return [defaultAdmin];
    }
}

function saveAdmins(admins) {
    localStorage.setItem(storageKeys.admins, JSON.stringify(admins));
}

function getStoredMessages() {
    const saved = localStorage.getItem(storageKeys.messages);
    if (!saved) return [];

    try {
        return JSON.parse(saved);
    } catch (error) {
        return [];
    }
}

function saveMessages(messages) {
    localStorage.setItem(storageKeys.messages, JSON.stringify(messages));
}

function getActiveAdmin() {
    return localStorage.getItem(storageKeys.activeAdmin);
}

function setActiveAdmin(username) {
    localStorage.setItem(storageKeys.activeAdmin, username);
}

function clearActiveAdmin() {
    localStorage.removeItem(storageKeys.activeAdmin);
}

function renderAdminList() {
    const adminList = document.getElementById("admin-list");
    const admins = getStoredAdmins();

    if (!adminList) return;

    adminList.innerHTML = "";

    admins.forEach((admin) => {
        const li = document.createElement("li");
        li.innerHTML = `
            <span>${admin.username}</span>
            ${admin.username !== defaultAdmin.username ? `<button type="button" class="remove-admin" data-username="${admin.username}">Remove</button>` : ""}
        `;
        adminList.appendChild(li);
    });
}

function renderMessages() {
    const messagesList = document.getElementById("messages-list");
    const messages = getStoredMessages();

    if (!messagesList) return;

    if (!messages.length) {
        messagesList.innerHTML = '<div class="message-card"><strong>No client messages yet.</strong><p>Messages sent through the contact form will appear here.</p></div>';
        return;
    }

    messagesList.innerHTML = messages
        .slice()
        .reverse()
        .map((message) => `
            <div class="message-card">
                <strong>${message.name}</strong>
                <div class="message-meta">${message.email} • ${message.phone || "No phone provided"}</div>
                <p>${message.message}</p>
            </div>
        `)
        .join("");
}

function updateDashboardStats() {
    const messages = getStoredMessages();
    const admins = getStoredAdmins();

    const statMessages = document.getElementById("stat-messages");
    const statUnread = document.getElementById("stat-unread");
    const statAdmins = document.getElementById("stat-admins");
    const statLastUpdate = document.getElementById("stat-last-update");

    if (statMessages) statMessages.textContent = messages.length;
    if (statUnread) statUnread.textContent = messages.length;
    if (statAdmins) statAdmins.textContent = admins.length;
    if (statLastUpdate) {
        statLastUpdate.textContent = messages.length ? new Date().toLocaleDateString() : "—";
    }
}

function showAdminView() {
    document.getElementById("admin-login-view").classList.add("hidden");
    document.getElementById("admin-dashboard-view").classList.remove("hidden");
    document.getElementById("admin-profile-title").textContent = getActiveAdmin() || "Admin";
    document.getElementById("admin-profile-subtitle").textContent = "Client messages and settings";
    document.getElementById("admin-avatar").textContent = (getActiveAdmin() || "A").charAt(0).toUpperCase();
    renderMessages();
    renderAdminList();
    updateDashboardStats();
}

function showLoginView() {
    document.getElementById("admin-login-view").classList.remove("hidden");
    document.getElementById("admin-dashboard-view").classList.add("hidden");
    document.getElementById("admin-profile-title").textContent = "Admin Access";
    document.getElementById("admin-profile-subtitle").textContent = "Secure client message center";
    document.getElementById("admin-avatar").textContent = "A";
}

function setStatus(elementId, message, type = "") {
    const element = document.getElementById(elementId);
    if (!element) return;
    element.textContent = message;
    element.className = `status-message ${type}`.trim();
}

function handleAdminLogin(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const username = formData.get("username").toString().trim();
    const password = formData.get("password").toString();

    const admins = getStoredAdmins();
    const matchedAdmin = admins.find((admin) => admin.username === username && admin.password === password);

    if (matchedAdmin) {
        setActiveAdmin(username);
        showAdminView();
        setStatus("admin-login-message", "Login successful.", "success");
    } else {
        setStatus("admin-login-message", "Invalid username or password.", "error");
    }
}

function handleAdminProfileUpdate(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const newUsername = formData.get("profileUsername").toString().trim();
    const newPassword = formData.get("profilePassword").toString();

    const activeUsername = getActiveAdmin();
    const admins = getStoredAdmins();
    const adminIndex = admins.findIndex((admin) => admin.username === activeUsername);

    if (adminIndex === -1) {
        setStatus("admin-settings-message", "You need to be logged in to change settings.", "error");
        return;
    }

    if (!newUsername || !newPassword) {
        setStatus("admin-settings-message", "Please provide both a new username and password.", "error");
        return;
    }

    const usernameTaken = admins.some((admin) => admin.username === newUsername && admin.username !== activeUsername);
    if (usernameTaken) {
        setStatus("admin-settings-message", "That username is already in use.", "error");
        return;
    }

    admins[adminIndex] = { ...admins[adminIndex], username: newUsername, password: newPassword };
    saveAdmins(admins);
    setActiveAdmin(newUsername);
    event.target.reset();
    renderAdminList();
    showAdminView();
    setStatus("admin-settings-message", "Account updated successfully.", "success");
}

function handleAddAdmin(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const username = formData.get("newAdminUsername").toString().trim();
    const password = formData.get("newAdminPassword").toString();

    if (!username || !password) {
        setStatus("admin-settings-message", "Please fill in both admin fields.", "error");
        return;
    }

    const admins = getStoredAdmins();
    const usernameTaken = admins.some((admin) => admin.username === username);
    if (usernameTaken) {
        setStatus("admin-settings-message", "That admin username already exists.", "error");
        return;
    }

    admins.push({ username, password });
    saveAdmins(admins);
    event.target.reset();
    renderAdminList();
    updateDashboardStats();
    setStatus("admin-settings-message", "Admin added successfully.", "success");
}

function handleRemoveAdmin(username) {
    const admins = getStoredAdmins();
    const filtered = admins.filter((admin) => admin.username !== username);

    if (filtered.length === 0) {
        setStatus("admin-settings-message", "At least one admin account must remain.", "error");
        return;
    }

    saveAdmins(filtered);
    const activeUsername = getActiveAdmin();
    if (activeUsername === username) {
        clearActiveAdmin();
        showLoginView();
    }
    renderAdminList();
    updateDashboardStats();
    setStatus("admin-settings-message", "Admin removed successfully.", "success");
}

function handleContactSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const payload = {
        name: formData.get("name").toString().trim(),
        email: formData.get("email").toString().trim(),
        phone: formData.get("phone").toString().trim(),
        message: formData.get("message").toString().trim()
    };

    if (!payload.name || !payload.email || !payload.message) {
        setStatus("contact-message", "Please complete the required fields.", "error");
        return;
    }

    const messages = getStoredMessages();
    messages.push({ ...payload, time: new Date().toISOString() });
    saveMessages(messages);
    event.target.reset();
    setStatus("contact-message", "Your message has been received by the admin dashboard.", "success");
    if (getActiveAdmin()) {
        renderMessages();
        updateDashboardStats();
    }
}

function handlePasswordToggle() {
    const passwordInput = document.getElementById("admin-password");
    const toggleButton = document.getElementById("show-password-toggle");

    if (!passwordInput || !toggleButton) return;

    const isVisible = passwordInput.type === "text";
    passwordInput.type = isVisible ? "password" : "text";

    const icon = toggleButton.querySelector("i");
    if (icon) {
        icon.className = isVisible ? "fas fa-eye" : "fas fa-eye-slash";
    }

    toggleButton.setAttribute("aria-label", isVisible ? "Show password" : "Hide password");
}

window.toggleAdminPasswordVisibility = handlePasswordToggle;

const passwordToggleButton = document.getElementById("show-password-toggle");
if (passwordToggleButton) {
    passwordToggleButton.addEventListener("click", handlePasswordToggle);
}

if (menuBtn && navbar) {

menuBtn.addEventListener("click", () => {
    navbar.classList.toggle("active");

    const icon = menuBtn.querySelector("i");

    if (navbar.classList.contains("active")) {
        icon.classList.remove("fa-bars");
        icon.classList.add("fa-times");
    } else {
        icon.classList.remove("fa-times");
        icon.classList.add("fa-bars");
    }
});

// Close menu when clicking a link
document.querySelectorAll(".navbar a").forEach(link => {

    link.addEventListener("click", () => {

        navbar.classList.remove("active");

        const icon = menuBtn.querySelector("i");

        icon.classList.remove("fa-times");
        icon.classList.add("fa-bars");

    });

});

}

// ===========================
// Sticky Header
// ===========================

const header = document.querySelector(".header");

window.addEventListener("scroll", () => {

    if (window.scrollY > 80) {

        header.style.padding = "15px 10%";
        header.style.boxShadow = "0 8px 20px rgba(0,0,0,.1)";
        header.style.background = "#ffffff";

    } else {

        header.style.padding = "20px 10%";
        header.style.boxShadow = "0 5px 20px rgba(0,0,0,.05)";

    }

});

// ===========================
// Email Link
// ===========================

const emailLink = document.getElementById("emailLink");

if (emailLink) {

    emailLink.addEventListener("click", (event) => {

        event.preventDefault();

        const emailAddress = "noreplywebplum@gmail.com";
        const subject = "Inquiry from Website";

        window.location.href = `mailto:${emailAddress}?subject=${encodeURIComponent(subject)}`;

        setTimeout(() => {

            if (navigator.clipboard && navigator.clipboard.writeText) {

                navigator.clipboard.writeText(emailAddress).catch(() => {});

            }

        }, 1000);

    });

}

// ===========================
// Scroll To Top
// ===========================

const scrollBtn = document.getElementById("scrollTop");

scrollBtn.style.display = "none";

window.addEventListener("scroll", () => {

    if (window.scrollY > 400) {

        scrollBtn.style.display = "flex";

    } else {

        scrollBtn.style.display = "none";

    }

});

scrollBtn.addEventListener("click", () => {

    window.scrollTo({

        top:0,

        behavior:"smooth"

    });

});

// ===========================
// Smooth Scroll
// ===========================

document.querySelectorAll('a[href^="#"]').forEach(anchor=>{

    anchor.addEventListener("click",function(e){

        e.preventDefault();

        const target=document.querySelector(this.getAttribute("href"));

        if(target){

            target.scrollIntoView({

                behavior:"smooth"

            });

        }

    });

});

// ===========================
// Scroll Reveal Animation
// ===========================

const observer = new IntersectionObserver(entries => {

    entries.forEach(entry => {

        if(entry.isIntersecting){

            entry.target.classList.add("show");

        }

    });

},{
    threshold:0.2
});

document.querySelectorAll("section").forEach(section=>{

    section.classList.add("fade-in");

    observer.observe(section);

});

// ===========================
// Contact Form Validation
// ===========================

const form = document.querySelector(".contact form");

form.addEventListener("submit",function(e){

    e.preventDefault();

    const inputs = form.querySelectorAll("input, textarea");

    let valid = true;

    inputs.forEach(input=>{

        if(input.hasAttribute("required") && input.value.trim()===""){

            input.style.border="2px solid red";

            valid=false;

        }else{

            input.style.border="1px solid #ddd";

        }

    });

    if(valid){

        alert("Thank you! Your message has been sent.");

        form.reset();

    }

});

// ===========================
// Portfolio Hover Effect
// ===========================

document.querySelectorAll(".portfolio-item").forEach(item=>{

    item.addEventListener("mouseenter",()=>{

        item.style.transform="translateY(-10px)";

    });

    item.addEventListener("mouseleave",()=>{

        item.style.transform="translateY(0px)";

    });

});

// ===========================
// Active Navigation Link
// ===========================

const sections = document.querySelectorAll("section");
const navLinks = document.querySelectorAll(".navbar a");

window.addEventListener("scroll",()=>{

    let current = "";

    sections.forEach(section=>{

        const sectionTop = section.offsetTop - 150;

        if(pageYOffset >= sectionTop){

            current = section.getAttribute("id");

        }

    });

    navLinks.forEach(link=>{

        link.classList.remove("active");

        if(link.getAttribute("href")=="#"+current){

            link.classList.add("active");

        }

    });

});

// ===========================
// Animated Counter
// ===========================

const counters = document.querySelectorAll(".counter");

counters.forEach(counter=>{

    counter.innerText="0";

    const update=()=>{

        const target=+counter.getAttribute("data-target");

        const current=+counter.innerText;

        const increment=target/100;

        if(current<target){

            counter.innerText=Math.ceil(current+increment);

            setTimeout(update,20);

        }else{

            counter.innerText=target;

        }

    }

    update();

});

// ===========================
// Dark Mode
// ===========================

const darkToggle = document.createElement("button");

darkToggle.innerHTML="🌙";

darkToggle.style.position="fixed";
darkToggle.style.left="20px";
darkToggle.style.bottom="30px";
darkToggle.style.width="55px";
darkToggle.style.height="55px";
darkToggle.style.borderRadius="50%";
darkToggle.style.border="none";
darkToggle.style.background="#6C2BD9";
darkToggle.style.color="#fff";
darkToggle.style.cursor="pointer";
darkToggle.style.fontSize="22px";
darkToggle.style.zIndex="1000";

document.body.appendChild(darkToggle);

darkToggle.addEventListener("click",()=>{

    document.body.classList.toggle("dark");

    if(document.body.classList.contains("dark")){

        darkToggle.innerHTML="☀️";

    }else{

        darkToggle.innerHTML="🌙";

    }

});

// ===========================
// Loading Screen
// ===========================

window.addEventListener("load",()=>{

    const loader=document.querySelector(".loader");

    if(loader){

        loader.classList.add("hide");

        setTimeout(()=>{

            loader.remove();

        },500);

    }

});

// ===========================
// Console Message
// ===========================

console.log("%cWEB PLUM","font-size:40px;color:#6C2BD9;font-weight:bold;");
console.log("%cCreative Digital Agency","font-size:18px;color:#00C2FF;");