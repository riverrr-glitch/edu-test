/**
 * EduAdmit - Portal Application Logic
 * Implements a pure Client-Side SPA with local storage persistence.
 */

// Initial Seed Data (in case local storage is empty)
const SEED_SCHOOLS = [
  {
    id: "sch-horizon-intl",
    name: "Horizon International School",
    board: "IB",
    est: "2012",
    desc: "Empowering global learners through rigorous inquiries, balanced academics, and state-of-the-art robotic and STEM labs. We focus on critical thinking and intercultural understanding.",
    grades: "Nursery - Grade 12",
    fees: "$12,000+",
    facilities: ["STEM Labs", "Sports Complex", "Art Center", "Digital Classrooms"],
    city: "New York",
    address: "580 Park Avenue, NY 10021",
    email: "admissions@horizonintl.edu",
    phone: "+1 (212) 555-0190",
    theme: "gradient-purple"
  },
  {
    id: "sch-pinecrest-acad",
    name: "Pinecrest Preparatory Academy",
    board: "CBSE",
    est: "1998",
    desc: "A legacy of academic brilliance. Providing high-standard CBSE education paired with national-level athletics and a creative visual arts curriculum.",
    grades: "Grade 6 - Grade 12",
    fees: "$3,000 - $6,000",
    facilities: ["Sports Complex", "Art Center", "Digital Classrooms", "Transport"],
    city: "Chicago",
    address: "1420 Pinecrest Road, IL 60614",
    email: "office@pinecrestprep.edu",
    phone: "+1 (312) 555-0210",
    theme: "gradient-blue"
  },
  {
    id: "sch-apex-stem",
    name: "Apex STEM Academy",
    board: "ICSE",
    est: "2018",
    desc: "Dedicated entirely to science, technology, engineering, and mathematics. We integrate hands-on coding, mechanical fabrication, and digital classes into standard ICSE boards.",
    grades: "Nursery - Grade 10",
    fees: "$6,000 - $12,000",
    facilities: ["STEM Labs", "Digital Classrooms", "Transport"],
    city: "San Francisco",
    address: "951 Innovation Blvd, CA 94107",
    email: "join@apexstem.edu",
    phone: "+1 (415) 555-0842",
    theme: "gradient-emerald"
  },
  {
    id: "sch-sunset-valley",
    name: "Sunset Valley Academy",
    board: "State Board",
    est: "1985",
    desc: "Fostering standard education in a warm, welcoming community environment. Providing comprehensive residential hostels, arts, and transportation facilities.",
    grades: "Nursery - Grade 12",
    fees: "$1,000 - $3,000",
    facilities: ["Art Center", "Hostel Facility", "Transport"],
    city: "Austin",
    address: "3200 Sunset Trail, TX 78704",
    email: "info@sunsetvalley.edu",
    phone: "+1 (512) 555-0453",
    theme: "gradient-amber"
  }
];

const SEED_APPLICATIONS = [
  {
    id: "ADM-2026-X8Y1K",
    schoolId: "sch-horizon-intl",
    studentName: "Emily Watson",
    dob: "2010-04-12",
    gender: "Female",
    grade: "Grade 10",
    prevSchool: "Brooklyn Middle School",
    parentName: "Sarah Watson",
    parentEmail: "sarah.w@example.com",
    parentPhone: "+1 (212) 555-9011",
    status: "Pending",
    appliedDate: "2026-05-28"
  },
  {
    id: "ADM-2026-P2Q7M",
    schoolId: "sch-pinecrest-acad",
    studentName: "Liam Henderson",
    dob: "2009-08-21",
    gender: "Male",
    grade: "Grade 11",
    prevSchool: "Pinecrest Junior High",
    parentName: "Robert Henderson",
    parentEmail: "robert.h@example.com",
    parentPhone: "+1 (312) 555-4509",
    status: "Approved",
    appliedDate: "2026-05-25"
  },
  {
    id: "ADM-2026-J9A5Z",
    schoolId: "sch-horizon-intl",
    studentName: "Chloe Zhang",
    dob: "2015-11-03",
    gender: "Female",
    grade: "Grade 5",
    prevSchool: "Lexington Primary",
    parentName: "Wei Zhang",
    parentEmail: "wei.z@example.com",
    parentPhone: "+1 (212) 555-3344",
    status: "Rejected",
    appliedDate: "2026-05-22"
  }
];

