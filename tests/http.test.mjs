import test from "node:test";
import assert from "node:assert/strict";
import {createApiClient} from "../src/services/apiClient.js";
test("Contrato HTTP, JWT y cuerpo JSON",async()=>{
  let captured;
  const client=createApiClient({base:"https://api.example.test/",transport:async(url,options)=>{
    captured={url,...options};return Response.json({id:"r1"});
  }});
  client.setToken("token-ficticio");
  assert.deepEqual(await client.request("/routes","POST",{title:"Centro"}),{id:"r1"});
  assert.equal(captured.url,"https://api.example.test/routes");
  assert.equal(captured.headers.Authorization,"Bearer token-ficticio");assert.equal(captured.method,"POST");
  assert.deepEqual(JSON.parse(captured.body),{title:"Centro"});
});
test("401 expira una vez, 403, 422, JSON inválido, desconexión y 204",async()=>{
  let count=0, response;
  const client=createApiClient({base:"/api",onExpired:()=>count++,transport:async()=>response.clone()});
  client.setToken("vencido");response=new Response(null,{status:401});
  await assert.rejects(client.request("/me"),/vencido/);assert.equal(count,1);
  await assert.rejects(client.request("/me"));assert.equal(count,1);
  response=new Response(null,{status:403});await assert.rejects(client.request("/admin"),/denegado/);
  response=Response.json({detail:[{msg:"Falta el nombre"}]},{status:422});await assert.rejects(client.request("/me"),/Falta el nombre/);
  response=new Response("<html>Error</html>",{status:500});await assert.rejects(client.request("/me"),/inválida/);
  response=new Response(null,{status:204});assert.equal(await client.request("/me","DELETE"),null);
  const offline=createApiClient({base:"/api",transport:async()=>{throw Error("offline");}});
  await assert.rejects(offline.request("/me"),/Sin conexión/);
  await assert.rejects(createApiClient({}).request("/me"),/VITE_API_BASE_URL/);
});
