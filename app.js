// =====================================================
// SANKALP SHIKSHA SADAN
// SCHOOL MANAGEMENT SYSTEM
// app.js
// =====================================================

// =====================================================
// SUPABASE
// =====================================================

const hasSupabase =
  window.SUPABASE_URL &&
  window.SUPABASE_ANON_KEY &&
  !window.SUPABASE_URL.includes("YOUR_") &&
  !window.SUPABASE_ANON_KEY.includes("YOUR_");

const sb = hasSupabase
  ? window.supabase.createClient(
      window.SUPABASE_URL,
      window.SUPABASE_ANON_KEY
    )
  : null;


// =====================================================
// GLOBAL
// =====================================================

let currentUser = null;

window.currentRole = null;
window.teacherClass = "";
window.teacherMedium = "";
window.teacherActive = true;

const content =
  document.getElementById("content");


// =====================================================
// HTML ESCAPE
// =====================================================

function escapeHTML(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}


// =====================================================
// LOGIN / APP VIEW
// =====================================================

function showLogin() {

  document
    .getElementById("loginView")
    ?.classList.remove("hidden");

  document
    .getElementById("appView")
    ?.classList.add("hidden");
}


function showApplication() {

  document
    .getElementById("loginView")
    ?.classList.add("hidden");

  document
    .getElementById("appView")
    ?.classList.remove("hidden");
}


// =====================================================
// LOGIN
// =====================================================

async function login() {

  const msg =
    document.getElementById("loginMsg");

  if (!sb) {

    msg.textContent =
      "Supabase connection नहीं मिली। config.js check करें।";

    return;
  }

  const email =
    document
      .getElementById("email")
      .value
      .trim();

  const password =
    document
      .getElementById("password")
      .value;

  if (!email || !password) {

    msg.textContent =
      "Email और Password भरें।";

    return;
  }

  msg.textContent =
    "Login हो रहा है...";

  const {
    data,
    error
  } =
    await sb.auth.signInWithPassword({
      email,
      password
    });

  if (error) {

    msg.textContent =
      error.message;

    return;
  }

  currentUser =
    data.user;

  await showApp();
}


// =====================================================
// LOGOUT
// =====================================================

async function logout() {

  if (sb) {
    await sb.auth.signOut();
  }

  currentUser = null;

  window.currentRole = null;
  window.teacherClass = "";
  window.teacherMedium = "";
  window.teacherActive = true;

  location.reload();
}


// =====================================================
// SHOW APP
// =====================================================

async function showApp() {

  if (!sb || !currentUser) {

    showLogin();

    return;
  }

  const {
    data: profile,
    error
  } =
    await sb
      .from("profiles")
      .select(
        "id,name,role,class_name,medium,active,is_active"
      )
      .eq(
        "id",
        currentUser.id
      )
      .maybeSingle();

  if (error) {

    console.error(
      "PROFILE ERROR:",
      error
    );

    showLogin();

    const loginMsg =
      document.getElementById("loginMsg");

    if (loginMsg) {

      loginMsg.textContent =
        "Profile load नहीं हुई: " +
        error.message;
    }

    await sb.auth.signOut();

    return;
  }

  if (!profile) {

    showLogin();

    const loginMsg =
      document.getElementById("loginMsg");

    if (loginMsg) {

      loginMsg.textContent =
        "इस login user की profiles table में profile नहीं मिली।";
    }

    await sb.auth.signOut();

    return;
  }

  if (
    profile.role !== "owner" &&
    profile.role !== "teacher"
  ) {

    showLogin();

    const loginMsg =
      document.getElementById("loginMsg");

    if (loginMsg) {

      loginMsg.textContent =
        "इस account का valid role नहीं है।";
    }

    await sb.auth.signOut();

    return;
  }

  window.currentRole =
    profile.role;

  window.teacherClass =
    profile.class_name || "";

  window.teacherMedium =
    profile.medium || "";

  window.teacherActive =
    profile.active !== false &&
    profile.is_active !== false;

  showApplication();

  const roleBox =
    document.getElementById("userRole");

  if (roleBox) {

    roleBox.textContent =
      profile.role === "owner"
        ? "Owner"
        : "Teacher";
  }

  if (profile.role === "owner") {

    setupOwnerMenu();

    render("dashboard");

  } else {

    setupTeacherMenu();

    if (!window.teacherActive) {

      content.innerHTML = `

        <section class="card">

          <h2>🔴 Account Inactive</h2>

          <p>
            आपका teacher account inactive है।
          </p>

          <p>
            कृपया Owner से संपर्क करें।
          </p>

        </section>

      `;

      return;
    }

    render("attendance");
  }
}


// =====================================================
// OWNER MENU
// =====================================================

function setupOwnerMenu() {

  const nav =
    document.getElementById("nav");

  if (!nav) return;

  nav.innerHTML = `

    <button data-page="dashboard">
      🏠 Dashboard
    </button>

    <button data-page="students">
      👨‍🎓 Entry Register
    </button>

    <button data-page="fees">
      💰 Fee Collection
    </button>

    <button data-page="income">
      📒 Income Expenditure
    </button>

    <button data-page="attendance">
      📅 Attendance
    </button>

    <button data-page="salary">
      💵 Salary Register
    </button>

    <button data-page="staff">
      👩‍🏫 Staff Register
    </button>

    <button data-page="teachers">
      👨‍🏫 Teacher Management
    </button>

  `;

  nav
    .querySelectorAll("button[data-page]")
    .forEach(button => {

      button.addEventListener(
        "click",
        () => render(button.dataset.page)
      );

    });
}


// =====================================================
// TEACHER MENU
// =====================================================

