const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

const sampleDir = path.resolve(__dirname, '../../../data/sample_documents');
if (!fs.existsSync(sampleDir)) {
  fs.mkdirSync(sampleDir, { recursive: true });
}

// 1. Text document: Hostel & Campus Facilities
const hostelText = `NATIONAL INSTITUTE OF ENGINEERING & TECHNOLOGY
OFFICIAL CAMPUS FACILITIES & HOSTEL REGULATIONS (2025-2026)

Section 1: Hostel Allotment & Eligibility
Hostel accommodation is available on campus for undergraduate and postgraduate students. Allotment is carried out based on distance from home and merit ranking during admissions.
First-year students are given priority in Block-A (Boys Hostel) and Block-C (Girls Hostel).

Section 2: Fee Structure & Payment Terms
* Caution Deposit (Refundable): INR 10,000 (One-time payment upon admission)
* Room Rent (Twin Sharing with attached bath): INR 45,000 per semester
* Room Rent (Triple Sharing standard): INR 32,000 per semester
* Mess Charges: INR 28,000 per semester (Covers four meals daily: Breakfast, Lunch, Evening Snacks, Dinner)
* Electricity & High-Speed Wi-Fi: Included in room rent up to 100 units per month.

Section 3: Hostel Rules & Curfew Hours
* Campus entry gate closes strictly at 9:30 PM on weekdays and 10:30 PM on weekends.
* Night out passes must be requested 24 hours in advance via the Student Portal and approved by the Chief Warden.
* Ragging is strictly prohibited with zero tolerance under UGC regulations. Offenders face immediate expulsion.
* Electric heating appliances and induction cooktops are strictly disallowed in dormitory rooms.

Section 4: Health Center & Gymnasium
The campus health center operates 24/7 with a resident doctor and ambulance on standby (Contact: 080-23456789).
The fitness gymnasium is open from 6:00 AM to 9:00 AM and 5:00 PM to 9:00 PM daily for registered residents.`;

fs.writeFileSync(path.join(sampleDir, 'Hostel_and_Campus_Facilities_Guide.txt'), hostelText, 'utf8');

// 2. Markdown document: Scholarships & Placement Policy
const scholarshipMd = `# NATIONAL INSTITUTE OF ENGINEERING & TECHNOLOGY
## Placement & Scholarship Policy Manual (2025-2026)

### Department of Training and Placement (T&P)

#### 1. Placement Eligibility Criteria
Students are eligible to participate in campus recruitment drives from the beginning of their 7th semester subject to the following conditions:
* Minimum cumulative CGPA of **6.50** with no active backlogs.
* Minimum **75% attendance** in mandatory employability training and soft skills workshops.
* Students who secure a "Dream Tier Offer" (> INR 15 LPA CTC) are eligible for one additional "Super Dream Tier Offer" (> INR 25 LPA CTC).

#### 2. Key Recruiters & Salary Statistics
* Average CTC (2024-2025 batch): **INR 9.20 LPA**
* Highest International Package: **INR 54.00 LPA** (Amazon Web Services / Microsoft)
* Top Recruiters: Google, Microsoft, Adobe, Cisco, Bosch, Infosys, TCS, Qualcomm, Mercedes-Benz R&D.

---

### Institutional Scholarships and Financial Aid

#### 1. Merit-Cum-Means Scholarship
* **Eligibility**: Top 5% students in each engineering department with parental annual income below INR 5,00,000.
* **Benefit**: 50% tuition fee waiver for the academic year.

#### 2. Dean's Academic Excellence Award
* **Eligibility**: Students securing CGPA of **9.50 or above** in both semesters of the preceding academic year.
* **Benefit**: Cash reward of INR 25,000 and full semester book allowance.

#### 3. Sports & Cultural Scholarship
* **Eligibility**: State and National level medalists in university-recognized sports tournaments.
* **Benefit**: Up to 100% sports fee and hostel fee concession.`;

fs.writeFileSync(path.join(sampleDir, 'Scholarships_and_Placement_Policy_2026.md'), scholarshipMd, 'utf8');

// 3. PDF Document: Admissions and Academic Regulations 2026
const pdfPath = path.join(sampleDir, 'Admissions_and_Academic_Regulations_2026.pdf');
const doc = new PDFDocument({ margin: 50 });
const writeStream = fs.createWriteStream(pdfPath);
doc.pipe(writeStream);

doc.fontSize(20).text('NATIONAL INSTITUTE OF ENGINEERING & TECHNOLOGY', { align: 'center' });
doc.fontSize(14).text('OFFICIAL ACADEMIC REGULATIONS & ADMISSIONS GUIDE 2025-2026', { align: 'center' });
doc.moveDown(2);

doc.fontSize(16).text('CHAPTER 1: UNDERGRADUATE ADMISSIONS & ELIGIBILITY');
doc.fontSize(11).text(`1.1 General Eligibility for B.Tech Programs:
Candidates must have passed 10+2 / Pre-University Examination with Physics and Mathematics as compulsory subjects along with Chemistry/Biotechnology/Computer Science, securing a minimum aggregate of 50% marks (45% for SC/ST/OBC category candidates).

1.2 Department of Computer Science and Design (CSD):
The Bachelor of Technology in Computer Science and Design (CSD) requires:
* Minimum aggregate of 55% in Physics, Mathematics, and Computer Science / Chemistry.
* Valid rank in State CET or JEE Main Examination.
* Course Duration: 4 Years (8 Semesters).
* Total Intake: 120 Seats (60 Government Quota, 40 Management, 20 NRI/Supernumerary).

1.3 Fee Structure for B.Tech Programs:
* Government Quota Seat: INR 98,500 per annum
* Management Quota Seat: INR 2,25,000 to INR 3,50,000 per annum depending on branch
* Laboratory & Examination Fee: INR 12,000 per semester
* Library & Digital Portal Fee: INR 4,000 per annum`);

doc.addPage();
doc.fontSize(16).text('CHAPTER 2: EXAMINATION, GRADING SYSTEM & ATTENDANCE');
doc.fontSize(11).text(`2.1 Attendance Requirement:
Every student must maintain a minimum attendance of 75% in each registered theory course and 85% in laboratory practicals to be eligible to appear for the Semester End Examinations (SEE). Condonation of shortage up to 10% may be granted by the Principal on genuine medical grounds upon submission of valid medical records within 3 days.

2.2 Grading Scale & CGPA Calculation:
Performance is evaluated using a 10-point letter grading system:
* Grade 'O' (Outstanding): 90% - 100% marks (Grade Points: 10)
* Grade 'A+' (Excellent): 80% - 89% marks (Grade Points: 9)
* Grade 'A' (Very Good): 70% - 79% marks (Grade Points: 8)
* Grade 'B+' (Good): 60% - 69% marks (Grade Points: 7)
* Grade 'B' (Above Average): 55% - 59% marks (Grade Points: 6)
* Grade 'C' (Pass): 50% - 54% marks (Grade Points: 5)
* Grade 'F' (Fail): Below 50% marks (Grade Points: 0)

2.3 Minimum Passing Standards:
A student must secure a minimum of 40% in the Semester End Examination and 50% aggregate (Continuous Internal Evaluation + SEE) to pass a course.`);

doc.end();

writeStream.on('finish', () => {
  console.log('Sample documents generated successfully in:', sampleDir);
});
