const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

const fields = {
  studentName: $("#studentName"),
  targetRole: $("#targetRole"),
  cgpa: $("#cgpa"),
  coding: $("#coding"),
  communication: $("#communication"),
  attendance: $("#attendance"),
  internship: $("#internship"),
  certifications: $("#certifications"),
  technicalPrep: $("#technicalPrep"),
  hrPrep: $("#hrPrep"),
  mock: $("#mock"),
  confidence: $("#confidence"),
};

const outputs = {
  cgpa: $("#cgpaValue"),
  coding: $("#codingValue"),
  communication: $("#communicationValue"),
  attendance: $("#attendanceValue"),
  technicalPrep: $("#technicalPrepValue"),
  hrPrep: $("#hrPrepValue"),
  mock: $("#mockValue"),
  confidence: $("#confidenceValue"),
};

const weights = {
  CGPA: 0.2,
  "Coding Skills": 0.23,
  Communication: 0.18,
  Internship: 0.1,
  Attendance: 0.09,
  Resume: 0.12,
  Interview: 0.08,
};

function clamp(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function getResumeScore() {
  const rawScore = $$(".resume-check").reduce((total, checkbox) => {
    return total + (checkbox.checked ? Number(checkbox.value) : 0);
  }, 0);
  const certificationBoost = Number(fields.certifications.value) * 0.1;
  return clamp(rawScore + certificationBoost);
}

function getInterviewScore() {
  return clamp(
    Number(fields.technicalPrep.value) * 0.35 +
      Number(fields.hrPrep.value) * 0.2 +
      Number(fields.mock.value) * 0.2 +
      Number(fields.confidence.value) * 0.25,
  );
}

function getScores() {
  const resume = getResumeScore();
  const interview = getInterviewScore();
  const factors = {
    CGPA: Number(fields.cgpa.value) * 10,
    "Coding Skills": Number(fields.coding.value),
    Communication: Number(fields.communication.value),
    Internship: Number(fields.internship.value),
    Attendance: Number(fields.attendance.value),
    Resume: resume,
    Interview: interview,
  };

  const placement = clamp(
    Object.entries(factors).reduce((total, [factor, value]) => total + value * weights[factor], 0),
  );

  return { placement, resume, interview, factors };
}

function getStatus(score) {
  if (score >= 82) {
    return {
      label: "High placement readiness",
      headline: "Likely to get placed",
      summary:
        "The profile is strong across key placement areas. Keep practicing interviews and refine the resume for company-specific roles.",
      color: "var(--success)",
    };
  }

  if (score >= 65) {
    return {
      label: "Moderate placement readiness",
      headline: "Good chance with focused improvement",
      summary:
        "The profile is close to placement-ready. Improve the weakest factors first to increase shortlisting and interview success.",
      color: "var(--warning)",
    };
  }

  return {
    label: "Needs preparation",
    headline: "Needs improvement before placement drives",
    summary:
      "Build stronger fundamentals, improve resume quality, and complete more mock interviews before applying for major drives.",
    color: "var(--danger)",
  };
}

function recommendationText(factor, value) {
  const map = {
    CGPA: "Maintain academic consistency and target eligibility cutoffs used by campus recruiters.",
    "Coding Skills": "Solve DSA problems daily, especially arrays, strings, recursion, trees, and dynamic programming.",
    Communication: "Practice explaining projects in simple language and record short self-introductions.",
    Internship: "Add internship, virtual internship, or project-based practical experience to strengthen the profile.",
    Attendance: "Improve attendance consistency because it reflects discipline and placement eligibility.",
    Resume: "Add ATS keywords, measurable project outcomes, certifications, and clean formatting.",
    Interview: "Schedule mock interviews and prepare technical, HR, and project explanation answers.",
  };
  return value < 65 ? map[factor] : `Keep ${factor.toLowerCase()} strong and use it as a confidence point in interviews.`;
}

function renderFactors(factors) {
  const factorList = $("#factorList");
  factorList.innerHTML = Object.entries(factors)
    .map(([factor, value]) => {
      const score = clamp(value);
      return `
        <div class="factor-item">
          <header><span>${factor}</span><strong>${score}%</strong></header>
          <div class="progress-track"><div class="progress-fill" style="width: ${score}%"></div></div>
        </div>
      `;
    })
    .join("");
}

function renderRecommendations(factors) {
  const entries = Object.entries(factors).sort((a, b) => a[1] - b[1]).slice(0, 4);
  $("#recommendations").innerHTML = entries
    .map(([factor, value]) => `<li>${recommendationText(factor, value)}</li>`)
    .join("");
}

function updateOutputs() {
  outputs.cgpa.value = Number(fields.cgpa.value).toFixed(1);
  outputs.coding.value = fields.coding.value;
  outputs.communication.value = fields.communication.value;
  outputs.attendance.value = `${fields.attendance.value}%`;
  outputs.technicalPrep.value = fields.technicalPrep.value;
  outputs.hrPrep.value = fields.hrPrep.value;
  outputs.mock.value = fields.mock.value;
  outputs.confidence.value = fields.confidence.value;
}

function updateDashboard() {
  updateOutputs();
  const { placement, resume, interview, factors } = getScores();
  const status = getStatus(placement);
  const strongest = Object.entries(factors).sort((a, b) => b[1] - a[1])[0];

  $("#placementScore").textContent = `${placement}%`;
  $("#scoreRing").style.background = `conic-gradient(${status.color} ${placement * 3.6}deg, var(--panel-soft) 0deg)`;
  $("#placementStatus").textContent = status.label;
  $("#placementStatus").style.background = `color-mix(in srgb, ${status.color} 14%, transparent)`;
  $("#placementStatus").style.color = status.color;
  $("#placementHeadline").textContent = status.headline;
  $("#placementSummary").textContent = `${fields.studentName.value || "This student"} is targeting ${fields.targetRole.value}. ${status.summary}`;

  $("#resumeScoreMetric").textContent = `${resume}%`;
  $("#resumeMiniScore").textContent = `${resume}%`;
  $("#resumeProgress").style.width = `${resume}%`;
  $("#interviewMetric").textContent = `${interview}%`;
  $("#interviewMiniScore").textContent = `${interview}%`;
  $("#interviewProgress").style.width = `${interview}%`;
  $("#strongestFactor").textContent = strongest[0];
  $("#strongestNote").textContent = `${clamp(strongest[1])}% score contribution signal.`;

  renderFactors(factors);
  renderRecommendations(factors);
}

function loadSample() {
  fields.studentName.value = "Hemanth Reddy";
  fields.targetRole.value = "Java Backend Intern";
  fields.cgpa.value = "8.6";
  fields.coding.value = "84";
  fields.communication.value = "78";
  fields.attendance.value = "90";
  fields.internship.value = "85";
  fields.certifications.value = "90";
  fields.technicalPrep.value = "82";
  fields.hrPrep.value = "76";
  fields.mock.value = "72";
  fields.confidence.value = "80";
  $$(".resume-check").forEach((checkbox, index) => {
    checkbox.checked = index !== 4;
  });
  updateDashboard();
}

function resetForm() {
  fields.studentName.value = "Hemanth Reddy";
  fields.targetRole.value = "Software Developer";
  fields.cgpa.value = "6.5";
  fields.coding.value = "50";
  fields.communication.value = "50";
  fields.attendance.value = "75";
  fields.internship.value = "0";
  fields.certifications.value = "40";
  fields.technicalPrep.value = "45";
  fields.hrPrep.value = "45";
  fields.mock.value = "35";
  fields.confidence.value = "45";
  $$(".resume-check").forEach((checkbox) => {
    checkbox.checked = false;
  });
  updateDashboard();
}

function downloadSummary() {
  const { placement, resume, interview, factors } = getScores();
  const lines = [
    "Student Placement Prediction Summary",
    `Student: ${fields.studentName.value || "Not provided"}`,
    `Target role: ${fields.targetRole.value}`,
    `Placement probability: ${placement}%`,
    `Resume score: ${resume}%`,
    `Interview readiness: ${interview}%`,
    "",
    "Factor scores:",
    ...Object.entries(factors).map(([factor, value]) => `${factor}: ${clamp(value)}%`),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "student-placement-summary.txt";
  anchor.click();
  URL.revokeObjectURL(url);
}

$$("input, select").forEach((element) => {
  element.addEventListener("input", updateDashboard);
  element.addEventListener("change", updateDashboard);
});

$("#sampleButton").addEventListener("click", loadSample);
$("#resetButton").addEventListener("click", resetForm);
$("#downloadButton").addEventListener("click", downloadSummary);
$("#themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

$$(".nav-item").forEach((item) => {
  item.addEventListener("click", () => {
    $$(".nav-item").forEach((link) => link.classList.remove("active"));
    item.classList.add("active");
  });
});

updateDashboard();