function setupTeacherMenu() {

  const nav =
    document.getElementById("nav");

  if (!nav) return;

  nav.innerHTML = `

    <button data-page="attendance">
      📅 Attendance
    </button>

  `;

  nav
    .querySelectorAll("button[data-page]")
    .forEach(button => {

      button.addEventListener(
        "click",
        () => render(button.dataset.page)
      );

    });
}


// =====================================================
// MEDIUM → CLASS OPTIONS
// =====================================================

function getClassesByMedium(medium) {

  if (medium === "Hindi Medium") {

    return [
      "Class 1",
      "Class 2",
      "Class 3",
      "Class 4",
      "Class 5",
      "Class 6",
      "Class 7",
      "Class 8"
    ];

  }

  if (medium === "English Medium") {

    return [
      "Nursery",
      "LKG",
      "UKG",
      "Class 1",
      "Class 2",
      "Class 3",
      "Class 4",
      "Class 5"
    ];

  }

  return [];
}


// =====================================================
// MEDIUM CLASS DROPDOWN SETUP
// =====================================================

function setupMediumClassDropdown(
  mediumId,
  classId
) {

  const medium =
    document.getElementById(mediumId);

  const classSelect =
    document.getElementById(classId);

  if (!medium || !classSelect) return;

  medium.addEventListener(
    "change",
    function () {

      updateClassOptionsFor(
        this.value,
        classId
      );

    }
  );
}


function updateClassOptionsFor(
  mediumValue,
  classId
) {

  const classSelect =
    document.getElementById(classId);

  if (!classSelect) return;

  classSelect.innerHTML =
    `<option value="">Select Class</option>`;

  const classes =
    getClassesByMedium(
      mediumValue
    );

  classes.forEach(
    className => {

      const option =
        document.createElement("option");

      option.value =
        className;

      option.textContent =
        className;

      classSelect.appendChild(option);

    }
  );

  classSelect.disabled =
    classes.length === 0;
}


// =====================================================
// RENDER
// =====================================================

