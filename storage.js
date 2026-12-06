/* ==========================================================================
   StudentInfo ERP - LocalStorage Data Store & Tamil Nadu College Seed Data
   ========================================================================== */

(function (window) {
  'use strict';

  const STORAGE_KEY = 'studentinfo_erp_db_v1';
  const AUTH_KEY = 'studentinfo_erp_session_v1';
  const THEME_KEY = 'studentinfo_erp_theme_v1';

  const DEPARTMENTS = [
    'Information Technology',
    'Computer Science and Engineering',
    'Artificial Intelligence and Data Science',
    'Electronics and Communication Engineering',
    'Electrical and Electronics Engineering',
    'Mechanical Engineering',
    'Civil Engineering'
  ];

  const DEPT_CODES = {
    'Information Technology': 'IT',
    'Computer Science and Engineering': 'CSE',
    'Artificial Intelligence and Data Science': 'AIDS',
    'Electronics and Communication Engineering': 'ECE',
    'Electrical and Electronics Engineering': 'EEE',
    'Mechanical Engineering': 'MECH',
    'Civil Engineering': 'CIVIL'
  };

  const FACULTY = [
    { name: 'Dr. S. Rajendran', role: 'Principal & Dean', dept: 'Computer Science and Engineering', email: 'rajendran.s@studentinfo.edu.in', phone: '+91 98422 11001' },
    { name: 'Prof. R. Meenakshi', role: 'HOD & Academic Coordinator', dept: 'Information Technology', email: 'meenakshi.r@studentinfo.edu.in', phone: '+91 98422 11002' },
    { name: 'Dr. K. Saravanan', role: 'Professor', dept: 'Artificial Intelligence and Data Science', email: 'saravanan.k@studentinfo.edu.in', phone: '+91 94431 22014' },
    { name: 'Prof. V. Lakshmi', role: 'Associate Professor', dept: 'Electronics and Communication Engineering', email: 'lakshmi.v@studentinfo.edu.in', phone: '+91 94432 33019' },
    { name: 'Dr. P. Aravind', role: 'Professor & Exam Cell Head', dept: 'Mechanical Engineering', email: 'aravind.p@studentinfo.edu.in', phone: '+91 98940 44025' }
  ];

  const SUBJECT_CATALOG = [
    { code: 'CS3301', name: 'Data Structures and Algorithms', credits: 4, sem: 3 },
    { code: 'CS3492', name: 'Database Management Systems', credits: 4, sem: 4 },
    { code: 'CS3451', name: 'Operating Systems', credits: 3, sem: 4 },
    { code: 'IT3401', name: 'Java Programming', credits: 4, sem: 4 },
    { code: 'CS3591', name: 'Computer Networks', credits: 4, sem: 5 },
    { code: 'IT3501', name: 'Web Technology', credits: 3, sem: 5 },
    { code: 'AD3391', name: 'Artificial Intelligence', credits: 4, sem: 5 },
    { code: 'MA3151', name: 'Matrices and Calculus', credits: 4, sem: 1 },
    { code: 'CS3251', name: 'Programming in C', credits: 3, sem: 2 },
    { code: 'EC3354', name: 'Signals and Systems', credits: 4, sem: 3 },
    { code: 'EE3301', name: 'Electromagnetic Fields', credits: 3, sem: 3 },
    { code: 'ME3391', name: 'Engineering Thermodynamics', credits: 4, sem: 3 },
    { code: 'CE3301', name: 'Fluid Mechanics', credits: 4, sem: 3 }
  ];

  const AVATAR_COLORS = ['#059669', '#047857', '#0284C7', '#0D9488', '#4F46E5', '#D97706', '#0F766E'];

  function computeGrade(total) {
    if (total >= 91) return { grade: 'O', points: 10 };
    if (total >= 81) return { grade: 'A+', points: 9 };
    if (total >= 71) return { grade: 'A', points: 8 };
    if (total >= 61) return { grade: 'B+', points: 7 };
    if (total >= 50) return { grade: 'B', points: 6 };
    return { grade: 'RA', points: 0 };
  }

  function buildSeedDatabase() {
    const rawStudents = [
      { name: 'Renugadevi', gender: 'Female', dept: 'Information Technology', year: 3, sem: 5, city: 'Coimbatore', pin: '641004', father: 'Ramesh Kumar', mother: 'Lakshmi', blood: 'O+', cgpa: 9.24, att: 95, feeStatus: 'Paid', status: 'Active', dob: '2005-05-14', enroll: '2024-08-12' },
      { name: 'Karthik Raj', gender: 'Male', dept: 'Computer Science and Engineering', year: 4, sem: 7, city: 'Tiruppur', pin: '641601', father: 'Murugan', mother: 'Revathi', blood: 'B+', cgpa: 8.85, att: 91, feeStatus: 'Paid', status: 'Active', dob: '2004-08-21', enroll: '2023-08-10' },
      { name: 'Sri Vishnu', gender: 'Male', dept: 'Artificial Intelligence and Data Science', year: 2, sem: 3, city: 'Erode', pin: '638001', father: 'Saravanan', mother: 'Kavitha', blood: 'A+', cgpa: 9.05, att: 93, feeStatus: 'Paid', status: 'Active', dob: '2006-03-11', enroll: '2025-08-14' },
      { name: 'Praveen Kumar', gender: 'Male', dept: 'Electronics and Communication Engineering', year: 3, sem: 5, city: 'Salem', pin: '636004', father: 'Senthil Kumar', mother: 'Meenakshi', blood: 'AB+', cgpa: 8.12, att: 86, feeStatus: 'Partial', status: 'Active', dob: '2005-01-29', enroll: '2024-08-12' },
      { name: 'Harishankar', gender: 'Male', dept: 'Mechanical Engineering', year: 4, sem: 7, city: 'Chennai', pin: '600028', father: 'Balasubramanian', mother: 'Lakshmi', blood: 'O-', cgpa: 7.85, att: 84, feeStatus: 'Paid', status: 'Active', dob: '2004-11-05', enroll: '2023-08-11' },
      { name: 'Vigneshwaran', gender: 'Male', dept: 'Information Technology', year: 2, sem: 3, city: 'Madurai', pin: '625002', father: 'Murugan', mother: 'Meenakshi', blood: 'B+', cgpa: 8.64, att: 89, feeStatus: 'Paid', status: 'Active', dob: '2006-06-18', enroll: '2025-08-14' },
      { name: 'Dhanush Raj', gender: 'Male', dept: 'Computer Science and Engineering', year: 1, sem: 1, city: 'Trichy', pin: '620001', father: 'Ramesh Kumar', mother: 'Kavitha', blood: 'A+', cgpa: 8.90, att: 94, feeStatus: 'Paid', status: 'Active', dob: '2007-02-09', enroll: '2026-08-18' },
      { name: 'Sanjay Kumar', gender: 'Male', dept: 'Electrical and Electronics Engineering', year: 3, sem: 5, city: 'Pollachi', pin: '642001', father: 'Senthil Kumar', mother: 'Revathi', blood: 'O+', cgpa: 7.45, att: 78, feeStatus: 'Pending', status: 'Active', dob: '2005-09-23', enroll: '2024-08-12' },
      { name: 'Naveen Kumar', gender: 'Male', dept: 'Civil Engineering', year: 4, sem: 7, city: 'Palladam', pin: '641664', father: 'Saravanan', mother: 'Lakshmi', blood: 'B-', cgpa: 7.92, att: 82, feeStatus: 'Paid', status: 'Active', dob: '2004-04-17', enroll: '2023-08-10' },
      { name: 'Gokul Krishna', gender: 'Male', dept: 'Artificial Intelligence and Data Science', year: 3, sem: 5, city: 'Rajapalayam', pin: '626117', father: 'Muthukumar', mother: 'Meenakshi', blood: 'A+', cgpa: 9.15, att: 96, feeStatus: 'Paid', status: 'Active', dob: '2005-07-03', enroll: '2024-08-12' },
      { name: 'Nithish Kumar', gender: 'Male', dept: 'Information Technology', year: 1, sem: 1, city: 'Coimbatore', pin: '641012', father: 'Selvakumar', mother: 'Kavitha', blood: 'O+', cgpa: 8.35, att: 90, feeStatus: 'Partial', status: 'Active', dob: '2007-04-19', enroll: '2026-08-19' },
      { name: 'Ashwin Raj', gender: 'Male', dept: 'Computer Science and Engineering', year: 2, sem: 3, city: 'Tiruppur', pin: '641604', father: 'Ramesh Kumar', mother: 'Revathi', blood: 'AB+', cgpa: 8.52, att: 88, feeStatus: 'Paid', status: 'Active', dob: '2006-10-12', enroll: '2025-08-15' },
      { name: 'Abinash', gender: 'Male', dept: 'Electronics and Communication Engineering', year: 4, sem: 7, city: 'Erode', pin: '638009', father: 'Murugan', mother: 'Lakshmi', blood: 'B+', cgpa: 6.95, att: 71, feeStatus: 'Pending', status: 'Probation', dob: '2004-12-08', enroll: '2023-08-10' },
      { name: 'Surya Prakash', gender: 'Male', dept: 'Mechanical Engineering', year: 2, sem: 3, city: 'Salem', pin: '636007', father: 'Saravanan', mother: 'Meenakshi', blood: 'O+', cgpa: 8.05, att: 85, feeStatus: 'Paid', status: 'Active', dob: '2006-01-25', enroll: '2025-08-14' },
      { name: 'Akash M', gender: 'Male', dept: 'Civil Engineering', year: 1, sem: 1, city: 'Chennai', pin: '600042', father: 'Senthil Kumar', mother: 'Kavitha', blood: 'A-', cgpa: 7.75, att: 87, feeStatus: 'Paid', status: 'Active', dob: '2007-07-30', enroll: '2026-08-20' },
      { name: 'Dharani', gender: 'Female', dept: 'Computer Science and Engineering', year: 3, sem: 5, city: 'Madurai', pin: '625014', father: 'Selvakumar', mother: 'Lakshmi', blood: 'O+', cgpa: 9.42, att: 97, feeStatus: 'Paid', status: 'Active', dob: '2005-03-16', enroll: '2024-08-12' },
      { name: 'Keerthana', gender: 'Female', dept: 'Information Technology', year: 4, sem: 7, city: 'Coimbatore', pin: '641008', father: 'Saravanan', mother: 'Meenakshi', blood: 'A+', cgpa: 9.10, att: 94, feeStatus: 'Paid', status: 'Active', dob: '2004-06-22', enroll: '2023-08-10' },
      { name: 'Priya Dharshini', gender: 'Female', dept: 'Artificial Intelligence and Data Science', year: 1, sem: 1, city: 'Trichy', pin: '620018', father: 'Ramesh Kumar', mother: 'Revathi', blood: 'B+', cgpa: 9.30, att: 96, feeStatus: 'Paid', status: 'Active', dob: '2007-05-04', enroll: '2026-08-18' },
      { name: 'Nivetha', gender: 'Female', dept: 'Electronics and Communication Engineering', year: 2, sem: 3, city: 'Pollachi', pin: '642002', father: 'Murugan', mother: 'Kavitha', blood: 'O+', cgpa: 8.48, att: 91, feeStatus: 'Partial', status: 'Active', dob: '2006-08-14', enroll: '2025-08-14' },
      { name: 'Harini', gender: 'Female', dept: 'Electrical and Electronics Engineering', year: 3, sem: 5, city: 'Palladam', pin: '641664', father: 'Senthil Kumar', mother: 'Lakshmi', blood: 'AB+', cgpa: 8.76, att: 92, feeStatus: 'Paid', status: 'Active', dob: '2005-11-19', enroll: '2024-08-13' },
      { name: 'Monisha', gender: 'Female', dept: 'Computer Science and Engineering', year: 2, sem: 3, city: 'Rajapalayam', pin: '626117', father: 'Balasubramanian', mother: 'Revathi', blood: 'A+', cgpa: 8.95, att: 93, feeStatus: 'Paid', status: 'Active', dob: '2006-02-27', enroll: '2025-08-14' },
      { name: 'Divya Sri', gender: 'Female', dept: 'Information Technology', year: 3, sem: 5, city: 'Erode', pin: '638004', father: 'Saravanan', mother: 'Kavitha', blood: 'B+', cgpa: 8.60, att: 89, feeStatus: 'Paid', status: 'Active', dob: '2005-04-09', enroll: '2024-08-12' },
      { name: 'Abinaya', gender: 'Female', dept: 'Artificial Intelligence and Data Science', year: 4, sem: 7, city: 'Salem', pin: '636001', father: 'Ramesh Kumar', mother: 'Meenakshi', blood: 'O+', cgpa: 9.08, att: 95, feeStatus: 'Paid', status: 'Active', dob: '2004-09-12', enroll: '2023-08-11' },
      { name: 'Swetha', gender: 'Female', dept: 'Electronics and Communication Engineering', year: 1, sem: 1, city: 'Chennai', pin: '600083', father: 'Muthukumar', mother: 'Lakshmi', blood: 'A+', cgpa: 8.40, att: 90, feeStatus: 'Pending', status: 'Active', dob: '2007-01-15', enroll: '2026-08-21' },
      { name: 'Yazhini', gender: 'Female', dept: 'Civil Engineering', year: 2, sem: 3, city: 'Coimbatore', pin: '641015', father: 'Murugan', mother: 'Revathi', blood: 'O-', cgpa: 8.22, att: 87, feeStatus: 'Paid', status: 'Active', dob: '2006-07-08', enroll: '2025-08-15' },
      { name: 'Pavithra', gender: 'Female', dept: 'Electrical and Electronics Engineering', year: 4, sem: 7, city: 'Tiruppur', pin: '641602', father: 'Senthil Kumar', mother: 'Meenakshi', blood: 'B+', cgpa: 7.98, att: 73, feeStatus: 'Partial', status: 'On Leave', dob: '2004-10-03', enroll: '2023-08-10' },
      { name: 'Deepika', gender: 'Female', dept: 'Computer Science and Engineering', year: 1, sem: 1, city: 'Madurai', pin: '625020', father: 'Selvakumar', mother: 'Kavitha', blood: 'A+', cgpa: 8.88, att: 94, feeStatus: 'Paid', status: 'Active', dob: '2007-06-28', enroll: '2026-08-22' },
      { name: 'Ramya', gender: 'Female', dept: 'Mechanical Engineering', year: 3, sem: 5, city: 'Trichy', pin: '620006', father: 'Saravanan', mother: 'Lakshmi', blood: 'AB-', cgpa: 8.15, att: 86, feeStatus: 'Paid', status: 'Active', dob: '2005-08-02', enroll: '2024-08-12' },
      { name: 'Janani', gender: 'Female', dept: 'Information Technology', year: 2, sem: 3, city: 'Pollachi', pin: '642001', father: 'Ramesh Kumar', mother: 'Meenakshi', blood: 'O+', cgpa: 9.18, att: 96, feeStatus: 'Paid', status: 'Active', dob: '2006-12-11', enroll: '2025-08-14' },
      { name: 'Sowmya', gender: 'Female', dept: 'Artificial Intelligence and Data Science', year: 1, sem: 1, city: 'Coimbatore', pin: '641021', father: 'Murugan', mother: 'Revathi', blood: 'B+', cgpa: 8.74, att: 92, feeStatus: 'Partial', status: 'Active', dob: '2007-03-25', enroll: '2026-08-24' }
    ];

    const streets = [
      '14, Avinashi Road', '28, Gandhipuram Cross Street', '42, Anna Salai', '7, Bharathiyar Nagar',
      '19, Periyar Street', '83, Kamarajar Road', '5,VOC Park Layout', '31, Mettupalayam Main Road',
      '64, Trichy Highway', '11, Kumaran Colony', '22, Saravanampatti Main Road', '9, Alagapuram Road'
    ];

    const students = rawStudents.map((item, idx) => {
      const num = String(idx + 1).padStart(3, '0');
      const id = `STU2026${num}`;
      const slug = item.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      const deptCode = DEPT_CODES[item.dept].toLowerCase();
      const phoneTail = String(10000 + ((idx * 3719 + 4123) % 89999)).padStart(5, '0');
      const gPhoneTail = String(20000 + ((idx * 4913 + 7891) % 79999)).padStart(5, '0');
      const street = streets[idx % streets.length];
      const fullAddress = `${street}, ${item.city}, Tamil Nadu - ${item.pin}`;
      return {
        id,
        fullName: item.name,
        dob: item.dob,
        gender: item.gender,
        nationality: 'Indian',
        bloodGroup: item.blood,
        phone: `+91 98422 ${phoneTail}`,
        email: `${slug}.${deptCode}@studentinfo.edu.in`,
        permanentAddress: fullAddress,
        currentAddress: idx % 4 === 0 ? `Hostel Block ${(idx % 3) + 1}, Coimbatore Campus` : fullAddress,
        city: item.city,
        state: 'Tamil Nadu',
        pinCode: item.pin,
        country: 'India',
        department: item.dept,
        year: item.year,
        semester: item.sem,
        enrollmentDate: item.enroll,
        academicStatus: item.status,
        cgpa: item.cgpa,
        attendancePercent: item.att,
        avatarColor: AVATAR_COLORS[idx % AVATAR_COLORS.length],
        photo: '',
        parent: {
          fatherName: item.father,
          motherName: item.mother,
          guardianContact: `+91 94431 ${gPhoneTail}`,
          guardianEmail: `${item.father.toLowerCase().replace(/\s+/g, '.')}.${num}@gmail.com`,
          relationship: 'Father'
        }
      };
    });

    // Build consistent Academic Records
    const academics = [];
    let recCounter = 1;
    students.forEach((stu, sIdx) => {
      const targetPoints = stu.cgpa; // scale marks around CGPA
      const baseMark = Math.min(96, Math.max(54, Math.round(targetPoints * 9.8)));
      const subjList = SUBJECT_CATALOG.slice(0, 5);
      subjList.forEach((subj, j) => {
        const delta = ((sIdx + j * 3) % 9) - 4;
        const total = Math.min(99, Math.max(52, baseMark + delta));
        const internal = Math.min(40, Math.max(20, Math.round(total * 0.4)));
        const external = total - internal;
        const { grade, points } = computeGrade(total);
        academics.push({
          id: `ACR${String(recCounter++).padStart(4, '0')}`,
          studentId: stu.id,
          semester: stu.semester,
          subjectCode: subj.code,
          subjectName: subj.name,
          credits: subj.credits,
          internalMarks: internal,
          externalMarks: external,
          totalMarks: total,
          grade,
          gradePoints: points,
          faculty: FACULTY[(sIdx + j) % FACULTY.length].name
        });
      });
    });

    // Build Fees & Payment History
    const fees = {};
    const paymentHistory = [];
    let payCounter = 1001;
    rawStudents.forEach((raw, idx) => {
      const stu = students[idx];
      const tuitionFee = 55000;
      const examFee = 3500;
      const transportFee = idx % 3 === 0 ? 0 : 12000;
      const hostelFee = idx % 4 === 0 ? 42000 : 0;
      const totalFee = tuitionFee + examFee + transportFee + hostelFee;

      let paidAmount = totalFee;
      if (raw.feeStatus === 'Partial') {
        paidAmount = Math.round(totalFee * 0.6);
      } else if (raw.feeStatus === 'Pending') {
        paidAmount = 0;
      }

      fees[stu.id] = {
        studentId: stu.id,
        tuitionFee,
        examFee,
        transportFee,
        hostelFee,
        totalFee,
        paidAmount,
        status: raw.feeStatus
      };

      if (paidAmount > 0) {
        paymentHistory.push({
          receiptNo: `RCPT2026${payCounter++}`,
          studentId: stu.id,
          amount: paidAmount,
          date: '2026-08-25',
          mode: idx % 2 === 0 ? 'UPI (GPay / PhonePe)' : 'NEFT / Net Banking',
          reference: `TXN${904210 + idx * 17}`,
          remarks: raw.feeStatus === 'Paid' ? 'Full Semester Fee Cleared' : 'First Installment Paid'
        });
      }
    });

    // Build Attendance Records for last 10 working days
    const attendance = {};
    const workingDates = [
      '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28',
      '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05'
    ];
    workingDates.forEach((d, dIdx) => {
      attendance[d] = {};
      students.forEach((stu, sIdx) => {
        if (stu.attendancePercent < 75 && (dIdx + sIdx) % 3 === 0) {
          attendance[d][stu.id] = 'Absent';
        } else if ((dIdx + sIdx) % 13 === 0) {
          attendance[d][stu.id] = 'Late';
        } else if ((dIdx * 7 + sIdx) % 19 === 0) {
          attendance[d][stu.id] = 'Absent';
        } else {
          attendance[d][stu.id] = 'Present';
        }
      });
    });

    // Seed Sample Documents (lightweight text/SVG data URLs so preview & download always work)
    const sampleDocTypes = [
      { type: 'ID Proof', title: 'Aadhaar Identity Card' },
      { type: 'Transfer Certificate', title: 'Higher Secondary Transfer Certificate' },
      { type: 'Community Certificate', title: 'Tamil Nadu Community Certificate' },
      { type: 'Academic Certificate', title: 'HSC (+2) Mark Sheet' }
    ];
    const documents = [];
    students.slice(0, 12).forEach((stu, i) => {
      const docMeta = sampleDocTypes[i % sampleDocTypes.length];
      const textContent = `STUDENTINFO OFFICIAL DOCUMENT RECORD\nStudent ID: ${stu.id}\nName: ${stu.fullName}\nDepartment: ${stu.department}\nDocument Type: ${docMeta.type}\nTitle: ${docMeta.title}\nVerified By: Prof. R. Meenakshi\nInstitution: StudentInfo Institute of Technology, Coimbatore`;
      documents.push({
        id: `DOC${String(i + 1).padStart(4, '0')}`,
        studentId: stu.id,
        type: docMeta.type,
        title: `${docMeta.title} - ${stu.fullName}`,
        fileName: `${stu.id}_${docMeta.type.toLowerCase().replace(/\s+/g, '_')}.txt`,
        mimeType: 'text/plain',
        sizeBytes: textContent.length,
        uploadDate: '2026-08-20',
        dataUrl: 'data:text/plain;charset=utf-8,' + encodeURIComponent(textContent)
      });
    });

    const users = [
      {
        id: 'USR001',
        name: 'Dr. S. Rajendran',
        email: 'admin@studentinfo.edu.in',
        password: 'Admin@123',
        role: 'Administrator',
        department: 'Administration',
        phone: '+91 98422 11001',
        designation: 'Principal & ERP Admin'
      },
      {
        id: 'USR002',
        name: 'Prof. R. Meenakshi',
        email: 'staff@studentinfo.edu.in',
        password: 'Staff@123',
        role: 'Faculty Coordinator',
        department: 'Information Technology',
        phone: '+91 98422 11002',
        designation: 'HOD - IT Department'
      }
    ];

    const activities = [
      { id: 'ACT01', title: 'New Admission Enrolled', desc: 'Sowmya (STU2026030) joined AI & Data Science', time: '2 hours ago', icon: 'user-plus' },
      { id: 'ACT02', title: 'Fee Payment Received', desc: 'Renugadevi cleared ₹58,500 via UPI', time: '5 hours ago', icon: 'indian-rupee' },
      { id: 'ACT03', title: 'Attendance Updated', desc: 'Daily attendance marked for 30 students (05 Dec)', time: '1 day ago', icon: 'calendar-check' },
      { id: 'ACT04', title: 'Academic Transcript Generated', desc: 'Dharani (STU2026016) Sem 5 GPA 9.42 verified', time: '2 days ago', icon: 'award' },
      { id: 'ACT05', title: 'Document Verified', desc: 'Transfer Certificate uploaded for Karthik Raj', time: '3 days ago', icon: 'file-check' }
    ];

    const events = [
      { day: '12', month: 'DEC', title: 'Anna University End-Sem Practicals', location: 'Main CS & IT Labs', tag: 'Exams' },
      { day: '18', month: 'DEC', title: 'Semester Fee Due Date (Odd Sem)', location: 'Accounts Office / Online', tag: 'Finance' },
      { day: '22', month: 'DEC', title: 'TCS & Zoho Campus Placement Prep', location: 'Auditorium Block B', tag: 'Placement' },
      { day: '05', month: 'JAN', title: 'Pongal Cultural & Technical Fest', location: 'Coimbatore Main Campus', tag: 'Campus' }
    ];

    const settings = {
      notifications: {
        feeAlerts: true,
        attendanceAlerts: true,
        newAdmissions: true,
        weeklyReports: false
      },
      institutionName: 'Sri Sakthi College of Engineering & Technology',
      institutionCity: 'Coimbatore, Tamil Nadu',
      academicYear: '2026 - 2027 (Odd Semester)'
    };

    return {
      students,
      academics,
      fees,
      paymentHistory,
      attendance,
      documents,
      users,
      faculty: FACULTY,
      activities,
      events,
      settings
    };
  }

  function getData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = buildSeedDatabase();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      return JSON.parse(raw);
    } catch (err) {
      console.error('Failed to read LocalStorage:', err);
      const seed = buildSeedDatabase();
      return seed;
    }
  }

  function saveData(db) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
      return true;
    } catch (err) {
      console.error('LocalStorage quota exceeded:', err);
      return false;
    }
  }

  function resetDemoData() {
    const seed = buildSeedDatabase();
    saveData(seed);
    return seed;
  }

  function logActivity(title, desc, icon = 'activity') {
    const db = getData();
    db.activities.unshift({
      id: 'ACT' + Date.now(),
      title,
      desc,
      time: 'Just now',
      icon
    });
    if (db.activities.length > 25) db.activities = db.activities.slice(0, 25);
    saveData(db);
  }

  function generateNextStudentId() {
    const db = getData();
    let maxNum = 0;
    db.students.forEach((s) => {
      const match = String(s.id).match(/(\d+)$/);
      if (match) {
        const val = parseInt(match[1].slice(-3), 10);
        if (val > maxNum) maxNum = val;
      }
    });
    return `STU2026${String(maxNum + 1).padStart(3, '0')}`;
  }

  function addStudent(student) {
    const db = getData();
    if (!student.id) student.id = generateNextStudentId();
    if (!student.avatarColor) {
      student.avatarColor = AVATAR_COLORS[db.students.length % AVATAR_COLORS.length];
    }
    db.students.unshift(student);

    // Initialize default fee record for newly registered student
    const tuitionFee = 55000;
    const examFee = 3500;
    const transportFee = 12000;
    const hostelFee = 0;
    const totalFee = tuitionFee + examFee + transportFee + hostelFee;
    db.fees[student.id] = {
      studentId: student.id,
      tuitionFee,
      examFee,
      transportFee,
      hostelFee,
      totalFee,
      paidAmount: 0,
      status: 'Pending'
    };

    saveData(db);
    logActivity('New Student Registered', `${student.fullName} (${student.id}) - ${student.department}`, 'user-plus');
    return student;
  }

  function updateStudent(id, updates) {
    const db = getData();
    const idx = db.students.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    db.students[idx] = { ...db.students[idx], ...updates };
    saveData(db);
    logActivity('Student Profile Updated', `Updated record for ${db.students[idx].fullName} (${id})`, 'edit-3');
    return db.students[idx];
  }

  function deleteStudent(id) {
    const db = getData();
    const target = db.students.find((s) => s.id === id);
    if (!target) return false;
    db.students = db.students.filter((s) => s.id !== id);
    db.academics = db.academics.filter((a) => a.studentId !== id);
    db.documents = db.documents.filter((d) => d.studentId !== id);
    db.paymentHistory = db.paymentHistory.filter((p) => p.studentId !== id);
    delete db.fees[id];
    Object.keys(db.attendance).forEach((date) => {
      if (db.attendance[date]) delete db.attendance[date][id];
    });
    saveData(db);
    logActivity('Student Record Deleted', `Removed ${target.fullName} (${id}) from registry`, 'trash-2');
    return true;
  }

  function recomputeStudentCGPA(studentId, dbOverride) {
    const db = dbOverride || getData();
    const recs = db.academics.filter((a) => a.studentId === studentId);
    const stu = db.students.find((s) => s.id === studentId);
    if (!stu || recs.length === 0) return;
    let totalWeighted = 0;
    let totalCredits = 0;
    recs.forEach((r) => {
      const credits = Number(r.credits) || 3;
      totalWeighted += (Number(r.gradePoints) || 0) * credits;
      totalCredits += credits;
    });
    if (totalCredits > 0) {
      stu.cgpa = Number((totalWeighted / totalCredits).toFixed(2));
    }
    if (!dbOverride) saveData(db);
  }

  function addAcademicRecord(record) {
    const db = getData();
    const total = Number(record.internalMarks) + Number(record.externalMarks);
    const { grade, points } = computeGrade(total);
    const newRec = {
      ...record,
      id: 'ACR' + Date.now().toString().slice(-6),
      totalMarks: total,
      grade,
      gradePoints: points
    };
    db.academics.unshift(newRec);
    recomputeStudentCGPA(newRec.studentId, db);
    saveData(db);
    const stu = db.students.find((s) => s.id === newRec.studentId);
    logActivity('Academic Record Added', `${newRec.subjectCode} for ${stu ? stu.fullName : newRec.studentId} (Grade: ${grade})`, 'book-open');
    return newRec;
  }

  function updateAcademicRecord(id, updates) {
    const db = getData();
    const idx = db.academics.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    const merged = { ...db.academics[idx], ...updates };
    merged.totalMarks = Number(merged.internalMarks) + Number(merged.externalMarks);
    const { grade, points } = computeGrade(merged.totalMarks);
    merged.grade = grade;
    merged.gradePoints = points;
    db.academics[idx] = merged;
    recomputeStudentCGPA(merged.studentId, db);
    saveData(db);
    logActivity('Academic Record Updated', `Updated ${merged.subjectCode} marks (${merged.totalMarks}/100)`, 'edit');
    return merged;
  }

  function deleteAcademicRecord(id) {
    const db = getData();
    const rec = db.academics.find((a) => a.id === id);
    if (!rec) return false;
    db.academics = db.academics.filter((a) => a.id !== id);
    recomputeStudentCGPA(rec.studentId, db);
    saveData(db);
    logActivity('Academic Record Deleted', `Removed ${rec.subjectCode} record`, 'trash-2');
    return true;
  }

  function saveAttendanceForDate(date, statusMap) {
    const db = getData();
    db.attendance[date] = { ...(db.attendance[date] || {}), ...statusMap };

    // Recalculate attendancePercent per student based on recorded dates
    const dates = Object.keys(db.attendance);
    db.students.forEach((stu) => {
      let totalDays = 0;
      let presentWeight = 0;
      dates.forEach((d) => {
        const st = db.attendance[d][stu.id];
        if (st) {
          totalDays += 1;
          if (st === 'Present') presentWeight += 1;
          else if (st === 'Late') presentWeight += 0.75;
        }
      });
      if (totalDays > 0) {
        stu.attendancePercent = Math.round((presentWeight / totalDays) * 100);
      }
    });

    saveData(db);
    logActivity('Attendance Saved', `Marked attendance for ${Object.keys(statusMap).length} students on ${date}`, 'calendar-check');
    return true;
  }

  function addFeePayment(studentId, payment) {
    const db = getData();
    const feeRec = db.fees[studentId];
    if (!feeRec) return null;
    const amt = Number(payment.amount) || 0;
    feeRec.paidAmount = Math.min(feeRec.totalFee, feeRec.paidAmount + amt);
    if (feeRec.paidAmount >= feeRec.totalFee) {
      feeRec.status = 'Paid';
    } else if (feeRec.paidAmount > 0) {
      feeRec.status = 'Partial';
    } else {
      feeRec.status = 'Pending';
    }
    const entry = {
      receiptNo: 'RCPT' + Date.now().toString().slice(-8),
      studentId,
      amount: amt,
      date: payment.date || new Date().toISOString().slice(0, 10),
      mode: payment.mode || 'UPI',
      reference: payment.reference || 'TXN' + Math.floor(100000 + Math.random() * 900000),
      remarks: payment.remarks || 'Fee Installment'
    };
    db.paymentHistory.unshift(entry);
    saveData(db);
    const stu = db.students.find((s) => s.id === studentId);
    logActivity('Fee Payment Recorded', `${stu ? stu.fullName : studentId} paid ${formatINR(amt)} (${entry.receiptNo})`, 'indian-rupee');
    return { feeRec, entry };
  }

  function addDocument(doc) {
    const db = getData();
    const entry = {
      ...doc,
      id: 'DOC' + Date.now().toString().slice(-6),
      uploadDate: doc.uploadDate || new Date().toISOString().slice(0, 10)
    };
    db.documents.unshift(entry);
    const ok = saveData(db);
    if (!ok) {
      // Fallback: save metadata without large binary payload if LocalStorage quota exceeded
      entry.dataUrl = '';
      entry.quotaFallback = true;
      saveData(db);
      return { saved: true, quotaFallback: true, doc: entry };
    }
    const stu = db.students.find((s) => s.id === entry.studentId);
    logActivity('Document Uploaded', `${entry.type} uploaded for ${stu ? stu.fullName : entry.studentId}`, 'file-plus');
    return { saved: true, quotaFallback: false, doc: entry };
  }

  function deleteDocument(docId) {
    const db = getData();
    const target = db.documents.find((d) => d.id === docId);
    db.documents = db.documents.filter((d) => d.id !== docId);
    saveData(db);
    if (target) logActivity('Document Deleted', `Deleted ${target.title}`, 'file-minus');
    return true;
  }

  function formatINR(amount) {
    return '₹' + Number(amount || 0).toLocaleString('en-IN');
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function getInitials(name) {
    const parts = String(name || 'ST').trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function exportCSV(filename, headers, rows) {
    const escapeCell = (val) => {
      const s = String(val ?? '');
      if (s.includes(',') || s.includes('"') || s.includes('\n')) {
        return '"' + s.replace(/"/g, '""') + '"';
      }
      return s;
    };
    const csvLines = [headers.map(escapeCell).join(',')];
    rows.forEach((r) => csvLines.push(r.map(escapeCell).join(',')));
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  window.SI = window.SI || {};
  window.SI.Constants = {
    STORAGE_KEY,
    AUTH_KEY,
    THEME_KEY,
    DEPARTMENTS,
    DEPT_CODES,
    SUBJECT_CATALOG,
    FACULTY
  };
  window.SI.Storage = {
    getData,
    saveData,
    resetDemoData,
    logActivity,
    generateNextStudentId,
    addStudent,
    updateStudent,
    deleteStudent,
    addAcademicRecord,
    updateAcademicRecord,
    deleteAcademicRecord,
    computeGrade,
    saveAttendanceForDate,
    addFeePayment,
    addDocument,
    deleteDocument,
    formatINR,
    formatDate,
    getInitials,
    exportCSV
  };
})(window);
