const MockCloudApi = (() => {
  let state = CloudOpsStore.load();

  function delay(value) {
    return new Promise(resolve => {
      setTimeout(() => resolve(JSON.parse(JSON.stringify(value))), 120);
    });
  }

  function save() {
    CloudOpsStore.save(state);
  }

  function serviceName(serviceId) {
    const service = state.services.find(item => item.id === serviceId);
    return service ? service.name : "Unknown Service";
  }

  function nextId(prefix, collection) {
    const max = collection.reduce((highest, item) => {
      const number = Number(item.id.replace(`${prefix}-`, ""));
      return Number.isNaN(number) ? highest : Math.max(highest, number);
    }, 1000);
    return `${prefix}-${max + 1}`;
  }

  function timestamp() {
    return new Date().toISOString().slice(0, 16).replace("T", " ");
  }

  function summary() {
    const openIncidents = state.incidents.filter(incident => incident.status !== "Resolved").length;
    const avgUptime = state.services.reduce((total, service) => total + service.uptime, 0) / state.services.length;
    const avgLatency = Math.round(state.services.reduce((total, service) => total + service.latency, 0) / state.services.length);
    const degraded = state.services.filter(service => service.status !== "Healthy").length;

    return {
      services: state.services.length,
      openIncidents,
      avgUptime: Number(avgUptime.toFixed(2)),
      avgLatency,
      degraded
    };
  }

  async function getState() {
    return delay(state);
  }

  async function getServices() {
    return delay(state.services);
  }

  async function getIncidents() {
    return delay(state.incidents);
  }

  async function getDeployments() {
    return delay(state.deployments);
  }

  async function getAlerts() {
    return delay(state.alerts);
  }

  async function getSummary() {
    return delay(summary());
  }

  async function createIncident({ serviceId, severity, summary: incidentSummary }) {
    const service = state.services.find(item => item.id === serviceId);
    const incident = {
      id: nextId("INC", state.incidents),
      serviceId,
      severity,
      status: "Investigating",
      summary: incidentSummary,
      openedAt: timestamp(),
      owner: service ? service.owner : "Operations"
    };

    state.incidents.unshift(incident);
    if (service && service.status === "Healthy") service.status = "Degraded";
    state.activity.unshift({ time: timestamp(), message: `${incident.id} opened for ${serviceName(serviceId)}` });
    save();
    return delay(incident);
  }

  async function updateIncidentStatus(incidentId, status) {
    const incident = state.incidents.find(item => item.id === incidentId);
    if (!incident) return delay(null);

    incident.status = status;
    state.activity.unshift({ time: timestamp(), message: `${incident.id} moved to ${status}` });

    if (status === "Resolved") {
      const service = state.services.find(item => item.id === incident.serviceId);
      const hasOpen = state.incidents.some(item => item.serviceId === incident.serviceId && item.status !== "Resolved" && item.id !== incidentId);
      if (service && !hasOpen) service.status = "Healthy";
    }

    save();
    return delay(incident);
  }

  async function setEnvironment(environment) {
    state.environment = environment;
    save();
    return delay({ environment });
  }

  function reset() {
    state = CloudOpsStore.reset();
    return getState();
  }

  return {
    getState,
    getServices,
    getIncidents,
    getDeployments,
    getAlerts,
    getSummary,
    createIncident,
    updateIncidentStatus,
    setEnvironment,
    reset
  };
})();
