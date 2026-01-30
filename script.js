// Hamburg Abitur Calculator - JavaScript Logic
let gradesTable = [];
let examsTable = []
// Grade conversion table (points to grade)
const gradeTable = [
    { min: 0, max: 300, grade: 4.0 },
    { min: 301, max: 318, grade: 3.9 },
    { min: 319, max: 336, grade: 3.8 },
    { min: 337, max: 354, grade: 3.7 },
    { min: 355, max: 372, grade: 3.6 },
    { min: 373, max: 390, grade: 3.5 },
    { min: 391, max: 408, grade: 3.4 },
    { min: 409, max: 426, grade: 3.3 },
    { min: 427, max: 444, grade: 3.2 },
    { min: 445, max: 462, grade: 3.1 },
    { min: 463, max: 480, grade: 3.0 },
    { min: 481, max: 498, grade: 2.9 },
    { min: 499, max: 516, grade: 2.8 },
    { min: 517, max: 534, grade: 2.7 },
    { min: 535, max: 552, grade: 2.6 },
    { min: 553, max: 570, grade: 2.5 },
    { min: 571, max: 588, grade: 2.4 },
    { min: 589, max: 606, grade: 2.3 },
    { min: 607, max: 624, grade: 2.2 },
    { min: 625, max: 642, grade: 2.1 },
    { min: 643, max: 660, grade: 2.0 },
    { min: 661, max: 678, grade: 1.9 },
    { min: 679, max: 696, grade: 1.8 },
    { min: 697, max: 714, grade: 1.7 },
    { min: 715, max: 732, grade: 1.6 },
    { min: 733, max: 750, grade: 1.5 },
    { min: 751, max: 768, grade: 1.4 },
    { min: 769, max: 786, grade: 1.3 },
    { min: 787, max: 804, grade: 1.2 },
    { min: 805, max: 822, grade: 1.1 },
    { min: 823, max: 900, grade: 1.0 }
];

// Convert total points to Abitur grade
function pointsToGrade(points) {
    for (let entry of gradeTable) {
        if (points >= entry.min && points <= entry.max) {
            return entry.grade;
        }
    }
    return 4.0; // Default to worst grade if out of range
}

let valueZero = false;
// Calculate Block 1 (Semester courses)
function calculateBlock1() {
    const table = document.getElementById('block1-table');
    const rows = table.querySelectorAll('tbody tr');
    const tempGradesTable = [];
    let rawSum = 0;
    let courseCount = 0;
    valueZero = false;

    // Calculate each row
    rows.forEach(row => {
        if(row.classList.contains("final-row")) return;
        const gradesRow = [];
        gradesRow.push(row.querySelector('.subject-name').value);
        const inputs = row.querySelectorAll('.semester-input');
        const weight = parseInt(row.dataset.weight) || 1;
        const sumCell = row.querySelector('.row-sum');
        
        let rowSum = 0;
        let rowCourseCount = 0;
        
        inputs.forEach(input => {
            const value = parseFloat(input.value);
            gradesRow.push(!isNaN(value) && value > 0 && value <= 15 ? value : null);
            if (!isNaN(value) && value > 0 && value <= 15) {
                rowSum += value;
                rowCourseCount++;
            } else if(value === 0) {
                input.value = 0;
                valueZero = true;
            } else {
                input.value = null;
            }
        });
        
        tempGradesTable.push(gradesRow);

        // Apply weighting (Profilfach and Kernfach e.A. are weighted 2x)
        const weightedSum = rowSum * weight;
        sumCell.textContent = weightedSum;
        
        rawSum += weightedSum;
        
        courseCount += rowCourseCount;
    });
    
    saveSemesterTable(tempGradesTable);

    // Normalize to 40 courses
    // Formula: (rawSum * 40) / (courseCount + 8)
    // The +8 accounts for the 8 extra weighted semester points (2 subjects × 4 semesters each)
    let normalizedSum = 0;
    if (courseCount > 0) {
        normalizedSum = (rawSum * 40) / (courseCount + 8);
    }
    
    // Update display
    document.getElementById('course-count').textContent = courseCount;
    document.getElementById('block1-raw-sum').textContent = rawSum;
    document.getElementById('block1-normalized').textContent = normalizedSum.toFixed(2);
    
    // Validation messages
    const messagesDiv = document.getElementById('block1-messages');
    messagesDiv.innerHTML = '';

    if (courseCount < 32) messagesDiv.innerHTML += '<div class="warning">Zu wenig eingebrachte Kurse! (Mindestens 32 erforderlich)</div>';
    if (courseCount > 40) messagesDiv.innerHTML += '<div class="warning">Zu viele Kurse eingebracht! (Maximal 40 erlaubt)</div>';
    if (valueZero) messagesDiv.innerHTML += '<div class="error">Du darfst keinen Kurs mit 0 Punkten einbringen!</div>';
    if (normalizedSum < 200) messagesDiv.innerHTML += '<div class="error">Mindestens 200 Punkte in Block 1 erforderlich!</div>';

    return {
        rawSum: rawSum,
        courseCount: courseCount,
        normalizedSum: normalizedSum
    };
}

