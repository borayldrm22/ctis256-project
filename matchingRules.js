// These functions use ordinary arrays and loops, as in the product examples.
export function getMatchProblem(studentRecord, companyRecord) {
  if (
    !studentRecord.applicationSubmitted ||
    !studentRecord.cvFilename ||
    studentRecord.cgpa === null ||
    studentRecord.evaluationScore === null
  )
    return "The student needs a submitted application, CV, CGPA and evaluation score.";
  const sharedSector = studentRecord.sectorIds.some((sectorId) =>
    companyRecord.sectorIds.includes(sectorId),
  );
  if (!sharedSector)
    return "The student and company must share at least one sector.";
  if (Number(studentRecord.cgpa) < Number(companyRecord.minimumCgpa || 0))
    return "The student does not meet the minimum CGPA.";
  if (
    studentRecord.interviewLanguage !== "Both" &&
    companyRecord.interviewLanguage !== "Both" &&
    studentRecord.interviewLanguage !== companyRecord.interviewLanguage
  )
    return "Interview languages do not match.";
  return "";
}
export function generateRecommendations(studentRows, companyRows) {
  const suggestedMatches = [];
  for (const companyRecord of companyRows) {
    const eligibleStudents = studentRows.filter(
      (studentRecord) => !getMatchProblem(studentRecord, companyRecord),
    );
    function compareStudents(firstStudent, secondStudent) {
      const firstPreferred = companyRecord.departmentIds.includes(
        firstStudent.departmentId,
      );
      const secondPreferred = companyRecord.departmentIds.includes(
        secondStudent.departmentId,
      );
      if (firstPreferred && !secondPreferred) return -1;
      if (!firstPreferred && secondPreferred) return 1;
      const scoreDifference =
        Number(secondStudent.evaluationScore) -
        Number(firstStudent.evaluationScore);
      if (scoreDifference !== 0) return scoreDifference;
      return firstStudent.studentId - secondStudent.studentId;
    }
    eligibleStudents.sort(compareStudents);
    for (const studentRecord of eligibleStudents.slice(
      0,
      companyRecord.interviewQuota,
    )) {
      suggestedMatches.push({
        studentId: studentRecord.studentId,
        companyId: companyRecord.companyId,
      });
    }
  }
  return suggestedMatches;
}
