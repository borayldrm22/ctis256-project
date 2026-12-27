// Prepare report numbers here so the EJS pages only display them.
export function getSummary(studentRows, companyRows, matchRows) {
  const matchedStudentIds = [];
  for (const matchRecord of matchRows) {
    if (!matchedStudentIds.includes(matchRecord.studentId))
      matchedStudentIds.push(matchRecord.studentId);
  }
  let submittedCount = 0;
  let evaluatedCount = 0;
  let unmatchedCount = 0;
  for (const studentRecord of studentRows) {
    if (studentRecord.applicationSubmitted) {
      submittedCount++;
      if (studentRecord.evaluationScore !== null) evaluatedCount++;
      if (!matchedStudentIds.includes(studentRecord.studentId))
        unmatchedCount++;
    }
  }
  let totalQuota = 0;
  for (const companyRecord of companyRows)
    totalQuota += companyRecord.interviewQuota;
  return {
    submittedCount,
    evaluatedCount,
    unmatchedCount,
    totalQuota,
    matchedCount: matchedStudentIds.length,
    interviewCount: matchRows.length,
    remainingQuota: totalQuota - matchRows.length,
  };
}

export function addCompanyCounts(companyRows, matchRows) {
  for (const companyRecord of companyRows) {
    companyRecord.assignedCount = 0;
    for (const matchRecord of matchRows) {
      if (matchRecord.companyId === companyRecord.companyId)
        companyRecord.assignedCount++;
    }
    companyRecord.remainingQuota =
      companyRecord.interviewQuota - companyRecord.assignedCount;
  }
}

export function getDepartmentStatistics(departments, studentRows, matchRows) {
  const departmentStatistics = [];
  for (const departmentRecord of departments) {
    let studentCount = 0;
    let submittedCount = 0;
    let matchedCount = 0;
    for (const studentRecord of studentRows) {
      if (studentRecord.departmentId === departmentRecord.departmentId) {
        studentCount++;
        if (studentRecord.applicationSubmitted) submittedCount++;
        const studentMatch = matchRows.find(
          (matchRecord) => matchRecord.studentId === studentRecord.studentId,
        );
        if (studentMatch) matchedCount++;
      }
    }
    departmentStatistics.push({
      departmentName: departmentRecord.departmentName,
      studentCount,
      submittedCount,
      matchedCount,
    });
  }
  return departmentStatistics;
}

export function getSectorStatistics(
  sectors,
  studentRows,
  companyRows,
  matchRows,
) {
  const sectorStatistics = [];
  for (const sectorRecord of sectors) {
    let studentCount = 0;
    let companyCount = 0;
    let matchedCount = 0;
    for (const studentRecord of studentRows) {
      if (studentRecord.sectorIds.includes(sectorRecord.sectorId)) {
        studentCount++;
        if (
          matchRows.some(
            (matchRecord) => matchRecord.studentId === studentRecord.studentId,
          )
        )
          matchedCount++;
      }
    }
    for (const companyRecord of companyRows) {
      if (companyRecord.sectorIds.includes(sectorRecord.sectorId))
        companyCount++;
    }
    sectorStatistics.push({
      sectorName: sectorRecord.sectorName,
      studentCount,
      companyCount,
      matchedCount,
    });
  }
  return sectorStatistics;
}
