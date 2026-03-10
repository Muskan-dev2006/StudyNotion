async function loadDashboard() {
    const user = getUser();
    if (!user) { showPage("login-page"); return; }

    document.getElementById("dash-name").textContent = "Hey, " + user.name + " 👋";
    document.getElementById("dash-role").textContent = user.role;

    // show/hide sidebar items by role
    document.querySelectorAll(".student-only").forEach(el => {
        el.style.display = user.role == "Student" ? "block" : "none";
    });
    document.querySelectorAll(".instructor-only").forEach(el => {
        el.style.display = user.role == "Instructor" ? "block" : "none";
    });
    document.querySelectorAll(".admin-only").forEach(el => {
        el.style.display = user.role == "Admin" ? "block" : "none";
    });

    // avatar initials
    const initials = user.name.split(" ").map(n => n[0]).join("").toUpperCase();
    const avatarEl = document.getElementById("avatar-initials");
    if (avatarEl) avatarEl.textContent = initials;

    if (user.role == "Student") {
        loadStudentOverview(user);
    } else if (user.role == "Instructor") {
        loadInstructorOverview(user);
    } else if (user.role == "Admin") {
        loadAdminDashboard(user);
    }
}

// ---- STUDENT ----

async function loadStudentOverview(user) {
    document.getElementById("tab-enrolled-label").style.display = "block";
    document.getElementById("tab-mycourses-label").style.display = "none";
    document.getElementById("enrolled-count-label").textContent = "Enrolled Courses";

    // enrolled courses
    const res1 = await fetch(API_URL + "/users/" + user.id + "/enrolled-courses");
    const d1 = await res1.json();
    const courses = d1.data || [];
    document.getElementById("enrolled-count").textContent = courses.length;

    // wishlist count
    const res2 = await fetch(API_URL + "/users/" + user.id + "/wishlist");
    const d2 = await res2.json();
    const wishlistCount = (d2.data || []).length;
    const wishlistEl = document.getElementById("wishlist-count");
    if (wishlistEl) wishlistEl.textContent = wishlistCount;

    // cart count
    const res3 = await fetch(API_URL + "/users/" + user.id + "/cart");
    const d3 = await res3.json();
    const cartCount = (d3.data || []).length;
    const cartEl = document.getElementById("cart-count-dash");
    if (cartEl) cartEl.textContent = cartCount;

    // render enrolled courses
    const container = document.getElementById("enrolled-courses");
    if (courses.length == 0) {
        container.innerHTML = "<p>You are not enrolled in any course yet. <button class='link-btn' onclick=\"showPage('courses-page'); loadCourses('all-courses-grid')\">Browse courses →</button></p>";
        return;
    }

    let html = "";
    courses.forEach(course => {
        html += `
            <div class="course-card" onclick="navigateToCourse('${course.id}', 'dashboard-page', loadDashboard)">
                <div class="card-img">📚</div>
                <div class="card-body">
                    <h3>${course.title}</h3>
                    <p>${course.description}</p>
                    <p style="font-size:12px; color:#999; margin-top:6px">⭐ ${course.rating}</p>
                </div>
                <div class="card-footer" onclick="event.stopPropagation()">
                    <span class="price">₹${course.price}</span>
                    <button class="btn-primary" onclick="navigateToCourse('${course.id}', 'dashboard-page', loadDashboard)">Continue →</button>
                </div>
            </div>
        `;
    });
    container.innerHTML = html;
}

// ---- INSTRUCTOR ----

async function loadInstructorOverview(user) {
    document.getElementById("tab-enrolled-label").style.display = "none";
    document.getElementById("tab-mycourses-label").style.display = "block";
    document.getElementById("enrolled-count-label").textContent = "Courses Created";

    const response = await fetch(API_URL + "/courses");
    const data = await response.json();
    const allCourses = data.data || [];
    const myCourses = allCourses.filter(c => c.instructor == user.name || c.instructor == user.id);

    document.getElementById("enrolled-count").textContent = myCourses.length;

    // total views and students
    let totalViews = 0;
    let totalStudents = 0;
    myCourses.forEach(c => {
        totalViews += c.views || 0;
        totalStudents += (c.studentsEnrolled || []).length;
    });

    const viewsEl = document.getElementById("total-views");
    const studentsEl = document.getElementById("total-students");
    if (viewsEl) viewsEl.textContent = totalViews;
    if (studentsEl) studentsEl.textContent = totalStudents;

    const container = document.getElementById("enrolled-courses");
    if (myCourses.length == 0) {
        container.innerHTML = "<p>You have not created any courses yet.</p>";
        return;
    }

    let html = "";
    myCourses.forEach(course => {
        html += buildInstructorCard(course);
    });
    container.innerHTML = html;
}