function render(page) {

  if (!content) return;


  // ===================================================
  // DASHBOARD
  // ===================================================

  if (page === "dashboard") {

    if (window.currentRole !== "owner") return;

    content.innerHTML = `

      <div class="grid">

        <div class="card">
          <h3>Students</h3>
          <b id="studentCount">—</b>
        </div>

        <div class="card">
          <h3>Staff</h3>
          <b id="staffCount">—</b>
        </div>

        <div class="card">
          <h3>Fees</h3>
          <b id="feeCount">—</b>
        </div>

        <div class="card">
          <h3>Attendance</h3>
          <b id="attCount">—</b>
        </div>

      </div>

    `;

    counts();

    return;
  }


  // ===================================================
  // TEACHER MANAGEMENT
  // ===================================================

  if (page === "teachers") {

    if (window.currentRole !== "owner") {

      content.innerHTML = `

        <section class="card">

          <h2>Access Denied</h2>

        </section>

      `;

      return;
    }

    content.innerHTML = `

      <section class="card">

        <h2>👨‍🏫 Teacher Management</h2>

        <form id="teacherForm">

          <input
            type="hidden"
            id="editingTeacherId"
          >

          <label class="form-group">

            <span>Teacher Name</span>

            <input
              id="teacherName"
              type="text"
              required
            >

          </label>

          <label class="form-group">

            <span>Teacher Email</span>

            <input
              id="teacherEmail"
              type="email"
              required
            >

          </label>

          <label class="form-group">

            <span>Password</span>

            <input
              id="teacherPassword"
              type="password"
              minlength="6"
              placeholder="Create password"
            >

            <small>
              New teacher के लिए password जरूरी है।
              Edit करते समय खाली छोड़ सकते हैं।
            </small>

          </label>

          <label class="form-group">

            <span>Medium</span>

            <select
              id="teacherMedium"
              required
            >

              <option value="">
                Select Medium
              </option>

              <option value="Hindi Medium">
                Hindi Medium
              </option>

              <option value="English Medium">
                English Medium
              </option>

            </select>

          </label>

          <label class="form-group">

            <span>Assigned Class</span>

            <select
              id="teacherClassInput"
              required
              disabled
            >

              <option value="">
                Select Class
              </option>

            </select>

          </label>

          <label class="form-group">

            <span>Teacher Status</span>

            <select
              id="teacherActiveInput"
            >

              <option value="true">
                Active
              </option>

              <option value="false">
                Inactive
              </option>

            </select>

          </label>

          <div class="form-actions">

            <button type="submit">
              💾 Save Teacher
            </button>

            <button
              type="button"
              id="cancelTeacherEdit"
              class="secondary"
              style="display:none"
              onclick="cancelTeacherEdit()"
            >
              Cancel Edit
            </button>

          </div>

          <p id="teacherMsg"></p>

        </form>

      </section>

      <section class="card">

        <h2>👨‍🏫 Teacher List</h2>

        <button
          type="button"
          onclick="loadTeachers()"
        >
          🔄 Refresh
        </button>

        <br><br>

        <div id="teacherList">
          Loading...
        </div>

      </section>

    `;

    document
      .getElementById("teacherForm")
      .addEventListener(
        "submit",
        saveTeacher
      );

    setupMediumClassDropdown(
      "teacherMedium",
      "teacherClassInput"
    );

    loadTeachers();

    return;
  }


  // ===================================================
  // ATTENDANCE
  // ===================================================

  if (
    page === "attendance" &&
    window.currentRole === "teacher"
  ) {

    renderTeacherAttendance();

    return;
  }


  if (
    page === "attendance" &&
    window.currentRole === "owner"
  ) {

    renderNormalForm({

      title: "Attendance Register",

      table: "attendance",

      fields: [

        ["attendance_date", "Date", "date", true],

        ["student_name", "Student Name", "text", true],

        ["class_name", "Class", "text", true],

        ["status", "Status", "text", true]

      ]

    });

    return;
  }


  // ===================================================
  // ENTRY REGISTER
  // ===================================================

  if (page === "students") {

    if (window.currentRole !== "owner") return;

    content.innerHTML = `

      <section class="card">

        <h2>प्रवेश Register</h2>

        <form id="dataForm">

          <label class="form-group">

            <span>
              Admission No.
            </span>

            <input
              name="admission_no"
              type="text"
              required
            >

          </label>


          <label class="form-group">

            <span>
              Student Name
            </span>

            <input
              name="student_name"
              type="text"
              required
            >

          </label>


          <label class="form-group">

            <span>
              Father Name
            </span>

            <input
              name="father_name"
              type="text"
              required
            >

          </label>


          <label class="form-group">

            <span>
              Mother Name
            </span>

            <input
              name="mother_name"
              type="text"
            >

          </label>


          <label class="form-group">

            <span>
              DOB
            </span>

            <input
              name="dob"
              type="date"
            >

          </label>


          <label class="form-group">

            <span>
              Business/Occupation
            </span>

            <input
              name="business"
              type="text"
            >

          </label>


          <label class="form-group">

            <span>
              Caste
            </span>

            <input
              name="caste"
              type="text"
            >

          </label>


          <label class="form-group">

            <span>
              Mobile
            </span>

            <input
              name="mobile"
              type="tel"
            >

          </label>


          <label class="form-group">

            <span>
              Medium
            </span>

            <select
              id="studentMedium"
              name="medium"
              required
            >

              <option value="">
                Select Medium
              </option>

              <option value="Hindi Medium">
                Hindi Medium
              </option>

              <option value="English Medium">
                English Medium
              </option>

            </select>

          </label>


          <label class="form-group">

            <span>
              Class
            </span>

            <select
              id="studentClass"
              name="class_name"
              required
              disabled
            >

              <option value="">
                Select Class
              </option>

            </select>

          </label>


          <label class="form-group">

            <span>
              Address
            </span>

            <input
              name="address"
              type="text"
            >

          </label>


          <label class="form-group">

            <span>
              Aadhaar
            </span>

            <input
              name="aadhaar"
              type="text"
            >

          </label>


          <div class="form-actions">

            <button type="submit">
              💾 Save
            </button>

            <button
              type="button"
              id="cancelEditButton"
              class="secondary"
              style="display:none"
              onclick="cancelEdit()"
            >
              Cancel Edit
            </button>

          </div>


          <span id="saveMsg"></span>

        </form>


        <hr>


        <div class="toolbar">

          <input
            id="search"
            placeholder="Search..."
          >

          <button
            type="button"
            onclick="loadRows('students')"
          >
            🔄 Refresh
          </button>

        </div>


        <div id="rows">
          Loading...
        </div>

      </section>

    `;


    setupMediumClassDropdown(
      "studentMedium",
      "studentClass"
    );


    document
      .getElementById("dataForm")
      .addEventListener(
        "submit",
        e => save(e, "students")
      );


    document
      .getElementById("search")
      .addEventListener(
        "input",
        e => filterCurrentRows(e.target.value)
      );


    loadRows("students");

    return;
  }


  // ===================================================
  // FEES
  // ===================================================

  if (page === "fees") {

    if (window.currentRole !== "owner") return;

    content.innerHTML = `

      <section class="card">

        <h2>💰 Fee Collection</h2>

        <form id="dataForm">


          <label class="form-group">

            <span>
              Receipt No.
            </span>

            <input
              name="receipt_no"
              type="text"
              required
            >

          </label>


          <label class="form-group">

            <span>
              Student Name
            </span>

            <input
              name="student_name"
              type="text"
              required
            >

          </label>


          <label class="form-group">

            <span>
              Medium
            </span>

            <select
              id="feeMedium"
              name="medium"
              required
            >

              <option value="">
                Select Medium
              </option>

              <option value="Hindi Medium">
                Hindi Medium
              </option>

              <option value="English Medium">
                English Medium
              </option>

            </select>

          </label>


          <label class="form-group">

            <span>
              Class
            </span>

            <select
              id="feeClass"
              name="class_name"
              required
              disabled
            >

              <option value="">
                Select Class
              </option>

            </select>

          </label>


          <label class="form-group">

            <span>
              Last Year Due
            </span>

            <input
              name="old_due"
              type="number"
              min="0"
              step="0.01"
            >

          </label>


          <label class="form-group">

            <span>
              Admission Fee
            </span>

            <input
              name="admission_fee"
              type="number"
              min="0"
              step="0.01"
            >

          </label>


          <label class="form-group">

            <span>
              Months
            </span>

            <input
              name="months"
              type="text"
              placeholder="April, May..."
            >

          </label>


          <label class="form-group">

            <span>
              December Exam Fee
            </span>

            <input
              name="dec_exam_fee"
              type="number"
              min="0"
              step="0.01"
            >

          </label>


          <label class="form-group">

            <span>
              April Exam Fee
            </span>

            <input
              name="apr_exam_fee"
              type="number"
              min="0"
              step="0.01"
            >

          </label>


          <label class="form-group">

            <span>
              Amount Paid
            </span>

            <input
              name="amount_paid"
              type="number"
              min="0"
              step="0.01"
              required
            >

          </label>


          <label class="form-group">

            <span>
              Payment Date
            </span>

            <input
              name="payment_date"
              type="date"
              required
            >

          </label>


          <div class="form-actions">

            <button type="submit">
              💾 Save Fee
            </button>

            <button
              type="button"
              id="cancelEditButton"
              class="secondary"
              style="display:none"
              onclick="cancelEdit()"
            >
              Cancel Edit
            </button>

          </div>


          <span id="saveMsg"></span>

        </form>


        <hr>


        <div class="toolbar">

          <input
            id="search"
            placeholder="Search..."
          >

          <button
            type="button"
            onclick="loadRows('fees')"
          >
            🔄 Refresh
          </button>

        </div>


        <div id="rows">
          Loading...
        </div>

      </section>

    `;


    setupMediumClassDropdown(
      "feeMedium",
      "feeClass"
    );


    document
      .getElementById("dataForm")
      .addEventListener(
        "submit",
        e => save(e, "fees")
      );


    document
      .getElementById("search")
      .addEventListener(
        "input",
        e => filterCurrentRows(e.target.value)
      );


    loadRows("fees");

    return;
  }


  // ===================================================
  // INCOME EXPENDITURE
  // ===================================================

  if (page === "income") {

    if (window.currentRole !== "owner") return;

    renderNormalForm({

      title: "Income Expenditure",

      table: "income_expense",

      fields: [

        ["entry_date", "Date", "date", true],

        ["entry_type", "Type", "text", true],

        ["name", "Name/Party", "text", false],

        ["class_name", "Class", "text", false],

        ["from_to", "Fees From-To", "text", false],

        ["receipt_no", "Receipt No.", "text", false],

        ["amount", "Amount", "number", true],

        ["remarks", "Remarks", "text", false]

      ]

    });

    return;
  }


  // ===================================================
  // SALARY
  // ===================================================

  if (page === "salary") {

    if (window.currentRole !== "owner") return;

    renderNormalForm({

      title: "Salary Register",

      table: "salary",

      fields: [

        ["salary_month", "Month", "text", true],

        ["name", "Teacher Name", "text", true],

        ["rupees", "Salary", "number", false],

        ["attendance", "Attendance", "number", false],

        ["leave_days", "Leave", "number", false],

        ["advance", "Advance", "number", false]

      ]

    });

    return;
  }


  // ===================================================
  // STAFF
  // ===================================================

  if (page === "staff") {

    if (window.currentRole !== "owner") return;

    renderNormalForm({

      title: "Staff Register",

      table: "staff",

      fields: [

        ["sr_no", "Sr. No.", "number", false],

        ["teacher_name", "Teacher Name", "text", true]

      ]

    });

    return;
  }

}


