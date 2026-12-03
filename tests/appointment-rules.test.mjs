//fuente:chatgpt
import { test } from "node:test";
import assert from "node:assert/strict";
import { isCalendarDate, parseAppointments, filterAppointments, summarizeAppointments, inPeriod } from "../src/features/appointments/appointment.rules.ts";
const now = new Date(2026, 11, 2, 12);
const make = (id, day, status = "pending") => ({ id, doctorName: "Dra. Ríos", specialty: "Cardiología", appointmentType: "Consulta", location: "Clínica Central", notes: "Llevar análisis", date: new Date(2026, 11, day, 9).toISOString(), status, createdAt: now.toISOString(), updatedAt: now.toISOString() });
test("rechaza fechas inexistentes y admite años bisiestos", () => {
  for (const value of ["2026-02-29", "2026-04-31", "2026-13-01", "2026-00-10", "2026-12-00", "2026-2-03"]) assert.equal(isCalendarDate(value), false, value);
  assert.equal(isCalendarDate("2028-02-29"), true);
  assert.equal(isCalendarDate("2026-12-31"), true);
});
test("recupera registros válidos, incluida una agenda vacía", () => {
  const items = [make("1", 2)];
  assert.deepEqual(parseAppointments(JSON.stringify(items)), items);
  assert.deepEqual(parseAppointments("[]"), []);
});
test("rechaza datos corruptos antes de entregarlos a la interfaz", () => {
  for (const items of [{}, [null], [{ ...make("1", 2), status: "unknown" }], [{ ...make("1", 2), date: "invalid" }], [{ ...make("1", 2), notes: 123 }], [make("1", 2), make("1", 3)]]) assert.throws(() => parseAppointments(JSON.stringify(items)));
  assert.throws(() => parseAppointments("{"));
});
test("busca sin tildes, combina palabras y no modifica la lista original", () => {
  const items = [make("2", 4), make("1", 2)];
  assert.deepEqual(filterAppointments(items, { query: "  RIOS analisis central  " }).map(item => item.id), ["1", "2"]);
  assert.equal(items[0].id, "2");
  assert.equal(filterAppointments(items, { query: "inexistente" }).length, 0);
});
test("combina estado, especialidad, período y orden", () => {
  const items = [make("1", 2), make("2", 3, "completed"), make("3", 20)];
  assert.deepEqual(filterAppointments(items, { status: "pending", specialty: "Cardiología", period: "week", descending: true }, now).map(item => item.id), ["1"]);
  assert.deepEqual(filterAppointments(items, { status: "overdue" }, now).map(item => item.id), ["1"]);
});
test("el resumen incluye vencidas en pendientes y respeta el mes", () => {
  const items = [make("1", 1), make("2", 4), make("3", 3, "completed"), make("4", 5, "cancelled"), make("5", 40)];
  assert.deepEqual(summarizeAppointments(items, "month", now), { pending: 2, completed: 1, cancelled: 1, overdue: 1 });
});
test("la semana empieza el lunes y excluye el lunes siguiente", () => {
  assert.equal(inPeriod(new Date(2026, 10, 30, 0).toISOString(), "week", now), true);
  assert.equal(inPeriod(new Date(2026, 11, 7, 0).toISOString(), "week", now), false);
});
