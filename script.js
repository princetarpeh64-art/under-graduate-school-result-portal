const SHEET_ID =
"1_BCvdLjBMEz_jZjJ8PYzVPPXT4cksDa4lEab1ZMJFwI";

const SETTINGS_URL =
`https://opensheet.elk.sh/${SHEET_ID}/SETTINGS`;

const STUDENTS_URL =
`https://opensheet.elk.sh/${SHEET_ID}/STUDENTS`;

const RESULT_TABS = [

"RESULTS",
"RESULTS_1",
"RESULTS_2",
"RESULTS_3",
"RESULTS_4",
"RESULTS_5",
"RESULTS_6",
"RESULTS_7",
"RESULTS_8",
"RESULTS_9",
"RESULTS_10"

];

let allSettings = [];


// LOAD SCHOOLS

async function loadSchools(){

  try{

    const res =
    await fetch(SETTINGS_URL);

    allSettings =
    await res.json();

    const select =
    document.getElementById("schoolSelect");

    select.innerHTML =
    `<option value="">SELECT SCHOOL</option>`;

    allSettings.forEach(school => {

      if(school.school){

        select.innerHTML += `
          <option value="${school.school}">
            ${school.SchoolName || school.school}
          </option>
        `;

      }

    });

  }

  catch(error){

    console.log(error);

    alert("Failed to load schools");

  }

}

loadSchools();


// LOGIN