// =====================================================
// EDGE FUNCTION HELPER
// =====================================================

async function invokeFunction(
  functionName,
  body
) {

  if (!sb) {

    throw new Error(
      "Supabase connection नहीं है।"
    );

  }

  const result =
    await sb.functions.invoke(
      functionName,
      {
        body
      }
    );

  if (result.error) {

    let message =
      result.error.message ||
      "Edge Function error";

    try {

      if (
        result.error.context &&
        typeof result.error.context.json === "function"
      ) {

        const responseBody =
          await result.error.context.json();

        if (responseBody?.error) {
          message =
            responseBody.error;
        }

        if (responseBody?.message) {
          message =
            responseBody.message;
        }

      }

    } catch (e) {

      console.log(
        "Function response read error:",
        e
      );

    }

    throw new Error(message);
  }

  if (
    result.data?.success === false
  ) {

    throw new Error(
      result.data.message ||
      result.data.error ||
      "Operation failed"
    );

  }

  if (result.data?.error) {

    throw new Error(
      result.data.error
    );

  }

  return result.data;
}


// =====================================================
// TEACHER CREATE / EDIT
// =====================================================

async function saveTeacher(e) {

  e.preventDefault();

  if (window.currentRole !== "owner") {
    return;
  }

  const msg =
    document.getElementById(
      "teacherMsg"
    );

  const id =
    document.getElementById(
      "editingTeacherId"
    ).value;

  const name =
    document.getElementById(
      "teacherName"
    ).value.trim();

  const email =
    document.getElementById(
      "teacherEmail"
    ).value.trim().toLowerCase();

  const password =
    document.getElementById(
      "teacherPassword"
    ).value;

  const medium =
    document.getElementById(
      "teacherMedium"
    ).value;

  const className =
    document.getElementById(
      "teacherClassInput"
    ).value;

  const active =
    document.getElementById(
      "teacherActiveInput"
    ).value === "true";


  if (
    !name ||
    !email ||
    !medium ||
    !className
  ) {

    msg.textContent =
      "सभी जरूरी जानकारी भरें।";

    return;
  }


  if (!sb) {

    msg.textContent =
      "Supabase connection नहीं है।";

    return;
  }


  // ===================================================
  // EDIT
  // ===================================================

  if (id) {

    msg.textContent =
      "Teacher details update हो रही हैं...";

    try {

      const data =
        await invokeFunction(
          "update-teacher",
          {

            id: id,

            name: name,

            email: email,

            password:
              password || null,

            medium: medium,

            class_name:
              className,

            active: active

          }
        );


      console.log(
        "UPDATE TEACHER:",
        data
      );


      msg.textContent =
        "✅ Teacher details successfully updated.";

      cancelTeacherEdit();

      await loadTeachers();

    } catch (err) {

      console.error(
        "UPDATE TEACHER ERROR:",
        err
      );

      msg.textContent =
        "❌ Teacher update नहीं हुआ: " +
        err.message;

    }

    return;
  }


  // ===================================================
  // CREATE
  // ===================================================

  if (!password) {

    msg.textContent =
      "New teacher के लिए password भरें।";

    return;
  }


  if (password.length < 6) {

    msg.textContent =
      "Password कम से कम 6 characters का होना चाहिए।";

    return;
  }


  msg.textContent =
    "Teacher create हो रहा है...";


  try {

    const data =
      await invokeFunction(
        "create-teacher",
        {

          name: name,

          email: email,

          password: password,

          medium: medium,

          class_name: className,

          active: active

        }
      );


    console.log(
      "CREATE TEACHER:",
      data
    );


    msg.textContent =
      "✅ Teacher successfully created.";


    document
      .getElementById("teacherForm")
      .reset();


    document
      .getElementById("teacherClassInput")
      .innerHTML =
        '<option value="">Select Class</option>';


    document
      .getElementById("teacherClassInput")
      .disabled = true;


    await loadTeachers();

  } catch (err) {

    console.error(
      "CREATE TEACHER ERROR:",
      err
    );

    msg.textContent =
      "❌ Teacher create नहीं हुआ: " +
      err.message;

  }

}


