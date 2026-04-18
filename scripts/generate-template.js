// Script to generate the Excel template
import XLSX from 'xlsx';

const data = [
  { 'Enrollment Number': 'STU001', 'Full Name': 'Student 1', 'Email': 'student1@uams.edu' },
  { 'Enrollment Number': 'STU002', 'Full Name': 'Student 2', 'Email': 'student2@uams.edu' },
  { 'Enrollment Number': 'STU003', 'Full Name': 'Student 3', 'Email': 'student3@uams.edu' },
  { 'Enrollment Number': 'STU004', 'Full Name': 'Student 4', 'Email': 'student4@uams.edu' },
  { 'Enrollment Number': 'STU005', 'Full Name': 'Student 5', 'Email': 'student5@uams.edu' },
];

const wb = XLSX.utils.book_new();
const ws = XLSX.utils.json_to_sheet(data);

// Set column widths
ws['!cols'] = [
  { wch: 20 },
  { wch: 25 },
  { wch: 30 },
];

XLSX.utils.book_append_sheet(wb, ws, 'Roster');
XLSX.writeFile(wb, './docs/attendance_roster_template.xlsx');

console.log('✅ Template created at docs/attendance_roster_template.xlsx');