function buildInstructorCard(course) {
    return `
        <div class="course-card">
            <div class="card-img">🎓</div>
            <div class="card-body">
                <p class="course-id-label">ID: ${course.id}</p>
                <h3>${course.title}</h3>
                <p>${course.description}</p>
                <p style="font-size:12px; color:#999; margin-top:6px">
                    ⭐ ${course.rating} &nbsp;|&nbsp;
                    👥 ${(course.studentsEnrolled || []).length} students &nbsp;|&nbsp;
                    👁️ ${course.views || 0} views
                </p>
            </div>
            <div class="card-footer">
                <span class="price">₹${course.price}</span>
                <div style="display:flex; gap:6px">
                    <button class="btn-edit" onclick="editCourse('${course.id}')">Edit</button>
                    <button class="btn-delete" onclick="deleteCourseAndReload('${course.id}')">Delete</button>
                </div>
            </div>
        </div>
    `;
}

async function loadManageCourses() {
    const user = getUser();
    const response = await fetch(API_URL + "/courses");
    const data = await response.json();
    const allCourses = data.data || [];
    const myCourses = allCourses.filter(c => c.instructor == user.name || c.instructor == user.id);

    const container = document.getElementById("manage-courses-grid");
    if (myCourses.length == 0) {
        container.innerHTML = "<p>You have not created any courses yet.</p>";
        return;
    }

    let html = "";
    myCourses.forEach(course => { html += buildInstructorCard(course); });
    container.innerHTML = html;
}

