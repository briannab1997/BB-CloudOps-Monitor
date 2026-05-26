const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const storage = new Map();

const context = {
  console,
  setTimeout: callback => callback(),
  localStorage: {
    getItem: key => storage.get(key) || null,
    setItem: (key, value) => storage.set(key, value)
  }
};

vm.createContext(context);

const source = [
  fs.readFileSync(path.join(__dirname, "..", "js", "store.js"), "utf8"),
  fs.readFileSync(path.join(__dirname, "..", "js", "mockApi.js"), "utf8"),
  "this.CloudOpsStore = CloudOpsStore;",
  "this.MockCloudApi = MockCloudApi;"
].join("\n");

vm.runInContext(source, context);

(async () => {
  const api = context.MockCloudApi;

  const services = await api.getServices();
  assert.equal(services.length, 4, "seed data should include four services");
  assert.ok(services.every(service => service.uptime >= 99), "services should include realistic uptime values");

  const summary = await api.getSummary();
  assert.equal(summary.services, 4, "summary should include service count");
  assert.equal(summary.openIncidents, 2, "summary should count unresolved incidents");

  const created = await api.createIncident({
    serviceId: "svc-api",
    severity: "SEV-3",
    summary: "Test incident for API validation."
  });

  assert.match(created.id, /^INC-\d+$/, "created incidents should get an INC id");
  assert.equal(created.status, "Investigating", "new incidents should start in investigating state");

  const afterCreate = await api.getSummary();
  assert.equal(afterCreate.openIncidents, 3, "creating an incident should increase open incident count");

  const resolved = await api.updateIncidentStatus(created.id, "Resolved");
  assert.equal(resolved.status, "Resolved", "incident status should update");

  const afterResolve = await api.getSummary();
  assert.equal(afterResolve.openIncidents, 2, "resolving an incident should decrease open incident count");

  const env = await api.setEnvironment("Staging");
  assert.equal(env.environment, "Staging", "environment should update through the mock API");

  console.log("All CloudOps Monitor tests passed.");
})();
