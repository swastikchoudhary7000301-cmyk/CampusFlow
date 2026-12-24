import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Notice from '../models/Notice.js';
import Complaint from '../models/Complaint.js';
import LeaveRequest from '../models/LeaveRequest.js';
import DocumentRequest from '../models/DocumentRequest.js';

if (!process.env.MONGO_URI) throw new Error('MONGO_URI is missing. Add it to server/.env before seeding.');

await mongoose.connect(process.env.MONGO_URI);

try {
  // Safe, repeatable demo seeding: existing collections and non-demo records are never deleted.
  const userSpecs = [
    { name: 'Campus Administrator', email: 'admin@campusflow.demo', password: 'Admin@123', role: 'admin', department: 'Administration', collegeId: 'ADM001' },
    ...[
      ['Aarav Sharma','faculty1@campusflow.demo','Information Technology','FAC001'],
      ['Priya Verma','faculty2@campusflow.demo','Computer Science','FAC002'],
      ['Rahul Mehta','faculty3@campusflow.demo','Electronics','FAC003'],
      ['Sneha Iyer','faculty4@campusflow.demo','Information Technology','FAC004']
    ].map(([name,email,department,collegeId]) => ({name,email,password:'Faculty@123',role:'faculty',department,collegeId})),
    ...[
      ['Rohan Gupta','student1@campusflow.demo','Information Technology','STU001'],
      ['Ananya Singh','student2@campusflow.demo','Computer Science','STU002'],
      ['Vikram Patel','student3@campusflow.demo','Information Technology','STU003'],
      ['Meera Joshi','student4@campusflow.demo','Computer Science','STU004'],
      ['Kunal Shah','student5@campusflow.demo','Electronics','STU005'],
      ['Isha Rao','student6@campusflow.demo','Information Technology','STU006'],
      ['Aditya Nair','student7@campusflow.demo','Computer Science','STU007'],
      ['Kavya Das','student8@campusflow.demo','Electronics','STU008'],
      ['Arjun Mishra','student9@campusflow.demo','Information Technology','STU009'],
      ['Diya Kapoor','student10@campusflow.demo','Computer Science','STU010'],
      ['Manav Jain','student11@campusflow.demo','Information Technology','STU011'],
      ['Sana Khan','student12@campusflow.demo','Electronics','STU012']
    ].map(([name,email,department,collegeId]) => ({name,email,password:'Student@123',role:'student',department,collegeId}))
  ];

  const people = {};
  for (const spec of userSpecs) {
    let user = await User.findOne({ email: spec.email });
    if (!user) {
      // Create a demo account only when its email does not already exist.
      // Never overwrite an existing account's password, role, or profile.
      user = new User(spec);
      await user.save();
    } else if (user.role !== spec.role) {
      throw new Error(`Demo email ${spec.email} already belongs to a ${user.role} account. No account was changed.`);
    }
    people[spec.email] = user;
  }

  const admin = people['admin@campusflow.demo'];
  const faculty = ['faculty1@campusflow.demo','faculty2@campusflow.demo','faculty3@campusflow.demo','faculty4@campusflow.demo'].map(email => people[email]);
  const students = Array.from({length:12},(_,i)=>people[`student${i+1}@campusflow.demo`]);

  const notices = [
    ['End Semester Examination Guidelines','Students must carry their college identity card and arrive at the examination centre before the reporting time. Check the official timetable for subject-wise dates.','Examination',true,admin],
    ['Library Hours Extended','The central library will remain open until 8:00 PM during the examination preparation period.','General',false,admin],
    ['Campus Placement Drive','Eligible final-year students should update their resumes and complete the placement registration form before the announced deadline.','Placement',true,admin],
    ['Technical Project Expo','Project teams can register for the annual technical exhibition. Working prototypes and project documentation are encouraged.','Events',false,faculty[0]],
    ['Workshop on Full Stack Development','A hands-on workshop covering React, REST APIs and MongoDB will be conducted in the computing laboratory.','Events',false,faculty[1]],
    ['Internal Assessment Notice','Faculty members are requested to submit internal assessment marks through the academic office.','Academic',true,admin],
    ['Campus Cleanliness Campaign','Student volunteers are invited to participate in the campus cleanliness and sustainability drive.','General',false,faculty[2]],
    ['Scholarship Document Verification','Students applying for scholarships should submit complete and verified documents to the student section.','Academic',true,admin],
    ['Sports Registration Open','Registrations are open for inter-department cricket, badminton, chess and athletics events.','Events',false,faculty[3]],
    ['Computer Lab Maintenance','Lab 2 will remain unavailable during scheduled system maintenance. Use the other available laboratories.','General',false,admin],
    ['Academic Calendar Update','The updated academic calendar is available from the academic office. Students should review the revised dates.','Academic',false,admin],
    ['Hackathon Team Registration','Students interested in the inter-college hackathon can register in teams through the department coordinator.','Events',true,faculty[0]],
    ['Fee Payment Reminder','Students are requested to check their fee status and complete pending payments through the approved college process.','General',true,admin],
    ['Guest Lecture on Cloud Computing','A guest lecture covering cloud platforms and deployment practices will be held in the seminar hall.','Events',false,faculty[1]],
    ['Internal Practical Schedule','The department practical schedule will be shared by the respective subject faculty.','Examination',true,admin],
    ['Lost and Found Desk','Items found on campus can be collected from the student help desk after verification.','General',false,admin],
    ['Industrial Visit Registration','Interested students should submit their names to their department coordinator for the upcoming industrial visit.','Academic',false,faculty[2]],
    ['Cyber Security Awareness Session','Attend the awareness session on password safety, phishing and responsible use of campus systems.','Events',false,faculty[3]],
    ['Sports Ground Maintenance','The main sports ground will be temporarily unavailable during maintenance.','General',false,admin],
    ['Department Technical Seminar','The department seminar will include student presentations and an interactive question session.','Events',false,faculty[0]]
  ];
  for (const [title,description,category,isImportant,createdBy] of notices) {
    await Notice.updateOne({title,createdBy:createdBy._id},{$setOnInsert:{title,description,category,isImportant,isPublished:true,createdBy:createdBy._id}},{upsert:true});
  }

  const complaintSpecs = [
    ['Projector not working in Room 204','Classroom','The classroom projector does not turn on during lectures.','Academic Block, Room 204','In Progress',0,0],
    ['Wi-Fi connectivity issue','Internet/Wi-Fi','Unable to connect to the campus network from the laboratory.','IT Department Lab','Pending',1,null],
    ['Water cooler leakage','Water','Water is continuously leaking near the drinking water station.','Block B, Ground Floor','Assigned',2,1],
    ['Tube lights not working','Electricity','Several lights are not functioning in the evening.','Library, Reading Hall','Resolved',3,2],
    ['Lab computer not booting','Laboratory','One desktop system displays a boot error and cannot be used.','Computer Lab 1, PC 08','In Progress',4,0],
    ['Washroom cleanliness','Cleanliness','The washroom needs cleaning and regular maintenance.','Academic Block, First Floor','Pending',5,null],
    ['Library computer internet issue','Internet/Wi-Fi','The public access computer has no internet connection.','Central Library','Assigned',6,1],
    ['Broken classroom bench','Classroom','A bench is damaged and should be repaired for student safety.','Room 108','Resolved',7,2],
    ['Power socket damaged','Electricity','The power socket near the faculty desk is loose.','Block A, Room 305','Pending',8,null],
    ['Lab equipment assistance','Laboratory','The electronics lab equipment needs inspection before the practical session.','Electronics Lab','In Progress',9,3],
    ['Dustbin replacement required','Cleanliness','The corridor dustbin is damaged and needs replacement.','Main Academic Corridor','Rejected',10,2],
    ['Library study room booking display','Library','The room availability display is not updating correctly.','Central Library, Study Room','Pending',11,null],
    ['Classroom fan making noise','Classroom','The ceiling fan is making unusual noise during lectures.','Academic Block, Room 212','Pending',0,null],
    ['Water dispenser not cooling','Water','The dispenser provides water but the cooling function is not working.','Block C, First Floor','Assigned',1,0],
    ['Lab keyboard replacement','Laboratory','A keyboard has several non-functional keys and needs replacement.','Computer Lab 2, PC 14','In Progress',2,1],
    ['Corridor light flickering','Electricity','The corridor light flickers frequently and needs inspection.','Block A, Second Floor','Resolved',3,2],
    ['Classroom board cleaning','Cleanliness','The classroom board and front area need cleaning before the next lecture.','Room 116','Pending',4,null],
    ['Campus Wi-Fi weak signal','Internet/Wi-Fi','The wireless signal is weak near the seminar hall.','Seminar Hall','Assigned',5,3],
    ['Library chair repair','Library','A reading chair is loose and should be repaired.','Central Library, Reading Area','Pending',6,null],
    ['Electrical switchboard issue','Electricity','One switch on the classroom board is not working properly.','Block B, Room 109','In Progress',7,0],
    ['Laboratory mouse not working','Laboratory','The mouse connected to the workstation is not responding.','IT Lab, PC 21','Resolved',8,1],
    ['Wash basin tap leakage','Water','The tap continues to leak after being closed.','Block C, Ground Floor','Pending',9,null],
    ['Classroom door latch repair','Classroom','The classroom door latch is difficult to operate.','Room 302','Assigned',10,2],
    ['Dust accumulation in lab','Cleanliness','The laboratory workstations need dust cleaning.','Electronics Lab','In Progress',11,3],
    ['Projector remote missing','Classroom','The projector remote is not available in the classroom.','Room 205','Pending',0,null],
    ['Network port not active','Internet/Wi-Fi','The wired network port near the instructor desk is inactive.','IT Lab, Instructor Desk','Resolved',1,1],
    ['Broken library shelf edge','Library','A shelf edge is damaged and should be repaired.','Central Library, Shelf Section B','Pending',2,null],
    ['Drinking water station cleaning','Cleanliness','The drinking water station area requires cleaning.','Block A, Ground Floor','Assigned',3,2],
    ['Practical equipment inspection','Laboratory','The practical equipment should be checked before the next scheduled lab.','Physics Laboratory','In Progress',4,0]
  ];
  for (const [title,category,description,location,status,studentIndex,facultyIndex] of complaintSpecs) {
    const createdBy=students[studentIndex];
    const assignedTo=facultyIndex===null?null:faculty[facultyIndex];
    await Complaint.updateOne({title,createdBy:createdBy._id},{$setOnInsert:{
      title,category,description,location,createdBy:createdBy._id,assignedTo:assignedTo?._id||null,status,
      history:[{status:'Pending',note:'Complaint submitted by student',updatedBy:createdBy._id},
        ...(assignedTo?[{status:'Assigned',note:'Assigned to faculty for review',updatedBy:admin._id}]:[]),
        ...(['In Progress','Resolved'].includes(status)?[{status,note:status==='Resolved'?'Issue resolved and verified':'Inspection and repair work started',updatedBy:assignedTo._id}]:[])]
    }},{upsert:true});
  }

  const leaveSpecs = [
    [0,'2027-01-10','2027-01-11','Family function','Pending',null],
    [1,'2027-01-14','2027-01-14','Personal work','Approved',0],
    [2,'2027-01-18','2027-01-19','Medical appointment','Pending',null],
    [3,'2027-01-20','2027-01-21','Participation in university event','Approved',1],
    [4,'2027-01-22','2027-01-22','Family responsibility','Rejected',2],
    [5,'2027-01-25','2027-01-26','Travel to hometown','Pending',null],
    [6,'2027-01-28','2027-01-28','Document verification','Approved',3],
    [7,'2027-02-02','2027-02-03','Personal reason','Pending',null],
    [8,'2027-02-05','2027-02-05','Sports competition','Approved',0],
    [9,'2027-02-08','2027-02-09','Family function','Pending',null]
  ];
  for (const [i,startDate,endDate,reason,status,reviewerIndex] of leaveSpecs) {
    const createdBy=students[i];
    await LeaveRequest.updateOne({createdBy:createdBy._id,reason,startDate:new Date(startDate)},{$setOnInsert:{
      createdBy:createdBy._id,startDate:new Date(startDate),endDate:new Date(endDate),reason,status,
      reviewedBy:reviewerIndex===null?null:faculty[reviewerIndex]._id,
      remarks:status==='Approved'?'Approved by department faculty.':status==='Rejected'?'Please coordinate with your department office.':'',
      history:[{status,note:status==='Pending'?'Application submitted':'Application reviewed',updatedBy:reviewerIndex===null?createdBy._id:faculty[reviewerIndex]._id}]
    }},{upsert:true});
  }

  const documentSpecs = [
    [0,'Bonafide Certificate','Required for scholarship application','Pending',null],
    [1,'Character Certificate','Required for internship documentation','Approved',0],
    [2,'College ID Assistance','Replacement for damaged college identity card','Pending',null],
    [3,'Bonafide Certificate','Required for bank account verification','Completed',1],
    [4,'Character Certificate','Required for an external application','Rejected',2],
    [5,'Bonafide Certificate','Required for education loan documentation','Pending',null],
    [6,'Other','Request for an official student status letter','Approved',3],
    [7,'College ID Assistance','Name correction assistance on college ID','Pending',null],
    [8,'Character Certificate','Required for internship joining','Completed',0],
    [9,'Bonafide Certificate','Required for a student scholarship','Pending',null]
  ];
  for (const [i,documentType,details,status,reviewerIndex] of documentSpecs) {
    const createdBy=students[i];
    await DocumentRequest.updateOne({createdBy:createdBy._id,documentType,details},{$setOnInsert:{
      createdBy:createdBy._id,documentType,details,status,
      reviewedBy:reviewerIndex===null?null:admin._id,
      remarks:status==='Approved'?'Request approved.':status==='Completed'?'Document is ready for collection.':status==='Rejected'?'Please contact the student section for clarification.':'',
      history:[{status,note:status==='Pending'?'Request submitted':'Request reviewed',updatedBy:reviewerIndex===null?createdBy._id:admin._id}]
    }},{upsert:true});
  }

  const counts = await Promise.all([User.countDocuments(),Notice.countDocuments(),Complaint.countDocuments(),LeaveRequest.countDocuments(),DocumentRequest.countDocuments()]);
  console.log('CampusFlow demo data is ready (existing records were preserved).');
  console.log({users:counts[0],notices:counts[1],complaints:counts[2],leaveRequests:counts[3],documentRequests:counts[4]});
  console.log('Demo accounts: admin@campusflow.demo / Admin@123; faculty1@campusflow.demo / Faculty@123; student1@campusflow.demo / Student@123');
} finally {
  await mongoose.disconnect();
}