// Calculate Block 2 (Exam results)
function calculateBlock2() {
    const table = document.getElementById('block2-table');
    const rows = table.querySelectorAll('tbody tr');
    const tempGradesTable = [];
    let examSum = 0;
    rows.forEach((row, i) => {
        if(row.classList.contains("final-row")) return;
        const gradesRow = [];
        gradesRow.push(row.querySelector('.exam-name').value);
        const inputs = row.querySelectorAll('.exam-input');
        inputs.forEach(input => {
            const value = parseFloat(input.value);
            gradesRow.push(!isNaN(value) && value >= 0 && value <= 15 ? value : null);
            if (!isNaN(value) && value >= 0 && value <= 15) {
                examSum += value;
            } else {
                input.value = null;
            }
        });
        tempGradesTable.push(gradesRow);
    });

    saveExamTable(tempGradesTable);
    
    const block2Sum = examSum * 5;
    
    document.getElementById('exam-sum').textContent = examSum;
    document.getElementById('block2-sum').textContent = block2Sum;
    
    // Validation messages
    const messagesDiv = document.getElementById('block2-messages');
    messagesDiv.innerHTML = '';
    
    if (block2Sum < 100) {
        messagesDiv.innerHTML += '<div class="error">Mindestens 100 Punkte in Block 2 erforderlich!</div>';
    }
    
    return {
        examSum: examSum,
        block2Sum: block2Sum
    };
}

// Calculate final results
function calculateResults() {
    document.querySelector(".result-box").classList.remove("success")
    const block1 = calculateBlock1();
    const block2 = calculateBlock2();
    
    const totalPoints = block1.normalizedSum + block2.block2Sum;
    const finalGrade = pointsToGrade(totalPoints);
    
    document.getElementById('total-points').textContent = totalPoints.toFixed(0);
    document.getElementById('final-grade').textContent = finalGrade.toFixed(1);

    const messagesDiv = document.getElementById('result-messages');
    messagesDiv.innerHTML = '';

    if (valueZero) {
        messagesDiv.innerHTML += '<div class="error">Nicht bestanden! Du darfst keinen Kurs in Block 1 mit 0 Punkten einbringen!</div>';
    } else if (totalPoints < 300) {
        messagesDiv.innerHTML += '<div class="error">Nicht bestanden! Mindestens 300 Punkte erforderlich.</div>';
    } else if (block1.normalizedSum < 200) {
        messagesDiv.innerHTML += '<div class="error">Nicht bestanden! Mindestens 200 Punkte in Block 1 erforderlich.</div>';
    } else if (block2.block2Sum < 100) {
        messagesDiv.innerHTML += '<div class="error">Nicht bestanden! Mindestens 100 Punkte in Block 2 erforderlich.</div>';
    } else if (block1.courseCount < 32 || block1.courseCount > 40) {
        messagesDiv.innerHTML += '<div class="error">Ungültige Anzahl an Kursen!</div>';
    } else if (totalPoints >= 823) {
        document.querySelector(".result-box").classList.add("success")
        messagesDiv.innerHTML += '<div class="info-box">🎉 <strong>Unglaublich!</strong> Herzlichen Glückwunsch zum 1.0er Abitur!</div>';
    } else {
        document.querySelector(".result-box").classList.add("success")
        messagesDiv.innerHTML += '<div class="info-box">🎉 <strong>Bestanden!</strong> Herzlichen Glückwunsch zum Abitur!</div>';
    }
}

// Initialize event listeners
function init() {
    loadTable();
    document.querySelector("footer #year").innerText = new Date().getFullYear();
    // Add listeners to all semester inputs
    const subjectInputs = document.querySelectorAll('.subject-name');
    subjectInputs.forEach(input => {
        input.addEventListener('input', (e) => {
            let i = e.target.closest("tr").sectionRowIndex;
            const tempGradesTable = gradesTable;
            tempGradesTable[i][0] = e.target.value;
            saveSemesterTable(tempGradesTable);
        });
    })
    const examNameInputs = document.querySelectorAll('.exam-name');
    examNameInputs.forEach(input => {
        input.addEventListener('input', (e) => {
            let i = e.target.closest("tr").sectionRowIndex;
            const tempGradesTable = examsTable;
            tempGradesTable[i][0] = e.target.value;
            saveExamTable(tempGradesTable);
        });
    })
    const semesterInputs = document.querySelectorAll('.semester-input');
    semesterInputs.forEach(input => {
        input.addEventListener('input', calculateResults);
    });
    
    // Add listeners to all exam inputs
    const examInputs = document.querySelectorAll('.exam-input');
    examInputs.forEach(input => {
        input.addEventListener('input', calculateResults);
    });
    
    // Initial calculation
    calculateResults();
}

// Run initialization when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

function saveSemesterTable(table) {
    gradesTable = table;
    localStorage.setItem("gradesTable", JSON.stringify(table));
}
function saveExamTable(table) {
    examsTable = table;
    localStorage.setItem("examTable", JSON.stringify(table));
}

function loadTable() {
    const rawSem = localStorage.getItem("gradesTable");
    const rawExam = localStorage.getItem("examTable");
    if(rawSem) {
        gradesTable = JSON.parse(rawSem);
        const table = document.getElementById('block1-table');
        const rows = table.querySelectorAll('tbody tr');
        rows.forEach((row, i) => {
            if(row.classList.contains("final-row")) return;
            const inputs = row.querySelectorAll('.td-input input');
            inputs.forEach((input, ii) => {
                input.value = gradesTable[i][ii];
            });
        });
    }
    if(rawExam) {
        gradesTable = JSON.parse(rawExam);
        const table = document.getElementById('block2-table');
        const rows = table.querySelectorAll('tbody tr');
        rows.forEach((row, i) => {
            if(row.classList.contains("final-row")) return;
            const inputs = row.querySelectorAll('.td-input input');
            inputs.forEach((input, ii) => {
                input.value = gradesTable[i][ii];
            });
        });
    }
    return [rawSem, rawExam];
}