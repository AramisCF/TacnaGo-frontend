import test from "node:test";
import assert from "node:assert/strict";
import {mockApi as api} from "../src/services/mockData.js";

test("Reportes privados, duplicados, edición, aprobación y borrado",async()=>{
  const v=await api.saveReview("3",{rating:3,comment:"Primera versión"},"u3");
  await assert.rejects(api.reportReview(v.id,"Publicidad","u3"));
  await api.reportReview(v.id,"Publicidad","u1");
  await api.reportReview(v.id,"Duplicado","u2");
  await api.saveReview("3",{rating:4,comment:"Editada"},"u3");
  const pending=(await api.overview("admin")).reviews.filter(item=>item.id===v.id);
  assert.equal(pending.length,1);assert.equal(pending[0].report.reason,"Publicidad");
  assert.equal(pending[0].report.reporterId,"u1");
  const publicReview=(await api.getReviews("3")).find(item=>item.id===v.id);
  assert.equal(publicReview.status,"reported");assert(!("report" in publicReview));
  await assert.rejects(api.moderate("reviews",v.id,"approve","u2"));
  await api.moderate("reviews",v.id,"approve","admin");
  await assert.rejects(api.moderate("reviews",v.id,"delete","admin"));
  await api.reportReview(v.id,"Revisión de contenido","u2");
  await api.moderate("reviews",v.id,"delete","admin");
  assert(!(await api.getReviews("3")).some(item=>item.id===v.id));
});
test("Alta y cierre de incidencias vinculadas a la publicación",async()=>{
  await assert.rejects(api.createIncident({routeId:"1",description:" "},"u1"));
  const incident=await api.createIncident({routeId:"1",description:"Revisar parada"},"u1");
  assert.equal(incident.status,"abierta");
  await api.moderate("incidents",incident.id,"en atención","admin");
  await api.moderate("incidents",incident.id,"cerrada","admin");
  await assert.rejects(api.moderate("incidents",incident.id,"en atención","admin"));
  assert.equal((await api.overview("admin")).incidents.find(i=>i.id===incident.id).status,"cerrada");
});