async function loginStudent(){

  const selectedSchool =
  document.getElementById("schoolSelect").value.trim();

  const studentId =
  document.getElementById("studentId").value.trim();

  const password =
  document.getElementById("studentPassword").value.trim();

  const error =
  document.getElementById("loginError");

  error.innerText = "";

  if(!selectedSchool){

    error.innerText =
    "Please select school";

    return;

  }

  // LOAD STUDENTS

  let students = [];

  try{

    const studentsRes =
    await fetch(STUDENTS_URL);

    students =
    await studentsRes.json();

  }

  catch(err){

    error.innerText =
    "Unable to load students";

    return;

  }

  // FIND STUDENT

  const student =
  students.find(s =>

    s.school?.trim() === selectedSchool &&

    s.student_id?.trim() === studentId &&

    s.password?.trim() === password

  );

  if(!student){

    error.innerText =
    "Invalid Student ID or Password";

    return;

  }

  // SETTINGS

  const settings =
  allSettings.find(s =>
    s.school?.trim() === selectedSchool
  );

  if(!settings){

    error.innerText =
    "School settings not found";

    return;

  }

  // LOAD RESULTS FROM EXACT TAB

  let studentResults = [];

  for(const tab of RESULT_TABS){

    try{

      const response =
      await fetch(
        `https://opensheet.elk.sh/${SHEET_ID}/${tab}`
      );

      const data =
      await response.json();

      if(Array.isArray(data)){

        const foundResults =
        data.filter(r =>

          r.school?.trim() === selectedSchool &&

          r.student_id?.trim() === studentId &&

          r.password?.trim() === password

        );

        // FOUND RESULT

        if(foundResults.length > 0){

          studentResults =
          foundResults;

          console.log(
            `Results found in ${tab}`
          );

          break;

        }

      }

    }

    catch(err){

      console.log(
        `Error loading ${tab}`
      );

    }

  }

  // NO RESULTS

  if(studentResults.length === 0){

    error.innerText =
    "No results found";

    return;

  }

  // SORT SUBJECTS

  studentResults.sort((a,b)=>
    a.subject.localeCompare(b.subject)
  );

  // SHOW RESULT PAGE

  document
  .getElementById("loginPage")
  .classList.add("hidden");

  document
  .getElementById("resultPage")
  .classList.remove("hidden");

  // COLORS

  document.documentElement.style
  .setProperty(
    '--primary-color',
    settings.PrimaryColor || "blue"
  );

  document.documentElement.style
  .setProperty(
    '--secondary-color',
    settings.SecondaryColor || "gold"
  );

  document.documentElement.style
  .setProperty(
    '--text-color',
    settings.TextColor || "white"
  );

  // SCHOOL INFO

  document.getElementById("schoolName")
  .innerText =
  settings.SchoolName || "";

  document.getElementById("schoolAddress")
  .innerText =
  settings.SchoolAddress || "";

  document.getElementById("divisionTitle")
  .innerText =
  `${student.division} REPORT CARD`;

  document.getElementById("resultTitle")
  .innerText =
  settings.ResultTitle || "";

  document.getElementById("schoolMotto")
  .innerText =
  settings.Motto || "";

  document.getElementById("principalName")
  .innerText =
  settings.Principal || "";

  document.getElementById("sponsorName")
  .innerText =
  settings.SponsorName || "";

  document.getElementById("foundedYear")
  .innerText =
  settings.Founded || "";

  document.getElementById("academicYear")
  .innerText =
  settings.AcademicYear || "";

  // LOGOS

  document.getElementById("schoolLogo")
  .src =
  settings.SchoolLogo || "";

  document.getElementById("watermark")
  .style.backgroundImage =
  `url('${settings.WatermarkLogo || ""}')`;

  // STUDENT INFO

  document.getElementById("studentName")
  .innerText =
  student.fullname || "";

  document.getElementById("studentIDDisplay")
  .innerText =
  student.student_id || "";

  document.getElementById("studentClass")
  .innerText =
  student.class || "";

  document.getElementById("studentRank")
  .innerText =
  student.rank || "";

  document.getElementById("studentPhoto")
  .src =
  student.photo || "";

  // TABLE COLUMNS

  const columns = [

    "subject",
    "P1",
    "P2",
    "P3",
    "EXAM1",
    "P4",
    "P5",
    "P6",
    "EXAM2"

  ];

  // TABLE

  const table =
  document.getElementById("resultTable");

  let html = "";

  // HEADERS

  html += "<tr>";

  columns.forEach(col => {

    html += `
      <th>${col.toUpperCase()}</th>
    `;

  });

  html += "</tr>";

  // SUBJECT ROWS

  studentResults.forEach(result => {

    html += "<tr>";

    columns.forEach(col => {

      html += `
        <td>${result[col] || ""}</td>
      `;

    });

    html += "</tr>";

  });

  table.innerHTML = html;

  // SUMMARY

  document.getElementById(
    "summaryContent"
  ).innerHTML = `
    <p>
      <strong>Total Subjects:</strong>
      ${studentResults.length}
    </p>

    <br>

    <p>
      <strong>Current Stage:</strong>
      ${settings.CurrentStage || "EXAM2"}
    </p>
  `;

  // QR

  let qrText = `

${settings.SchoolName}

${student.fullname}

ID: ${student.student_id}

CLASS: ${student.class}

`;

  QRCode.toCanvas(

    document.getElementById("qrcode"),

    qrText,

    {
      width: 42,
      margin: 0,
      errorCorrectionLevel: "H"
    }

  );

}


// ADMIN PANEL

function openAdmin(){

  const selectedSchool =
  document.getElementById("schoolSelect").value;

  if(!selectedSchool){

    alert("SELECT SCHOOL FIRST");

    return;

  }

  const schoolData =
  allSettings.find(s =>
    s.school === selectedSchool
  );

  const password =
  prompt("ENTER ADMIN PASSWORD");

  if(

    password !== schoolData.AdminPassword &&

    password !== schoolData.adminpassword

  ){

    alert("WRONG PASSWORD");

    return;

  }

  window.open(
    schoolData.AdminSheet,
    "_blank"
  );

}


// HELPER PANEL

function openHelperPanel(){

  const selectedSchool =
  document.getElementById("schoolSelect").value;

  if(!selectedSchool){

    alert("SELECT SCHOOL FIRST");

    return;

  }

  const schoolData =
  allSettings.find(s =>
    s.school === selectedSchool
  );

  const password =
  prompt("ENTER HELPER PASSWORD");

  if(

    password !== schoolData.HelperPassword &&

    password !== schoolData.helperpassword

  ){

    alert("WRONG PASSWORD");

    return;

  }

  window.open(
    schoolData.EntrySheet,
    "_blank"
  );

}