// =====================================================
// LOAD TEACHERS
// =====================================================

async function loadTeachers() {

  const box =
    document.getElementById(
      "teacherList"
    );

  if (!box || !sb) return;

  box.innerHTML =
    "<p>Teacher list loading...</p>";


  const {
    data,
    error
  } =
    await sb
      .from("profiles")
      .select(
        "id,name,class_name,medium,role,active,is_active"
      )
      .eq(
        "role",
        "teacher"
      )
      .order(
        "name",
        {
          ascending: true
        }
      );


  if (error) {

    console.error(
      "LOAD TEACHERS ERROR:",
      error
    );

    box.innerHTML =
      `<p>❌ ${escapeHTML(error.message)}</p>`;

    return;
  }


  if (!data || data.length === 0) {

    box.innerHTML =
      "<p>अभी कोई teacher नहीं है।</p>";

    return;
  }


  box.innerHTML = `

    <div class="tablewrap">

      <table>

        <thead>

          <tr>

            <th>Name</th>

            <th>Medium</th>

            <th>Class</th>

            <th>Status</th>

            <th>Action</th>

          </tr>

        </thead>

        <tbody>

          ${data.map(
            teacher => {

              const isActive =
                teacher.active !== false &&
                teacher.is_active !== false;

              return `

                <tr>

                  <td>
                    ${escapeHTML(
                      teacher.name
                    )}
                  </td>

                  <td>
                    ${escapeHTML(
                      teacher.medium || ""
                    )}
                  </td>

                  <td>
                    ${escapeHTML(
                      teacher.class_name || ""
                    )}
                  </td>

                  <td>
                    ${
                      isActive
                        ? "🟢 Active"
                        : "🔴 Inactive"
                    }
                  </td>

                  <td>

                    <button
                      type="button"
                      onclick="editTeacher('${escapeHTML(teacher.id)}')"
                    >
                      ✏️ Edit
                    </button>

                    <button
                      type="button"
                      onclick="toggleTeacher('${escapeHTML(teacher.id)}', ${isActive})"
                    >
                      ${
                        isActive
                          ? "Deactivate"
                          : "Activate"
                      }
                    </button>

                    <button
                      type="button"
                      onclick="deleteTeacherProfile('${escapeHTML(teacher.id)}')"
                    >
                      🗑️ Delete
                    </button>

                  </td>

                </tr>

              `;

            }
          ).join("")}

        </tbody>

      </table>

    </div>

  `;

}


// =====================================================
// EDIT TEACHER
// =====================================================

async function editTeacher(id) {

  if (window.currentRole !== "owner") return;


  const msg =
    document.getElementById(
      "teacherMsg"
    );


  if (!msg) return;


  msg.textContent =
    "Teacher information load हो रही है...";


  try {

    const data =
      await invokeFunction(
        "get-teacher",
        {
          id: id
        }
      );


    const teacher =
      data.teacher || data;


    document
      .getElementById("editingTeacherId")
      .value =
        teacher.id || id;


    document
      .getElementById("teacherName")
      .value =
        teacher.name || "";


    document
      .getElementById("teacherEmail")
      .value =
        teacher.email || "";


    document
      .getElementById("teacherPassword")
      .value =
        "";


    const medium =
      document.getElementById(
        "teacherMedium"
      );


    medium.value =
      teacher.medium || "";


    updateClassOptionsFor(
      teacher.medium || "",
      "teacherClassInput"
    );


    document
      .getElementById("teacherClassInput")
      .value =
        teacher.class_name || "";


    const activeValue =
      teacher.active !== false &&
      teacher.is_active !== false;


    document
      .getElementById("teacherActiveInput")
      .value =
        activeValue
          ? "true"
          : "false";


    document
      .getElementById("cancelTeacherEdit")
      .style.display =
        "inline-block";


    msg.textContent =
      "✏️ Edit mode: सभी जानकारी बदली जा सकती हैं।";


    document
      .getElementById("teacherName")
      .scrollIntoView({
        behavior: "smooth",
        block: "center"
      });

  } catch (err) {

    console.error(
      "GET TEACHER ERROR:",
      err
    );

    alert(
      "Teacher information नहीं मिली:\n\n" +
      err.message
    );

  }

}


// =====================================================
// CANCEL TEACHER EDIT
// =====================================================

function cancelTeacherEdit() {

  const form =
    document.getElementById(
      "teacherForm"
    );

  if (form) {
    form.reset();
  }


  const id =
    document.getElementById(
      "editingTeacherId"
    );

  if (id) {
    id.value = "";
  }


  const classInput =
    document.getElementById(
      "teacherClassInput"
    );

  if (classInput) {

    classInput.innerHTML =
      '<option value="">Select Class</option>';

    classInput.disabled =
      true;
  }


  const activeInput =
    document.getElementById(
      "teacherActiveInput"
    );

  if (activeInput) {

    activeInput.value =
      "true";
  }


  const cancelButton =
    document.getElementById(
      "cancelTeacherEdit"
    );

  if (cancelButton) {

    cancelButton.style.display =
      "none";
  }


  const msg =
    document.getElementById(
      "teacherMsg"
    );

  if (msg) {
    msg.textContent = "";
  }

}