async function loadInsights() {
    const user = getUser();
    const response = await fetch(API_URL + "/courses");
    const data = await response.json();
    const allCourses = data.data || [];
    const myCourses = allCourses.filter(c => c.instructor == user.name || c.instructor == user.id);

    const container = document.getElementById("insights-grid");

    if (myCourses.length == 0) {
        container.innerHTML = "<p>No courses to show insights for.</p>";
        return;
    }

    let html = "";
    myCourses.forEach(course => {
        const students = (course.studentsEnrolled || []).length;
        const views = course.views || 0;
        const clicks = course.clicks || 0;
        const ctr = views > 0 ? ((clicks / views) * 100).toFixed(1) : "0.0";
        const avgRating = course.rating || 0;

        html += `
            <div class="insight-card">
                <div class="insight-header">
                    <h3>${course.title}</h3>
                    <span class="price">₹${course.price}</span>
                </div>
                <div class="insight-stats">
                    <div class="insight-stat">
                        <span class="stat-value">${views}</span>
                        <span class="stat-label">👁️ Views</span>
                    </div>
                    <div class="insight-stat">
                        <span class="stat-value">${clicks}</span>
                        <span class="stat-label">🖱️ Clicks</span>
                    </div>
                    <div class="insight-stat">
                        <span class="stat-value">${ctr}%</span>
                        <span class="stat-label">📊 CTR</span>
                    </div>
                    <div class="insight-stat">
                        <span class="stat-value">${students}</span>
                        <span class="stat-label">👥 Students</span>
                    </div>
                    <div class="insight-stat">
                        <span class="stat-value">${avgRating}</span>
                        <span class="stat-label">⭐ Rating</span>
                    </div>
                    <div class="insight-stat">
                        <span class="stat-value">₹${students * course.price}</span>
                        <span class="stat-label">💰 Revenue</span>
                    </div>
                </div>
                <div class="insight-bar-wrap">
                    <span style="font-size:12px; color:#777">Enrollment rate</span>
                    <div class="insight-bar">
                        <div class="insight-bar-fill" style="width:${Math.min(students * 10, 100)}%"></div>
                    </div>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

async function addCourseFromDashboard() {
    const user = getUser();
    const title = document.getElementById("d-title").value;
    const price = document.getElementById("d-price").value;
    const category = document.getElementById("d-category").value;
    const description = document.getElementById("d-desc").value;

    if (!title || !price) {
        showMsg("dash-course-msg", "please fill title and price", "error");
        return;
    }

    const response = await fetch(API_URL + "/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, instructor: user.name, price, category, description })
    });

    const data = await response.json();

    if (!data.success) { showMsg("dash-course-msg", data.message, "error"); return; }
    showMsg("dash-course-msg", "course added successfully!", "success");
    document.getElementById("d-title").value = "";
    document.getElementById("d-price").value = "";
    document.getElementById("d-desc").value = "";
}

async function deleteCourseAndReload(id) {
    const confirmed = window.confirm("Delete this course?");
    if (!confirmed) return;

    const response = await fetch(API_URL + "/courses/" + id, { method: "DELETE" });
    const data = await response.json();

    if (!data.success) { alert("Failed to delete"); return; }
    const user = getUser();
    loadInstructorOverview(user);
    loadManageCourses();
}

// ---- COMMON ----

async function switchTab(tabName) {
    document.querySelectorAll(".tab-content").forEach(tab => tab.style.display = "none");
    document.querySelectorAll(".sidebar-item").forEach(item => item.classList.remove("active"));

    document.getElementById("tab-" + tabName).style.display = "block";
    const sidebarBtn = document.getElementById("sidebar-" + tabName);
    if (sidebarBtn) sidebarBtn.classList.add("active");

    const user = getUser();

    if (tabName == "courses") {
        const res = await fetch(API_URL + "/users/" + user.id + "/enrolled-courses");
        const d = await res.json();
        const courses = d.data || [];
        const container = document.getElementById("enrolled-courses-2");

        if (courses.length == 0) {
            container.innerHTML = "<p>You are not enrolled in any course yet.</p>";
            return;
        }

        let html = "";
        courses.forEach(course => {
            html += `
                <div class="course-card">
                    <div class="card-img">📚</div>
                    <div class="card-body">
                        <h3>${course.title}</h3>
                        <p>${course.description}</p>
                    </div>
                    <div class="card-footer">
                        <span class="price">₹${course.price}</span>
                        <button class="btn-primary" onclick="viewCourseContent('${course.id}')">Continue →</button>
                    </div>
                </div>
            `;
        });
        container.innerHTML = html;
    }

    if (tabName == "manage") loadManageCourses();
    if (tabName == "insights") loadInsights();
    if (tabName == "profile") loadProfile();
    if (tabName == "admin-overview") loadAdminDashboard(getUser());
    if (tabName == "admin-insights") loadAdminInsights();
    if (tabName == "admin-instructors") loadAdminInstructors();
    if (tabName == "admin-students") loadAdminStudents();
    if (tabName == "admin-courses") loadAdminCourses();
}

function loadProfile() {
    const user = getUser();
    if (!user) return;
    document.getElementById("profile-name").value = user.name;
    document.getElementById("profile-email").value = user.email;
    document.getElementById("profile-role").value = user.role;

    const initials = user.name.split(" ").map(n => n[0]).join("").toUpperCase();
    const avatarEl = document.getElementById("avatar-initials");
    if (avatarEl) avatarEl.textContent = initials;
}

async function updateProfile() {
    const user = getUser();
    if (!user) return;

    const name = document.getElementById("profile-name").value;

    const response = await fetch(API_URL + "/users/" + user.id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name })
    });

    const data = await response.json();
    if (!data.success) { showMsg("profile-msg", data.message, "error"); return; }

    const updatedUser = Object.assign(user, { name });
    saveUser(updatedUser, localStorage.getItem("token"));
    updateNavbar();
    showMsg("profile-msg", "profile updated!", "success");
}

// ---- ADMIN ----

async function loadAdminDashboard(user) {
    document.getElementById("tab-enrolled-label").style.display = "none";
    document.getElementById("tab-mycourses-label").style.display = "none";

    // load stats into overview stat cards
    const response = await fetch(API_URL + "/admin/stats");
    const data = await response.json();
    const s = data.data;

    document.getElementById("enrolled-count-label").textContent = "Total Users";
    document.getElementById("enrolled-count").textContent = s.totalUsers;

    // override the stat cards area with admin stats
    const statsGrid = document.getElementById("admin-stats-grid");
    if (statsGrid) {
        statsGrid.innerHTML = `
            <div class="admin-stat-card">
                <div class="admin-stat-icon">👥</div>
                <div>
                    <p class="admin-stat-label">Total Users</p>
                    <h3 class="admin-stat-value">${s.totalUsers}</h3>
                </div>
            </div>
            <div class="admin-stat-card">
                <div class="admin-stat-icon">🎓</div>
                <div>
                    <p class="admin-stat-label">Students</p>
                    <h3 class="admin-stat-value">${s.totalStudents}</h3>
                </div>
            </div>
            <div class="admin-stat-card">
                <div class="admin-stat-icon">👨‍🏫</div>
                <div>
                    <p class="admin-stat-label">Instructors</p>
                    <h3 class="admin-stat-value">${s.totalInstructors}</h3>
                </div>
            </div>
            <div class="admin-stat-card">
                <div class="admin-stat-icon">📚</div>
                <div>
                    <p class="admin-stat-label">Total Courses</p>
                    <h3 class="admin-stat-value">${s.totalCourses}</h3>
                </div>
            </div>
            <div class="admin-stat-card">
                <div class="admin-stat-icon">📋</div>
                <div>
                    <p class="admin-stat-label">Total Enrollments</p>
                    <h3 class="admin-stat-value">${s.totalEnrollments}</h3>
                </div>
            </div>
            <div class="admin-stat-card" style="background:linear-gradient(135deg,#f5c518,#e0a800); color:#000">
                <div class="admin-stat-icon">💰</div>
                <div>
                    <p class="admin-stat-label" style="color:#333">Total Revenue</p>
                    <h3 class="admin-stat-value" style="color:#000">₹${s.totalRevenue.toLocaleString("en-IN")}</h3>
                </div>
            </div>
            <div class="admin-stat-card">
                <div class="admin-stat-icon">👁️</div>
                <div>
                    <p class="admin-stat-label">Total Views</p>
                    <h3 class="admin-stat-value">${s.totalViews}</h3>
                </div>
            </div>
            <div class="admin-stat-card">
                <div class="admin-stat-icon">🖱️</div>
                <div>
                    <p class="admin-stat-label">Total Clicks</p>
                    <h3 class="admin-stat-value">${s.totalClicks}</h3>
                </div>
            </div>
        `;
    }

    // also populate enrolled-courses div with a note
    document.getElementById("enrolled-courses").innerHTML = `
        <p style="color:#777">Use the sidebar to navigate admin sections.</p>
    `;
}

async function loadAdminInsights() {
    const response = await fetch(API_URL + "/admin/stats");
    const data = await response.json();
    const s = data.data;

    const ctr = s.totalViews > 0 ? ((s.totalClicks / s.totalViews) * 100).toFixed(1) : 0;
    const avgEnroll = s.totalCourses > 0 ? (s.totalEnrollments / s.totalCourses).toFixed(1) : 0;

    document.getElementById("admin-insights-content").innerHTML = `
        <div class="insight-card">
            <div class="insight-header"><h3>Platform Summary</h3></div>
            <div class="insight-stats" style="grid-template-columns:repeat(4,1fr)">
                <div class="insight-stat">
                    <span class="stat-value">${s.totalUsers}</span>
                    <span class="stat-label">👥 Registered Users</span>
                </div>
                <div class="insight-stat">
                    <span class="stat-value">${s.totalCourses}</span>
                    <span class="stat-label">📚 Courses Published</span>
                </div>
                <div class="insight-stat">
                    <span class="stat-value">₹${s.totalRevenue.toLocaleString("en-IN")}</span>
                    <span class="stat-label">💰 Total Revenue</span>
                </div>
                <div class="insight-stat">
                    <span class="stat-value">${s.totalEnrollments}</span>
                    <span class="stat-label">📋 Enrollments</span>
                </div>
            </div>
        </div>
        <div class="insight-card">
            <div class="insight-header"><h3>Engagement Metrics</h3></div>
            <div class="insight-stats" style="grid-template-columns:repeat(4,1fr)">
                <div class="insight-stat">
                    <span class="stat-value">${s.totalViews}</span>
                    <span class="stat-label">👁️ Total Views</span>
                </div>
                <div class="insight-stat">
                    <span class="stat-value">${s.totalClicks}</span>
                    <span class="stat-label">🖱️ Total Clicks</span>
                </div>
                <div class="insight-stat">
                    <span class="stat-value">${ctr}%</span>
                    <span class="stat-label">📊 Platform CTR</span>
                </div>
                <div class="insight-stat">
                    <span class="stat-value">${avgEnroll}</span>
                    <span class="stat-label">📈 Avg Enrollments/Course</span>
                </div>
            </div>
        </div>
    `;
}

async function loadAdminInstructors() {
    const response = await fetch(API_URL + "/admin/instructors");
    const data = await response.json();
    const instructors = data.data || [];

    const container = document.getElementById("admin-instructors-list");

    if (instructors.length == 0) {
        container.innerHTML = "<p>No instructors found.</p>";
        return;
    }

    let html = "";
    instructors.forEach(inst => {
        let coursesHtml = inst.courses.map(c => `
            <div class="admin-course-row">
                <span>${c.title}</span>
                <span>⭐ ${c.rating}</span>
                <span>👥 ${c.students}</span>
                <span>₹${c.price}</span>
                <button class="btn-delete" style="padding:4px 10px; font-size:12px" onclick="adminDeleteCourse('${c.id}')">Delete</button>
            </div>
        `).join("");

        html += `
            <div class="admin-instructor-card">
                <div class="admin-instructor-header">
                    <div>
                        <h3>${inst.name}</h3>
                        <p style="color:#777; font-size:13px">${inst.email}</p>
                    </div>
                    <div style="display:flex; gap:20px; text-align:center">
                        <div><p style="font-size:12px;color:#777">Courses</p><strong>${inst.totalCourses}</strong></div>
                        <div><p style="font-size:12px;color:#777">Students</p><strong>${inst.totalStudents}</strong></div>
                        <div><p style="font-size:12px;color:#777">Revenue</p><strong>₹${inst.totalRevenue.toLocaleString("en-IN")}</strong></div>
                        <div><p style="font-size:12px;color:#777">Avg Rating</p><strong>⭐ ${inst.avgRating}</strong></div>
                        <button class="btn-delete" onclick="adminDeleteUser('${inst.id}')">Remove</button>
                    </div>
                </div>
                <div class="admin-courses-list">
                    <p style="font-size:13px; font-weight:bold; margin-bottom:8px; color:#555">Courses:</p>
                    ${coursesHtml || "<p style='color:#aaa; font-size:13px'>No courses yet</p>"}
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

async function loadAdminStudents() {
    const response = await fetch(API_URL + "/admin/students");
    const data = await response.json();
    const students = data.data || [];

    const container = document.getElementById("admin-students-list");

    if (students.length == 0) {
        container.innerHTML = "<p>No students found.</p>";
        return;
    }

    let html = `
        <table class="admin-table">
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Enrolled</th>
                    <th>Wishlist</th>
                    <th>Cart</th>
                    <th>Total Spent</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
    `;

    students.forEach(s => {
        html += `
            <tr>
                <td><strong>${s.name}</strong></td>
                <td style="color:#777">${s.email}</td>
                <td>📚 ${s.enrolledCourses}</td>
                <td>❤️ ${s.wishlist}</td>
                <td>🛒 ${s.cart}</td>
                <td>₹${s.totalSpent.toLocaleString("en-IN")}</td>
                <td><button class="btn-delete" style="padding:4px 10px; font-size:12px" onclick="adminDeleteUser('${s.id}')">Remove</button></td>
            </tr>
        `;
    });

    html += `</tbody></table>`;
    container.innerHTML = html;
}

async function loadAdminCourses() {
    const response = await fetch(API_URL + "/courses");
    const data = await response.json();
    const courses = data.data || [];

    const container = document.getElementById("admin-courses-grid");

    let html = "";
    courses.forEach(course => {
        html += `
            <div class="course-card">
                <div class="card-img">📚</div>
                <div class="card-body">
                    <p class="course-id-label">ID: ${course.id}</p>
                    <h3>${course.title}</h3>
                    <p>${course.description}</p>
                    <p style="font-size:12px; color:#999; margin-top:6px">
                        ⭐ ${course.rating} &nbsp;|&nbsp;
                        👥 ${(course.studentsEnrolled || []).length} students &nbsp;|&nbsp;
                        by ${course.instructor}
                    </p>
                </div>
                <div class="card-footer">
                    <span class="price">₹${course.price}</span>
                    <button class="btn-delete" onclick="adminDeleteCourse('${course.id}')">Delete</button>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

async function adminDeleteUser(userId) {
    const confirmed = window.confirm("Remove this user from the platform?");
    if (!confirmed) return;

    const response = await fetch(API_URL + "/admin/users/" + userId, { method: "DELETE" });
    const data = await response.json();
    if (!data.success) { alert(data.message); return; }
    alert("User removed.");
    loadAdminInstructors();
    loadAdminStudents();
}

async function adminDeleteCourse(courseId) {
    const confirmed = window.confirm("Delete this course from the platform?");
    if (!confirmed) return;

    const response = await fetch(API_URL + "/admin/courses/" + courseId, { method: "DELETE" });
    const data = await response.json();
    if (!data.success) { alert(data.message); return; }
    alert("Course deleted.");
    loadAdminCourses();
    loadAdminInstructors();
}
