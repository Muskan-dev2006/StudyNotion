const API_URL = "/api";


let lastPage = "courses-page";
let lastPageLoader = null;

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => page.classList.remove("active"));
    document.getElementById(pageId).classList.add("active");
    window.scrollTo(0, 0);
    updateBreadcrumb(pageId);

    // always reload home courses when going to home
    if (pageId == "home-page") {
        loadCourses("home-courses-grid");
    }
}

// go back to last visited page
function goBack() {
    showPage(lastPage);
    if (lastPageLoader) lastPageLoader();
}

// breadcrumb so user knows where they are
function updateBreadcrumb(pageId) {
    const map = {
        "home-page": "Home",
        "courses-page": "Home > Courses",
        "content-page": "Home > Courses > Course Content",
        "wishlist-page": "Home > Wishlist",
        "cart-page": "Home > Cart",
        "dashboard-page": "Home > Dashboard",
        "login-page": "Home > Login",
        "signup-page": "Home > Sign Up",
        "otp-page": "Home > Verify OTP",
        "forgot-page": "Home > Forgot Password"
    };

    const breadcrumb = document.getElementById("breadcrumb");
    if (breadcrumb) {
        breadcrumb.textContent = map[pageId] || "";
        breadcrumb.style.display = pageId == "home-page" ? "none" : "block";
    }
}

function showMsg(id, text, type) {
    const el = document.getElementById(id);
    el.textContent = text;
    el.className = "msg " + type + " show";
    setTimeout(() => el.classList.remove("show"), 3000);
}

function saveUser(user, token) {
    localStorage.setItem("user", JSON.stringify(user));
    localStorage.setItem("token", token);
}

function getUser() {
    const user = localStorage.getItem("user");
    if (user) return JSON.parse(user);
    return null;
}

function updateNavbar() {
    const user = getUser();
    if (user) {
        document.getElementById("guest-btns").style.display = "none";
        document.getElementById("user-btns").style.display = "flex";
        document.getElementById("user-name").textContent = user.name.split(" ")[0];
        updateCartBadge();
    } else {
        document.getElementById("guest-btns").style.display = "flex";
        document.getElementById("user-btns").style.display = "none";
    }
}

async function updateCartBadge() {
    const user = getUser();
    if (!user) return;
    const response = await fetch(API_URL + "/users/" + user.id + "/cart");
    const data = await response.json();
    const count = (data.data || []).length;
    const badge = document.getElementById("cart-count");
    if (badge) badge.textContent = count > 0 ? count : "";
}

function logout() {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    updateNavbar();
    showPage("home-page");
    loadCourses("home-courses-grid");
}

// ---- COURSES ----