// =====================================================
// TOGGLE TEACHER
// =====================================================

async function toggleTeacher(
  id,
  currentStatus
) {

  if (window.currentRole !== "owner") return;


  const newStatus =
    !currentStatus;


  const ok =
    confirm(
      newStatus
        ? "इस teacher को Activate करना है?"
        : "इस teacher को Deactivate करना है?"
    );


  if (!ok) return;


  try {

    await invokeFunction(
      "update-teacher",
      {

        id: id,

        active:
          newStatus

      }
    );


    await loadTeachers();

  } catch (err) {

    alert(
      "Status change नहीं हुआ:\n\n" +
      err.message
    );

  }

}


// =====================================================
// DELETE TEACHER
// =====================================================

async function deleteTeacherProfile(id) {

  if (window.currentRole !== "owner") return;


  const ok =
    confirm(
      "⚠️ क्या आप इस teacher को पूरी तरह delete करना चाहते हैं?\n\n" +
      "Teacher profile और Supabase login दोनों delete हो सकते हैं।"
    );


  if (!ok) return;


  try {

    await invokeFunction(
      "delete-teacher",
      {
        id: id
      }
    );


    alert(
      "✅ Teacher successfully deleted."
    );


    await loadTeachers();

  } catch (err) {

    console.error(
      "DELETE TEACHER ERROR:",
      err
    );

    alert(
      "❌ Teacher delete नहीं हुआ:\n\n" +
      err.message
    );

  }

}


// =====================================================
// NORMAL FORM
// =====================================================

function renderNormalForm(page) {

  if (window.currentRole !== "owner") {

    content.innerHTML = `

      <section class="card">

        <h2>Access Denied</h2>

      </section>

    `;

    return;
  }


  content.innerHTML = `

    <section class="card">

      <h2>
        ${escapeHTML(page.title)}
      </h2>


      <form id="dataForm">

        ${page.fields.map(
          field => `

          <label class="form-group">

            <span>
              ${escapeHTML(field[1])}
            </span>

            <input
              name="${field[0]}"
              type="${field[2]}"
              ${field[3] ? "required" : ""}
            >

          </label>

        `
        ).join("")}


        <div class="form-actions">

          <button type="submit">
            💾 Save
          </button>

          <button
            type="button"
            id="cancelEditButton"
            class="secondary"
            style="display:none"
            onclick="cancelEdit()"
          >
            Cancel Edit
          </button>

        </div>


        <span id="saveMsg"></span>

      </form>


      <hr>


      <div class="toolbar">

        <input
          id="search"
          placeholder="Search..."
        >

        <button
          type="button"
          onclick="loadRows('${page.table}')"
        >
          🔄 Refresh
        </button>

      </div>


      <div id="rows">
        Loading...
      </div>

    </section>

  `;


  document
    .getElementById("dataForm")
    .addEventListener(
      "submit",
      e => save(e, page.table)
    );


  const search =
    document.getElementById(
      "search"
    );


  if (search) {

    search.addEventListener(
      "input",
      () => {

        filterCurrentRows(
          search.value
        );

      }
    );

  }


  loadRows(page.table);

}


// =====================================================
// SAVE NORMAL RECORD
// =====================================================

async function save(e, table) {

  e.preventDefault();

  if (window.currentRole !== "owner") return;


  const form =
    e.target;

  const msg =
    document.getElementById(
      "saveMsg"
    );


  const obj =
    Object.fromEntries(
      new FormData(form).entries()
    );


  Object.keys(obj).forEach(
    key => {

      if (obj[key] === "") {
        obj[key] = null;
      }

    }
  );


  const editId =
    form.dataset.editId;


  let error;


  if (editId) {

    const result =
      await sb
        .from(table)
        .update(obj)
        .eq(
          "id",
          editId
        );

    error =
      result.error;

  } else {

    const result =
      await sb
        .from(table)
        .insert(obj);

    error =
      result.error;

  }


  if (error) {

    msg.textContent =
      "❌ Error: " +
      error.message;

    return;
  }


  msg.textContent =
    editId
      ? "✅ Updated"
      : "✅ Saved";


  form.reset();

  delete form.dataset.editId;


  const cancelButton =
    document.getElementById(
      "cancelEditButton"
    );

  if (cancelButton) {

    cancelButton.style.display =
      "none";

  }


  // Medium → Class dropdown reset
  const classInputs = [
    "studentClass",
    "feeClass"
  ];

  classInputs.forEach(id => {

    const input =
      document.getElementById(id);

    if (input) {

      input.innerHTML =
        '<option value="">Select Class</option>';

      input.disabled = true;

    }

  });


  await loadRows(table);

}


// =====================================================
// LOAD ROWS
// =====================================================

async function loadRows(table) {

  const box =
    document.getElementById(
      "rows"
    );

  if (!box || !sb) return;


  box.innerHTML =
    "<p>Loading...</p>";


  const {
    data,
    error
  } =
    await sb
      .from(table)
      .select("*")
      .order(
        "created_at",
        {
          ascending: false
        }
      )
      .limit(500);


  if (error) {

    const retry =
      await sb
        .from(table)
        .select("*")
        .limit(500);


    if (retry.error) {

      box.innerHTML =
        `<p>❌ ${escapeHTML(retry.error.message)}</p>`;

      return;
    }


    renderRows(
      table,
      retry.data || []
    );

    return;
  }


  renderRows(
    table,
    data || []
  );

}


// =====================================================
// RENDER TABLE ROWS
// =====================================================

