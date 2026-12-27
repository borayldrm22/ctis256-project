import { pool } from "../dbpool.js";

export async function getProgramSettings() {
  const [settingsRows] = await pool.query(
    "SELECT * FROM programSettings WHERE settingsId = 1",
  );
  return settingsRows[0];
}
export function deadlinePassed(programSettings) {
  return (
    Date.now() >
    new Date(
      programSettings.applicationDeadline.replace(" ", "T") + "Z",
    ).getTime()
  );
}
export function requireEditable(programSettings, checkDeadline = false) {
  if (programSettings.matchingFinalized)
    throw new Error(
      "Results are finalized. The administrator must reopen matching before changes.",
    );
  if (checkDeadline && deadlinePassed(programSettings))
    throw new Error("The application deadline has passed.");
}
export async function getDepartments(database = pool) {
  const [departmentRows] = await database.query(
    "SELECT * FROM departments ORDER BY departmentName",
  );
  return departmentRows;
}
export async function getSectors(database = pool) {
  const [sectorRows] = await database.query(
    "SELECT * FROM sectors ORDER BY sectorName",
  );
  return sectorRows;
}
export function getSelectedNumbers(fieldValue) {
  if (!fieldValue) return [];
  let selectedValues = fieldValue;
  if (!Array.isArray(selectedValues)) selectedValues = [fieldValue];
  const selectedIds = [];
  for (const selectedValue of selectedValues) {
    const selectedId = Number(selectedValue);
    if (!selectedIds.includes(selectedId)) selectedIds.push(selectedId);
  }
  return selectedIds;
}
export function checkSelectedIds(selectedIds, availableRows, keyName) {
  for (const selectedId of selectedIds) {
    const selectedRecord = availableRows.find(
      (availableRow) => availableRow[keyName] === selectedId,
    );
    if (!selectedRecord) return false;
  }
  return true;
}