async function loadCourses(containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = "<p>Loading...</p>";

    const response = await fetch(API_URL + "/courses");
    const data = await response.json();

    const courses = data.data;
    const user = getUser();
    let html = "";

    courses.forEach(course => {
        let actionButtons = "";

        if (!user) {
            // guest: card click handles view, enroll goes to login
            actionButtons = `
                <button class="btn-primary" onclick="showPage('login-page')">Enroll</button>
            `;
        } else if (user.role == "Instructor" && (user.name == course.instructor || user.id == course.instructor)) {
            actionButtons = `
                <button class="btn-edit" onclick="editCourse('${course.id}')">Edit</button>
                <button class="btn-delete" onclick="deleteCourse('${course.id}')">Delete</button>
            `;
        } else if (user.role == "Student") {
            actionButtons = `
                <button class="btn-icon-sm" onclick="addToWishlist('${course.id}')" title="Wishlist">❤️</button>
                <button class="btn-icon-sm" onclick="addToCartAndUpdate('${course.id}')" title="Add to Cart">🛒</button>
                <button class="btn-primary view-btn" data-id="${course.id}">View</button>
            `;
        } else {
            // instructor viewing someone else's course
            actionButtons = `
                <button class="btn-secondary view-btn" data-id="${course.id}">View</button>
            `;
        }

        // make the card title/image clickable too
        html += `
            <div class="course-card" data-course-id="${course.id}" data-from="${containerId}">
                <div class="card-img">📚</div>
                <div class="card-body">
                    <p class="course-id-label">${getCategoryName(course.category)}</p>
                    <h3>${course.title}</h3>
                    <p>${course.description}</p>
                    <p style="font-size:12px; color:#999; margin-top:6px">⭐ ${course.rating} &nbsp;|&nbsp; ${(course.studentsEnrolled || []).length} students</p>
                </div>
                <div class="card-footer" onclick="event.stopPropagation()">
                    <span class="price">₹${course.price}</span>
                    <div style="display:flex; gap:6px; align-items:center">
                        ${actionButtons}
                    </div>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;

    // attach click handlers after rendering
    container.querySelectorAll(".course-card").forEach(card => {
        card.addEventListener("click", function() {
            const courseId = this.getAttribute("data-course-id");
            const fromContainer = this.getAttribute("data-from");
            if (fromContainer == "home-courses-grid") {
                lastPage = "home-page";
                lastPageLoader = null;
            } else {
                lastPage = "courses-page";
                lastPageLoader = function() { loadCourses("all-courses-grid"); };
            }
            viewCourseContent(courseId);
        });
    });

    // view buttons inside card footer also navigate
    container.querySelectorAll(".view-btn").forEach(btn => {
        btn.addEventListener("click", function(e) {
            e.stopPropagation();
            const courseId = this.getAttribute("data-id");
            lastPage = containerId == "home-courses-grid" ? "home-page" : "courses-page";
            lastPageLoader = containerId == "home-courses-grid" ? null : function() { loadCourses("all-courses-grid"); };
            viewCourseContent(courseId);
        });
    });

    // show/hide instructor add box and student rate box
    const addBox = document.getElementById("add-course-box");
    const rateBox = document.getElementById("rate-course-box");
    if (addBox) addBox.style.display = (user && user.role == "Instructor") ? "block" : "none";
    if (rateBox) rateBox.style.display = (user && user.role == "Student") ? "block" : "none";
}

function getCategoryName(catId) {
    const map = { "cat1": "Web Development", "cat2": "Data Science", "cat3": "Mobile", "cat4": "Cloud" };
    return map[catId] || catId;
}

// navigate to course content and remember where to go back
function navigateToCourse(courseId, fromPage, fromLoader) {
    lastPage = fromPage;
    lastPageLoader = fromLoader;
    viewCourseContent(courseId);
}

// ---- COURSE CONTENT ----

async function viewCourseContent(courseId) {
    showPage("content-page");

    document.getElementById("content-header").innerHTML = "<p>Loading...</p>";
    document.getElementById("content-sections").innerHTML = "";

    const response = await fetch(API_URL + "/courses/" + courseId);
    const data = await response.json();
    const course = data.data;

    const user = getUser();
    let ctaButtons = "";

    if (!user) {
        ctaButtons = `<button class="btn-primary" onclick="showPage('login-page')">Login to Enroll</button>`;
    } else if (user.role == "Student") {
        const isEnrolled = (course.studentsEnrolled || []).includes(user.id);
        if (isEnrolled) {
            ctaButtons = `<span style="color:#2ecc71; font-weight:bold">✅ You are enrolled</span>`;
        } else {
            ctaButtons = `
                <button class="btn-primary" onclick="addToCartAndUpdate('${course.id}'); showPage('cart-page'); loadCart()">🛒 Add to Cart</button>
                <button class="btn-secondary" onclick="addToWishlist('${course.id}')">❤️ Wishlist</button>
            `;
        }
    }

    document.getElementById("content-header").innerHTML = `
        <div class="content-hero">
            <p class="breadcrumb-tag">${getCategoryName(course.category)}</p>
            <h1>${course.title}</h1>
            <p style="color:#ccc; margin-top:8px">${course.description}</p>
            <p style="margin-top:12px; color:#aaa; font-size:14px">
                ⭐ ${course.rating} &nbsp;|&nbsp;
                👥 ${(course.studentsEnrolled || []).length} students &nbsp;|&nbsp;
                📖 ${(course.sections || []).reduce((t, s) => t + s.lectures, 0)} lectures
            </p>
            <div style="margin-top:20px; display:flex; gap:10px; align-items:center">
                ${ctaButtons}
            </div>
        </div>
    `;

    const sections = course.sections || [];
    let sectionsHtml = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px">
            <h2>Course Content</h2>
            <span style="font-size:13px; color:#777">${sections.length} sections &nbsp;|&nbsp; ${sections.reduce((t, s) => t + s.lectures, 0)} lectures total</span>
        </div>
    `;

    if (sections.length == 0) {
        sectionsHtml += "<p>No sections added yet.</p>";
    } else {
        sections.forEach((section, i) => {
            sectionsHtml += `
                <div class="section-card">
                    <div class="section-header" onclick="toggleSection('sec-${i}')">
                        <span>📖 ${section.title}</span>
                        <span>${section.lectures} lectures &nbsp; ▼</span>
                    </div>
                    <div class="section-body" id="sec-${i}">
                        <p>${section.content || "Content coming soon..."}</p>
                    </div>
                </div>
            `;
        });
    }

    document.getElementById("content-sections").innerHTML = sectionsHtml;
}

function toggleSection(id) {
    const el = document.getElementById(id);
    el.style.display = el.style.display == "none" ? "block" : "none";
}

// ---- WISHLIST ----

async function loadWishlist() {
    const user = getUser();
    if (!user) { showPage("login-page"); return; }

    const container = document.getElementById("wishlist-grid");
    container.innerHTML = "<p>Loading...</p>";

    const response = await fetch(API_URL + "/users/" + user.id + "/wishlist");
    const data = await response.json();
    const courses = data.data || [];

    if (courses.length == 0) {
        container.innerHTML = `
            <div style="text-align:center; padding:60px 20px">
                <p style="font-size:40px">❤️</p>
                <h3 style="margin:10px 0 5px">Your wishlist is empty</h3>
                <p style="color:#777; margin-bottom:20px">Save courses you like for later</p>
                <button class="btn-primary" onclick="showPage('courses-page'); loadCourses('all-courses-grid')">Browse Courses</button>
            </div>
        `;
        return;
    }

    let html = "";
    courses.forEach(course => {
        html += `
            <div class="course-card" onclick="navigateToCourse('${course.id}', 'wishlist-page', loadWishlist)">
                <div class="card-img">📚</div>
                <div class="card-body">
                    <p class="course-id-label">${getCategoryName(course.category)}</p>
                    <h3>${course.title}</h3>
                    <p>${course.description}</p>
                    <p style="font-size:12px; color:#999; margin-top:6px">⭐ ${course.rating}</p>
                </div>
                <div class="card-footer" onclick="event.stopPropagation()">
                    <span class="price">₹${course.price}</span>
                    <div style="display:flex; gap:6px">
                        <button class="btn-primary" onclick="moveToCart('${course.id}')">🛒 Move to Cart</button>
                        <button class="btn-delete" onclick="removeFromWishlist('${course.id}')">Remove</button>
                    </div>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

async function addToWishlist(courseId) {
    const user = getUser();
    if (!user) { showPage("login-page"); return; }

    const response = await fetch(API_URL + "/users/" + user.id + "/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId })
    });

    const data = await response.json();
    alert(data.message);
}

async function removeFromWishlist(courseId) {
    const user = getUser();
    if (!user) return;

    await fetch(API_URL + "/users/" + user.id + "/wishlist/" + courseId, { method: "DELETE" });
    loadWishlist();
}

async function moveToCart(courseId) {
    const user = getUser();
    if (!user) return;

    await fetch(API_URL + "/users/" + user.id + "/wishlist/" + courseId, { method: "DELETE" });
    await fetch(API_URL + "/users/" + user.id + "/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId })
    });

    updateCartBadge();
    loadWishlist();
}

// ---- CART ----

async function loadCart() {
    const user = getUser();
    if (!user) { showPage("login-page"); return; }

    const container = document.getElementById("cart-items");
    container.innerHTML = "<p>Loading...</p>";

    const response = await fetch(API_URL + "/users/" + user.id + "/cart");
    const data = await response.json();
    const courses = data.data || [];

    document.getElementById("cart-count-summary").textContent = courses.length;
    const total = courses.reduce((sum, c) => sum + c.price, 0);
    document.getElementById("cart-total").textContent = "₹" + total.toLocaleString("en-IN");

    if (courses.length == 0) {
        container.innerHTML = `
            <div style="text-align:center; padding:60px 20px">
                <p style="font-size:40px">🛒</p>
                <h3 style="margin:10px 0 5px">Your cart is empty</h3>
                <p style="color:#777; margin-bottom:20px">Add courses to get started</p>
                <button class="btn-primary" onclick="showPage('courses-page'); loadCourses('all-courses-grid')">Browse Courses</button>
            </div>
        `;
        return;
    }

    let html = "";
    courses.forEach(course => {
        html += `
            <div class="cart-item">
                <div class="cart-item-icon" onclick="navigateToCourse('${course.id}', 'cart-page', loadCart)" style="cursor:pointer">📚</div>
                <div class="cart-item-info">
                    <h3 onclick="navigateToCourse('${course.id}', 'cart-page', loadCart)" style="cursor:pointer">${course.title}</h3>
                    <p>${course.description}</p>
                    <p style="font-size:12px; color:#999; margin-top:4px">⭐ ${course.rating} &nbsp;|&nbsp; ${getCategoryName(course.category)}</p>
                </div>
                <div class="cart-item-right">
                    <span class="price">₹${course.price}</span>
                    <button class="btn-delete" style="margin-top:8px" onclick="removeFromCart('${course.id}')">Remove</button>
                    <button class="link-btn" style="display:block; margin-top:6px" onclick="moveCartToWishlist('${course.id}')">Save for later</button>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

async function addToCartAndUpdate(courseId) {
    const user = getUser();
    if (!user) { showPage("login-page"); return; }

    const response = await fetch(API_URL + "/users/" + user.id + "/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId })
    });

    const data = await response.json();
    updateCartBadge();
    alert(data.message);
}

async function removeFromCart(courseId) {
    const user = getUser();
    if (!user) return;

    await fetch(API_URL + "/users/" + user.id + "/cart/" + courseId, { method: "DELETE" });
    updateCartBadge();
    loadCart();
}

// save for later: move from cart to wishlist
async function moveCartToWishlist(courseId) {
    const user = getUser();
    if (!user) return;

    await fetch(API_URL + "/users/" + user.id + "/cart/" + courseId, { method: "DELETE" });
    await fetch(API_URL + "/users/" + user.id + "/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId })
    });

    updateCartBadge();
    loadCart();
    alert("Moved to wishlist!");
}

async function checkout() {
    const user = getUser();
    if (!user) return;

    const response = await fetch(API_URL + "/users/" + user.id + "/cart/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
    });

    const data = await response.json();

    if (!data.success) {
        showMsg("cart-msg", data.message, "error");
        return;
    }

    // show success then redirect to dashboard
    document.getElementById("cart-items").innerHTML = `
        <div style="text-align:center; padding:60px 20px">
            <p style="font-size:50px">🎉</p>
            <h2 style="margin:15px 0 10px">Payment Successful!</h2>
            <p style="color:#777; margin-bottom:25px">You are now enrolled in all courses. Start learning!</p>
            <button class="btn-primary" onclick="showPage('dashboard-page'); loadDashboard()">Go to Dashboard →</button>
        </div>
    `;

    updateCartBadge();
    document.getElementById("cart-count-summary").textContent = "0";
    document.getElementById("cart-total").textContent = "₹0";
}

// ---- COURSE CRUD ----

async function addCourse() {
    const title = document.getElementById("c-title").value;
    const instructor = document.getElementById("c-instructor").value;
    const price = document.getElementById("c-price").value;
    const category = document.getElementById("c-category").value;
    const description = document.getElementById("c-desc").value;

    if (!title || !instructor || !price) {
        showMsg("course-msg", "please fill all required fields", "error");
        return;
    }

    const response = await fetch(API_URL + "/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, instructor, price, category, description })
    });

    const data = await response.json();
    if (!data.success) { showMsg("course-msg", data.message, "error"); return; }

    showMsg("course-msg", "course added successfully!", "success");
    document.getElementById("c-title").value = "";
    document.getElementById("c-instructor").value = "";
    document.getElementById("c-price").value = "";
    document.getElementById("c-desc").value = "";
    loadCourses("all-courses-grid");
}

async function deleteCourse(id) {
    const confirmed = window.confirm("Delete this course?");
    if (!confirmed) return;

    const response = await fetch(API_URL + "/courses/" + id, { method: "DELETE" });
    const data = await response.json();
    if (!data.success) { alert("Failed to delete course"); return; }
    loadCourses("all-courses-grid");
}

async function editCourse(id) {
    const title = prompt("Enter new title");
    const price = prompt("Enter new price");
    if (!title || !price) return;

    const response = await fetch(API_URL + "/courses/" + id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, price })
    });

    const data = await response.json();
    if (!data.success) { alert("Failed to update course"); return; }
    loadCourses("all-courses-grid");
}

async function rateCourse() {
    const id = document.getElementById("r-course-id").value;
    const rating = document.getElementById("r-rating").value;

    if (!id || !rating) {
        showMsg("rate-msg", "please enter course id and rating", "error");
        return;
    }

    const response = await fetch(API_URL + "/courses/" + id + "/rate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating: Number(rating) })
    });

    const data = await response.json();
    if (!data.success) { showMsg("rate-msg", data.message, "error"); return; }
    showMsg("rate-msg", "rating submitted! avg: " + data.averageRating.toFixed(1), "success");
    loadCourses("all-courses-grid");
}


window.onload = function() {
    updateNavbar();
    setupOtp();
    loadCourses("home-courses-grid");
};