function renderRows(
  table,
  data
) {

  const box =
    document.getElementById(
      "rows"
    );

  if (!box) return;


  if (!data || data.length === 0) {

    box.innerHTML =
      "<p>No records yet.</p>";

    return;
  }


  const columns =
    Object.keys(data[0])
      .filter(
        key =>
          ![
            "id",
            "created_at",
            "created_by"
          ].includes(key)
      );


  box.dataset.table =
    table;


  box.innerHTML = `

    <div class="tablewrap">

      <table>

        <thead>

          <tr>

            ${columns.map(
              key =>
                `<th>${escapeHTML(key)}</th>`
            ).join("")}

            <th>
              Action
            </th>

          </tr>

        </thead>


        <tbody>

          ${data.map(
            row => `

            <tr>

              ${columns.map(
                key => `

                  <td>
                    ${escapeHTML(
                      row[key] ?? ""
                    )}
                  </td>

                `
              ).join("")}


              <td>

                <button
                  type="button"
                  onclick="editRow('${escapeHTML(table)}','${escapeHTML(row.id)}')"
                >
                  ✏️ Edit
                </button>


                <button
                  type="button"
                  onclick="deleteRow('${escapeHTML(table)}','${escapeHTML(row.id)}')"
                >
                  🗑️ Delete
                </button>

              </td>

            </tr>

          `
          ).join("")}

        </tbody>

      </table>

    </div>

  `;

}


// =====================================================
// SEARCH
// =====================================================

function filterCurrentRows(searchText) {

  const box =
    document.getElementById(
      "rows"
    );

  if (!box) return;


  const text =
    String(searchText || "")
      .trim()
      .toLowerCase();


  const table =
    box.querySelector("table");

  if (!table) return;


  const rows =
    table.querySelectorAll(
      "tbody tr"
    );


  rows.forEach(
    row => {

      const rowText =
        row.textContent
          .toLowerCase();

      row.style.display =
        !text ||
        rowText.includes(text)
          ? ""
          : "none";

    }
  );

}


// =====================================================
// EDIT NORMAL ROW
// =====================================================

async function editRow(
  table,
  id
) {

  if (window.currentRole !== "owner") return;


  const {
    data,
    error
  } =
    await sb
      .from(table)
      .select("*")
      .eq(
        "id",
        id
      )
      .single();


  if (error) {

    alert(
      "Record load नहीं हुआ: " +
      error.message
    );

    return;
  }


  const form =
    document.getElementById(
      "dataForm"
    );


  if (!form) return;


  Object.keys(data).forEach(
    key => {

      const input =
        form.querySelector(
          `[name="${key}"]`
        );


      if (input) {

        input.value =
          data[key] ?? "";

      }

    }
  );


  // Medium के आधार पर class dropdown भरना
  if (table === "students") {

    updateClassOptionsFor(
      data.medium || "",
      "studentClass"
    );

    const classInput =
      document.getElementById(
        "studentClass"
      );

    if (classInput) {
      classInput.value =
        data.class_name || "";
    }

  }


  if (table === "fees") {

    updateClassOptionsFor(
      data.medium || "",
      "feeClass"
    );

    const classInput =
      document.getElementById(
        "feeClass"
      );

    if (classInput) {
      classInput.value =
        data.class_name || "";
    }

  }


  form.dataset.editId =
    id;


  const cancelButton =
    document.getElementById(
      "cancelEditButton"
    );

  if (cancelButton) {

    cancelButton.style.display =
      "inline-block";

  }


  const saveMsg =
    document.getElementById(
      "saveMsg"
    );

  if (saveMsg) {

    saveMsg.textContent =
      "✏️ Edit mode — बदलाव करके Save दबाएँ।";

  }


  form.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });

}


// =====================================================
// CANCEL EDIT
// =====================================================

function cancelEdit() {

  const form =
    document.getElementById(
      "dataForm"
    );

  if (!form) return;


  form.reset();

  delete form.dataset.editId;


  const cancelButton =
    document.getElementById(
      "cancelEditButton"
    );

  if (cancelButton) {

    cancelButton.style.display =
      "none";

  }


  const saveMsg =
    document.getElementById(
      "saveMsg"
    );

  if (saveMsg) {

    saveMsg.textContent =
      "";

  }


  const classInputs = [
    "studentClass",
    "feeClass"
  ];

  classInputs.forEach(id => {

    const input =
      document.getElementById(id);

    if (input) {

      input.innerHTML =
        '<option value="">Select Class</option>';

      input.disabled =
        true;

    }

  });

}


// =====================================================
// DELETE NORMAL ROW
// =====================================================

async function deleteRow(
  table,
  id
) {

  if (window.currentRole !== "owner") return;


  const ok =
    confirm(
      "क्या आप इस record को delete करना चाहते हैं?"
    );


  if (!ok) return;


  const {
    error
  } =
    await sb
      .from(table)
      .delete()
      .eq(
        "id",
        id
      );


  if (error) {

    alert(
      "Delete नहीं हुआ: " +
      error.message
    );

    return;
  }


  alert(
    "Record delete हो गया।"
  );


  await loadRows(table);

}


// =====================================================
// TEACHER ATTENDANCE
// =====================================================