class EduAdmitApp {
  constructor() {
    this.schools = [];
    this.applications = [];
    this.currentView = "home";
    this.selectedSchoolPortalId = null;

    this.initDatabase();
  }

  // --- Database Logic ---
  initDatabase() {
    const cachedSchools = localStorage.getItem("edu_schools");
    const cachedApps = localStorage.getItem("edu_applications");

    if (!cachedSchools) {
      this.schools = [...SEED_SCHOOLS];
      this.saveSchools();
    } else {
      this.schools = JSON.parse(cachedSchools);
    }

    if (!cachedApps) {
      this.applications = [...SEED_APPLICATIONS];
      this.saveApplications();
    } else {
      this.applications = JSON.parse(cachedApps);
    }
  }

  saveSchools() {
    localStorage.setItem("edu_schools", JSON.stringify(this.schools));
  }

  saveApplications() {
    localStorage.setItem("edu_applications", JSON.stringify(this.applications));
  }

  // --- Core Lifecycle ---
  init() {
    // Initialise SPA Routing
    this.handleViewChange();

    // Populate selectors, listings and counters
    this.renderSchoolsGrid();
    this.populateSchoolDropdowns();
    this.updateStatsCounters();

    // Set up standard window bindings
    window.addEventListener("popstate", () => this.handleViewChange());
  }

