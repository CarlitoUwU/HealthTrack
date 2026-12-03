//fuente:chatgpt
import { test } from "node:test";
import assert from "node:assert/strict";
import { createAppointmentSchema } from "../src/features/appointments/appointment.schema.ts";
const input={doctorName:"  Dra. Prueba  ",specialty:"Medicina general",appointmentType:"Consulta",date:"2090-01-10",time:"09:30",location:"Centro de salud",notes:""};
test("formulario válido recorta espacios y admite datos móviles",()=>{const result=createAppointmentSchema().parse(input);assert.equal(result.doctorName,"Dra. Prueba");});
test("formulario inválido rechaza fecha imposible y hora fuera de rango",()=>{for(const invalid of [{date:"2090-02-30"},{time:"25:00"},{doctorName:" "},{location:" "},{notes:"x".repeat(1001)}])assert.equal(createAppointmentSchema().safeParse({...input,...invalid}).success,false);});
test("editar notas de una cita antigua conserva fecha sin exigir reprogramación",()=>{const date="2020-01-01T09:30:41";assert.equal(createAppointmentSchema(date).safeParse({...input,date:"2020-01-01",time:"09:30"}).success,true);});
test("al reprogramar una cita antigua la nueva fecha debe ser futura",()=>{assert.equal(createAppointmentSchema("2020-01-01T09:30:00").safeParse({...input,date:"2020-01-02"}).success,false);});
