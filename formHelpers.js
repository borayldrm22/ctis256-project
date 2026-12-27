import {
  getSelectedNumbers,
  checkSelectedIds,
} from "../models/programModel.js";
export function friendlyError(operationError) {
  if (operationError.code === "ER_DUP_ENTRY")
    return "This email, student ID or name is already registered.";
  if (operationError.code === "ER_ROW_IS_REFERENCED_2")
    return "This department is used by a student and cannot be deleted. Update the student's department first.";
  if (operationError.code === "ER_NO_REFERENCED_ROW_2")
    return "A selected record no longer exists. Reload the page and try again.";
  if (operationError.code) {
    console.error(operationError);
    return "The change could not be saved. Please try again.";
  }
  return operationError.message;
}
export function checkPreferenceForm(
  form,
  errorList,
  sectors,
  departments,
  isStudent = false,
) {
  form.sectorIds = getSelectedNumbers(form.sectorIds);
  form.departmentIds = getSelectedNumbers(form.departmentIds);
  if (!checkSelectedIds(form.sectorIds, sectors, "sectorId"))
    errorList.sectorIds = { msg: "Choose existing sectors." };
  if (isStudent && (form.sectorIds.length < 1 || form.sectorIds.length > 5))
    errorList.sectorIds = {
      msg: "Choose between one and five preferred sectors.",
    };
  if (
    !isStudent &&
    !checkSelectedIds(form.departmentIds, departments, "departmentId")
  )
    errorList.departmentIds = { msg: "Choose existing departments." };
}