  // --- SPA Router ---
  navigateTo(viewId, params = {}) {
    this.currentView = viewId;
    
    // Close modal if shifting page
    document.getElementById("school-detail-modal").classList.add("hidden");
    
    // Highlight links
    document.querySelectorAll(".nav-item").forEach(item => {
      item.classList.remove("active");
    });
    const activeLink = document.getElementById(`nav-${viewId}`);
    if (activeLink) activeLink.classList.add("active");

    // Hide mobile menu if open
    document.getElementById("nav-links").classList.remove("active");

    // Toggle views
    document.querySelectorAll(".app-view").forEach(view => {
      view.classList.remove("active");
    });
    const activeView = document.getElementById(`view-${viewId}`);
    if (activeView) activeView.classList.add("active");

    // Handle view specific entries
    if (viewId === "home") {
      this.renderSchoolsGrid();
      this.updateStatsCounters();
    } else if (viewId === "student-apply") {
      this.populateSchoolDropdowns();
      if (params.schoolId) {
        document.getElementById("apply-target-school").value = params.schoolId;
      } else {
        document.getElementById("student-apply-form").reset();
      }
    } else if (viewId === "school-portal") {
      this.populateSchoolDropdowns();
      if (this.selectedSchoolPortalId) {
        this.enterSchoolPortal(this.selectedSchoolPortalId);
      } else {
        this.exitSchoolPortal();
      }
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  handleViewChange() {
    // Falls back to current loaded state
    this.navigateTo(this.currentView);
  }

  toggleMobileMenu() {
    const navLinks = document.getElementById("nav-links");
    navLinks.classList.toggle("active");
  }

  // --- Stats Dashboard UI ---
  updateStatsCounters() {
    document.getElementById("stat-schools-count").textContent = this.schools.length;
    document.getElementById("stat-students-count").textContent = this.applications.length;
    
    const admitted = this.applications.filter(app => app.status === "Approved").length;
    document.getElementById("stat-admitted-count").textContent = admitted;
  }

  // --- Search & Filtering (Explore View) ---
  filterSchools() {
    const query = document.getElementById("school-search-input").value.toLowerCase();
    const curriculum = document.getElementById("filter-curriculum").value;
    const level = document.getElementById("filter-level").value;

    const filtered = this.schools.filter(school => {
      const matchSearch = school.name.toLowerCase().includes(query) ||
                          school.desc.toLowerCase().includes(query) ||
                          school.city.toLowerCase().includes(query);
      
      const matchCurriculum = curriculum === "" || school.board === curriculum;
      
      let matchLevel = true;
      if (level === "primary") {
        matchLevel = school.grades.toLowerCase().includes("nursery") || school.grades.toLowerCase().includes("grade 5");
      } else if (level === "secondary") {
        matchLevel = school.grades.toLowerCase().includes("grade 6") || school.grades.toLowerCase().includes("grade 10") || school.grades.toLowerCase().includes("nursery - grade 12");
      } else if (level === "higher") {
        matchLevel = school.grades.toLowerCase().includes("grade 11") || school.grades.toLowerCase().includes("grade 12") || school.grades.toLowerCase().includes("nursery - grade 12");
      }

      return matchSearch && matchCurriculum && matchLevel;
    });

    this.renderSchoolsGrid(filtered);
  }

  resetFilters() {
    document.getElementById("school-search-input").value = "";
    document.getElementById("filter-curriculum").value = "";
    document.getElementById("filter-level").value = "";
    this.renderSchoolsGrid();
  }

  // --- Renderer: School Directory Card List ---
  renderSchoolsGrid(customList = null) {
    const grid = document.getElementById("schools-grid");
    const emptyState = document.getElementById("no-schools-view");
    const countBadge = document.getElementById("results-count");
    
    const list = customList || this.schools;
    grid.innerHTML = "";

    if (list.length === 0) {
      grid.classList.add("hidden");
      emptyState.classList.remove("hidden");
      countBadge.textContent = "0 matches found";
      return;
    }

    grid.classList.remove("hidden");
    emptyState.classList.add("hidden");
    countBadge.textContent = `Showing ${list.length} institution${list.length === 1 ? "" : "s"}`;

    list.forEach(school => {
      const card = document.createElement("div");
      card.className = "school-card";
      
      // Compute icon items
      const estYear = school.est ? `Est. ${school.est}` : "Newly Est.";
      
      card.innerHTML = `
        <div class="card-banner ${school.theme || 'gradient-purple'}">
          <span class="card-board-badge">${school.board}</span>
          <h3 class="card-title">${school.name}</h3>
        </div>
        <div class="card-body">
          <p class="card-desc">${school.desc}</p>
          <ul class="card-info-list">
            <li><i class="ri-map-pin-line"></i> ${school.city}</li>
            <li><i class="ri-calendar-line"></i> ${estYear}</li>
            <li><i class="ri-graduation-cap-line"></i> ${school.grades}</li>
            <li><i class="ri-money-dollar-circle-line"></i> ${school.fees}</li>
          </ul>
          <div class="card-footer">
            <button class="btn btn-secondary" onclick="app.openSchoolModal('${school.id}')">View Profile</button>
            <button class="btn btn-primary" onclick="app.navigateTo('student-apply', {schoolId: '${school.id}'})">Apply Admission</button>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  // --- Dynamic Dropdown Population ---
  populateSchoolDropdowns() {
    const selectors = [
      document.getElementById("apply-target-school"),
      document.getElementById("portal-school-select")
    ];

    selectors.forEach(select => {
      if (!select) return;
      
      // Save current selection value if valid
      const curValue = select.value;
      select.innerHTML = '<option value="" disabled selected>Choose institution...</option>';
      
      this.schools.forEach(school => {
        const opt = document.createElement("option");
        opt.value = school.id;
        opt.textContent = `${school.name} (${school.board})`;
        select.appendChild(opt);
      });

      if (curValue) {
        select.value = curValue;
      }
    });
  }

  // --- Modal Controllers ---
  openSchoolModal(schoolId) {
    const school = this.schools.find(s => s.id === schoolId);
    if (!school) return;

    // Banner & Headers
    const banner = document.getElementById("modal-banner");
    banner.className = "modal-banner " + (school.theme || "gradient-purple");
    
    document.getElementById("modal-school-name").textContent = school.name;
    document.getElementById("modal-school-board").textContent = school.board;
    document.getElementById("modal-school-desc").textContent = school.desc;
    document.getElementById("modal-school-est").textContent = school.est || "N/A";
    document.getElementById("modal-school-grades").textContent = school.grades;
    document.getElementById("modal-school-fees").textContent = school.fees;
    document.getElementById("modal-school-address").textContent = school.address;
    document.getElementById("modal-school-email").textContent = school.email;
    document.getElementById("modal-school-phone").textContent = school.phone;

    // Render Facilities
    const facilitiesCont = document.getElementById("modal-school-facilities");
    facilitiesCont.innerHTML = "";
    if (school.facilities && school.facilities.length > 0) {
      school.facilities.forEach(fac => {
        const pill = document.createElement("span");
        pill.className = "facility-tag";
        pill.textContent = fac;
        facilitiesCont.appendChild(pill);
      });
    } else {
      facilitiesCont.innerHTML = '<span class="text-muted text-small">General campus facilities</span>';
    }

    // Apply Button Binding
    const applyBtn = document.getElementById("modal-apply-btn");
    applyBtn.onclick = () => {
      this.navigateTo("student-apply", { schoolId: school.id });
    };

    document.getElementById("school-detail-modal").classList.remove("hidden");
  }

  closeSchoolModal(event) {
    if (event.target === document.getElementById("school-detail-modal") || 
        event.target.closest(".modal-close-btn") || 
        event.target.closest(".btn-secondary")) {
      document.getElementById("school-detail-modal").classList.add("hidden");
    }
  }

  // --- Handlers: School Registration ---
  handleSchoolRegistration(event) {
    event.preventDefault();

    const name = document.getElementById("school-name").value.trim();
    const board = document.getElementById("school-board").value;
    const est = document.getElementById("school-est").value;
    const desc = document.getElementById("school-desc").value.trim();
    const grades = document.getElementById("school-grades").value;
    const fees = document.getElementById("school-fees").value;
    const city = document.getElementById("school-city").value.trim();
    const address = document.getElementById("school-address").value.trim();
    const email = document.getElementById("school-email").value.trim();
    const phone = document.getElementById("school-phone").value.trim();
    
    // Theme theme preset values
    const selectedThemeEl = document.querySelector('input[name="school-theme"]:checked');
    const theme = selectedThemeEl ? selectedThemeEl.value : "gradient-purple";

    // Gather Facilities
    const facilities = [];
    document.querySelectorAll('input[name="facility"]:checked').forEach(cb => {
      facilities.push(cb.value);
    });

    const newId = "sch-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Math.floor(1000 + Math.random() * 9000);

    const newSchool = {
      id: newId,
      name,
      board,
      est,
      desc,
      grades,
      fees,
      facilities,
      city,
      address,
      email,
      phone,
      theme
    };

    this.schools.push(newSchool);
    this.saveSchools();

    // Trigger feedback and return
    this.showToast(`Institution "${name}" Registered Successfully!`, "success");
    event.target.reset();

    // Navigate to dashboard
    this.navigateTo("home");
  }

  // --- Handlers: Student Admission Application ---
  handleStudentApplication(event) {
    event.preventDefault();

    const schoolId = document.getElementById("apply-target-school").value;
    const studentName = document.getElementById("student-name").value.trim();
    const dob = document.getElementById("student-dob").value;
    const gender = document.getElementById("student-gender").value;
    const grade = document.getElementById("student-grade").value;
    const prevSchool = document.getElementById("student-prev-school").value.trim();
    const parentName = document.getElementById("parent-name").value.trim();
    const parentEmail = document.getElementById("parent-email").value.trim();
    const parentPhone = document.getElementById("parent-phone").value.trim();

    // Generate unique Tracking Reference ID (Format: ADM-2026-XXXXX)
    const randomHex = Math.random().toString(36).substring(2, 7).toUpperCase();
    const newRefId = `ADM-2026-${randomHex}`;

    // Get current ISO formatted Date
    const appliedDate = new Date().toISOString().split('T')[0];

    const newApplication = {
      id: newRefId,
      schoolId,
      studentName,
      dob,
      gender,
      grade,
      prevSchool: prevSchool || "None / Home-schooled",
      parentName,
      parentEmail,
      parentPhone,
      status: "Pending",
      appliedDate
    };

    this.applications.push(newApplication);
    this.saveApplications();

    this.showToast(`Application submitted! Ref ID: ${newRefId}`, "success");
    event.target.reset();

    // Re-route to Tracking view and pre-fill tracking ID
    this.navigateTo("track-status");
    document.getElementById("track-id").value = newRefId;
    this.trackApplication();
  }

  // --- Handlers: Application Tracking ---
  trackApplication() {
    const query = document.getElementById("track-id").value.trim();
    const resultBox = document.getElementById("tracking-result");
    const selectWrapper = document.getElementById("quick-track-list-wrapper");
    const selectList = document.getElementById("quick-track-list");

    resultBox.classList.add("hidden");
    selectWrapper.classList.add("hidden");

    if (!query) {
      this.showToast("Please enter an Application Reference ID or Email address.", "error");
      return;
    }

    // Attempt matching by ID (Exact match) or Email (Case-insensitive match)
    const matches = this.applications.filter(app => {
      return app.id.toUpperCase() === query.toUpperCase() || 
             app.parentEmail.toLowerCase() === query.toLowerCase();
    });

    if (matches.length === 0) {
      this.showToast("No admission records found matching your reference ID or Email.", "error");
      return;
    }

    // Case 1: Multiple applications found for parent's email address
    if (matches.length > 1) {
      selectList.innerHTML = "";
      selectWrapper.classList.remove("hidden");
      
      matches.forEach(app => {
        const targetSch = this.schools.find(s => s.id === app.schoolId);
        const schName = targetSch ? targetSch.name : "Registered School";
        
        const item = document.createElement("div");
        item.className = "quick-track-item";
        item.onclick = () => {
          document.getElementById("track-id").value = app.id;
          this.trackApplication();
        };
        
        item.innerHTML = `
          <div class="quick-track-info">
            <h5>${app.studentName}</h5>
            <p>${schName} • Grade ${app.grade}</p>
          </div>
          <span class="status-badge ${app.status.toLowerCase()}">${app.status}</span>
        `;
        selectList.appendChild(item);
      });
      return;
    }

    // Case 2: Direct match or single match
    const app = matches[0];
    const targetSchool = this.schools.find(s => s.id === app.schoolId);

    // Populate Fields
    document.getElementById("track-student-name").textContent = app.studentName;
    document.getElementById("track-ref-id").textContent = app.id;
    document.getElementById("track-school-name").textContent = targetSchool ? targetSchool.name : "Admitted School";
    document.getElementById("track-grade").textContent = app.grade;
    document.getElementById("track-parent-name").textContent = app.parentName;
    document.getElementById("track-contact").textContent = `${app.parentEmail} • ${app.parentPhone}`;

    // Adjust main status badge styling
    const badge = document.getElementById("track-status-badge");
    badge.className = `status-badge ${app.status.toLowerCase()}`;
    badge.textContent = app.status;

    // Reset Stepper states
    const stepSub = document.getElementById("step-submitted");
    const stepRev = document.getElementById("step-review");
    const stepDec = document.getElementById("step-decision");
    const decTitle = document.getElementById("decision-title");
    const decDesc = document.getElementById("decision-desc");

    stepSub.className = "step done";
    stepRev.className = "step";
    stepDec.className = "step";
    
    // Submited details date
    document.getElementById("date-submitted").textContent = this.formatDate(app.appliedDate);

    if (app.status === "Pending") {
      stepRev.className = "step active";
      // Loader icon
      stepRev.querySelector(".step-bullet").innerHTML = '<i class="ri-loader-3-line ri-spin"></i>';
      stepDec.querySelector(".step-bullet").innerHTML = '<i class="ri-medal-line"></i>';
      decTitle.textContent = "Final Decision";
      decDesc.textContent = "Awaiting decision.";
    } else if (app.status === "Approved") {
      stepRev.className = "step done";
      stepRev.querySelector(".step-bullet").innerHTML = '<i class="ri-check-line"></i>';
      
      stepDec.className = "step approved";
      stepDec.querySelector(".step-bullet").innerHTML = '<i class="ri-checkbox-circle-line"></i>';
      decTitle.textContent = "Admission Secured!";
      decDesc.textContent = "Congratulations! Admission offer has been approved.";
    } else if (app.status === "Rejected") {
      stepRev.className = "step done";
      stepRev.querySelector(".step-bullet").innerHTML = '<i class="ri-check-line"></i>';

      stepDec.className = "step rejected";
      stepDec.querySelector(".step-bullet").innerHTML = '<i class="ri-close-circle-line"></i>';
      decTitle.textContent = "Application Declined";
      decDesc.textContent = "We regret to inform you that the application was declined.";
    }

    resultBox.classList.remove("hidden");
  }

  // --- Handlers: School Administration Portal ---
  enterSchoolPortal(customId = null) {
    const selection = customId || document.getElementById("portal-school-select").value;
    if (!selection) return;

    this.selectedSchoolPortalId = selection;
    
    // Ensure dropdown is selection aligned
    document.getElementById("portal-school-select").value = selection;

    const school = this.schools.find(s => s.id === selection);
    if (!school) return;

    // Toggle view elements
    document.getElementById("portal-gate").classList.add("hidden");
    document.getElementById("school-dashboard").classList.remove("hidden");

    // Title bindings
    document.getElementById("dash-school-name").textContent = school.name;
    document.getElementById("dash-school-meta").textContent = `Established ${school.est || 'N/A'} • ${school.board} Board`;
    document.getElementById("dash-school-phone").textContent = school.phone;

    // Render applications
    this.renderPortalApplications();
  }

  exitSchoolPortal() {
    this.selectedSchoolPortalId = null;
    document.getElementById("portal-school-select").value = "";
    document.getElementById("portal-gate").classList.remove("hidden");
    document.getElementById("school-dashboard").classList.add("hidden");
  }

  renderPortalApplications() {
    if (!this.selectedSchoolPortalId) return;

    const filterStatus = document.getElementById("portal-filter-status").value;
    const body = document.getElementById("portal-applications-body");
    const emptyState = document.getElementById("portal-empty-state");

    body.innerHTML = "";

    // Load applications for current school
    const schoolApps = this.applications.filter(app => app.schoolId === this.selectedSchoolPortalId);

    // Apply dashboard stat widgets counts
    const totalCount = schoolApps.length;
    const pendingCount = schoolApps.filter(a => a.status === "Pending").length;
    const approvedCount = schoolApps.filter(a => a.status === "Approved").length;
    const rejectedCount = schoolApps.filter(a => a.status === "Rejected").length;

    document.getElementById("dash-stat-total").textContent = totalCount;
    document.getElementById("dash-stat-pending").textContent = pendingCount;
    document.getElementById("dash-stat-approved").textContent = approvedCount;
    document.getElementById("dash-stat-rejected").textContent = rejectedCount;

    // Filter list
    const filteredApps = schoolApps.filter(app => {
      return filterStatus === "all" || app.status === filterStatus;
    });

    if (filteredApps.length === 0) {
      emptyState.classList.remove("hidden");
      return;
    }
    emptyState.classList.add("hidden");

    filteredApps.forEach(app => {
      const row = document.createElement("tr");
      
      let actionHtml = "";
      if (app.status === "Pending") {
        actionHtml = `
          <div class="flex gap-8 justify-end">
            <button class="btn btn-success btn-icon" onclick="app.updateApplicationStatus('${app.id}', 'Approved')"><i class="ri-checkbox-circle-fill"></i> Approve</button>
            <button class="btn btn-danger btn-icon" onclick="app.updateApplicationStatus('${app.id}', 'Rejected')"><i class="ri-close-circle-fill"></i> Decline</button>
          </div>
        `;
      } else {
        actionHtml = `<span class="text-muted">No actions pending</span>`;
      }

      row.innerHTML = `
        <td><strong class="text-secondary">${app.id}</strong></td>
        <td><strong>${app.studentName}</strong><br><span class="text-muted" style="font-size: 11px;">DOB: ${this.formatDate(app.dob)} • ${app.gender}</span></td>
        <td><span class="count-badge">${app.grade}</span></td>
        <td>${app.parentName}<br><span class="text-muted" style="font-size: 11px;">${app.parentEmail} • ${app.parentPhone}</span></td>
        <td>${this.formatDate(app.appliedDate)}</td>
        <td><span class="status-badge ${app.status.toLowerCase()}">${app.status}</span></td>
        <td class="text-right">${actionHtml}</td>
      `;
      
      body.appendChild(row);
    });
  }

  updateApplicationStatus(appId, newStatus) {
    const app = this.applications.find(a => a.id === appId);
    if (!app) return;

    app.status = newStatus;
    this.saveApplications();

    this.showToast(`Application ${appId} marked as ${newStatus}`, "info");

    // Refresh Dashboard Layout
    this.renderPortalApplications();
    this.updateStatsCounters();
  }

  // --- Dynamic System Toasts ---
  showToast(message, type = "info") {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;

    let icon = "ri-information-line";
    if (type === "success") icon = "ri-checkbox-circle-line";
    if (type === "error") icon = "ri-error-warning-line";

    toast.innerHTML = `
      <i class="${icon}"></i>
      <span>${message}</span>
    `;

    container.appendChild(toast);

    // Fade out and remove automatically
    setTimeout(() => {
      toast.style.animation = "fadeIn 0.3s ease reverse forwards";
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, 4000);
  }

  // --- Util Helpers ---
  formatDate(dateStr) {
    if (!dateStr) return "";
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString(undefined, options);
  }
}

// Initialise App Singleton
const app = new EduAdmitApp();
document.addEventListener("DOMContentLoaded", () => app.init());