function renderTeacherAttendance() {

  const today =
    new Date()
      .toISOString()
      .split("T")[0];


  content.innerHTML = `

    <section class="card">

      <h2>
        📅 Today's Attendance
      </h2>


      <p>
        <b>Medium:</b>
        ${escapeHTML(
          window.teacherMedium || "-"
        )}
      </p>


      <p>
        <b>Assigned Class:</b>
        ${escapeHTML(
          window.teacherClass || "-"
        )}
      </p>


      <p>
        <b>Date:</b>
        ${today}
      </p>


      <form id="attendanceForm">

        <label class="form-group">

          <span>
            Student Name
          </span>

          <input
            name="student_name"
            required
          >

        </label>


        <label class="form-group">

          <span>
            Status
          </span>

          <select
            name="status"
            required
          >

            <option value="">
              Select
            </option>

            <option value="Present">
              Present
            </option>

            <option value="Absent">
              Absent
            </option>

            <option value="Leave">
              Leave
            </option>

          </select>

        </label>


        <button type="submit">
          Mark Attendance
        </button>


        <span id="attendanceMsg"></span>

      </form>


      <hr>


      <h3>
        Today's Records
      </h3>


      <div id="teacherAttendanceRows">
        Loading...
      </div>

    </section>

  `;


  document
    .getElementById("attendanceForm")
    .addEventListener(
      "submit",
      markTeacherAttendance
    );


  loadTeacherTodayAttendance();

}


// =====================================================
// MARK ATTENDANCE
// =====================================================

async function markTeacherAttendance(e) {

  e.preventDefault();


  if (
    window.currentRole !== "teacher"
  ) {

    return;
  }


  const form =
    e.target;


  const studentName =
    form
      .querySelector(
        '[name="student_name"]'
      )
      .value
      .trim();


  const status =
    form
      .querySelector(
        '[name="status"]'
      )
      .value;


  const today =
    new Date()
      .toISOString()
      .split("T")[0];


  const msg =
    document.getElementById(
      "attendanceMsg"
    );


  if (!window.teacherClass) {

    msg.textContent =
      "आपको कोई class assign नहीं है।";

    return;
  }


  const {
    error
  } =
    await sb
      .from("attendance")
      .insert({

        student_name:
          studentName,

        class_name:
          window.teacherClass,

        attendance_date:
          today,

        status

      });


  if (error) {

    msg.textContent =
      "Error: " +
      error.message;

    return;
  }


  msg.textContent =
    "✅ Attendance Saved";


  form.reset();


  loadTeacherTodayAttendance();

}


// =====================================================
// LOAD TEACHER ATTENDANCE
// =====================================================

async function loadTeacherTodayAttendance() {

  const box =
    document.getElementById(
      "teacherAttendanceRows"
    );


  if (!box) return;


  const today =
    new Date()
      .toISOString()
      .split("T")[0];


  const {
    data,
    error
  } =
    await sb
      .from("attendance")
      .select("*")
      .eq(
        "class_name",
        window.teacherClass
      )
      .eq(
        "attendance_date",
        today
      )
      .order(
        "id",
        {
          ascending: false
        }
      );


  if (error) {

    box.innerHTML =
      `<p>${escapeHTML(error.message)}</p>`;

    return;
  }


  if (!data || data.length === 0) {

    box.innerHTML =
      "<p>आज की attendance अभी नहीं है।</p>";

    return;
  }


  box.innerHTML = `

    <div class="tablewrap">

      <table>

        <thead>

          <tr>

            <th>
              Student
            </th>

            <th>
              Status
            </th>

          </tr>

        </thead>

        <tbody>

          ${data.map(
            row => `

              <tr>

                <td>
                  ${escapeHTML(
                    row.student_name
                  )}
                </td>

                <td>
                  ${escapeHTML(
                    row.status
                  )}
                </td>

              </tr>

            `
          ).join("")}

        </tbody>

      </table>

    </div>

  `;

}


// =====================================================
// COUNTS
// =====================================================

async function counts() {

  if (!sb) return;


  const tables = [

    ["studentCount", "students"],

    ["staffCount", "staff"],

    ["feeCount", "fees"],

    ["attCount", "attendance"]

  ];


  for (
    const [id, table] of tables
  ) {

    const element =
      document.getElementById(id);


    if (!element) continue;


    const {
      count,
      error
    } =
      await sb
        .from(table)
        .select(
          "*",
          {
            count: "exact",
            head: true
          }
        );


    if (error) {

      element.textContent =
        "—";

    } else {

      element.textContent =
        count ?? 0;

    }

  }

}


// =====================================================
// AUTO LOGIN
// =====================================================

(async function () {

  if (!sb) {

    showLogin();

    const msg =
      document.getElementById(
        "loginMsg"
      );

    if (msg) {

      msg.textContent =
        "Supabase connection नहीं मिली। config.js check करें.";

    }

    return;
  }


  const {
    data,
    error
  } =
    await sb.auth.getSession();


  if (
    error ||
    !data ||
    !data.session
  ) {

    showLogin();

    return;
  }


  currentUser =
    data.session.user;


  await showApp();

})();


// =====================================================
// AUTH STATE CHANGE
// =====================================================

if (sb) {

  sb.auth.onAuthStateChange(
    async (
      event,
      session
    ) => {

      if (
        event === "SIGNED_OUT"
      ) {

        currentUser = null;

        window.currentRole = null;

        showLogin();

        return;
      }


      if (
        session &&
        !currentUser
      ) {

        currentUser =
          session.user;

        await showApp();

      }

    }
  );

}


// =====================================================
// GLOBAL FUNCTIONS
// =====================================================

window.login =
  login;

window.logout =
  logout;

window.render =
  render;

window.save =
  save;

window.loadRows =
  loadRows;

window.editRow =
  editRow;

window.deleteRow =
  deleteRow;

window.cancelEdit =
  cancelEdit;

window.loadTeachers =
  loadTeachers;

window.editTeacher =
  editTeacher;

window.toggleTeacher =
  toggleTeacher;

window.deleteTeacherProfile =
  deleteTeacherProfile;

window.cancelTeacherEdit =
  cancelTeacherEdit;

window.markTeacherAttendance =
  markTeacherAttendance;

window.filterCurrentRows =
  filterCurrentRows;

window.saveTeacher =
  saveTeacher;