let appState = null;
let currentView = "overview";

const pageTitle = document.getElementById("page-title");
const toast = document.getElementById("toast");
const dialog = document.getElementById("incident-dialog");
const incidentForm = document.getElementById("incident-form");
const incidentSearch = document.getElementById("incident-search");
const incidentFilter = document.getElementById("incident-filter");
const apiSelect = document.getElementById("api-select");

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
}

function getService(serviceId) {
  return appState.services.find(service => service.id === serviceId);
}

function statusClass(value) {
  return `status-${value.toLowerCase().replaceAll(" ", "-")}`;
}

function severityClass(value) {
  return value.toLowerCase();
}

function setView(view) {
  currentView = view;
  document.querySelectorAll(".view").forEach(section => section.classList.remove("active"));
  document.getElementById(`view-${view}`).classList.add("active");
  document.querySelectorAll(".nav-item").forEach(button => {
    button.classList.toggle("active", button.dataset.view === view);
  });
  pageTitle.textContent = {
    overview: "Overview",
    incidents: "Incidents",
    deployments: "Deployments",
    api: "Mock API"
  }[view];
}

async function setEnvironment(environment) {
  await MockCloudApi.setEnvironment(environment);
  appState = await MockCloudApi.getState();
  render();
  showToast(`${environment} environment selected`);
}

async function refreshState() {
  appState = await MockCloudApi.getState();
  render();
}

function renderMetrics() {
  const openIncidents = appState.incidents.filter(incident => incident.status !== "Resolved").length;
  const avgUptime = appState.services.reduce((total, service) => total + service.uptime, 0) / appState.services.length;
  const avgLatency = Math.round(appState.services.reduce((total, service) => total + service.latency, 0) / appState.services.length);
  const deployments = appState.deployments.length;

  document.getElementById("metrics-grid").innerHTML = [
    ["Open Incidents", openIncidents],
    ["Avg Uptime", `${avgUptime.toFixed(2)}%`],
    ["Avg Latency", `${avgLatency}ms`],
    ["Deployments", deployments]
  ].map(([label, value]) => `
    <article class="metric">
      <span>${label}</span>
      <strong>${value}</strong>
    </article>
  `).join("");
}

function renderServices() {
  document.getElementById("service-grid").innerHTML = appState.services.map(service => `
    <article class="service-card">
      <div class="service-head">
        <div>
          <h4>${service.name}</h4>
          <p>${service.owner} · ${service.region}</p>
        </div>
        <span class="status-pill ${statusClass(service.status)}">${service.status}</span>
      </div>
      <div class="service-metrics">
        <div class="mini-metric"><span>Uptime</span><strong>${service.uptime}%</strong></div>
        <div class="mini-metric"><span>Latency</span><strong>${service.latency}ms</strong></div>
        <div class="mini-metric"><span>Error Rate</span><strong>${service.errorRate}%</strong></div>
      </div>
    </article>
  `).join("");
}

function renderAlerts() {
  document.getElementById("alert-list").innerHTML = appState.alerts.map(alert => `
    <article class="alert-item">
      <h4>${alert.name}</h4>
      <p>${alert.target}</p>
      <div class="incident-meta">
        <span class="chip">${alert.threshold}</span>
        <span class="chip">${alert.enabled ? "Enabled" : "Disabled"}</span>
      </div>
    </article>
  `).join("");
}

function filteredIncidents() {
  const query = incidentSearch.value.trim().toLowerCase();
  const status = incidentFilter.value;

  return appState.incidents.filter(incident => {
    const service = getService(incident.serviceId);
    const text = `${incident.id} ${service.name} ${incident.summary} ${incident.owner} ${incident.severity}`.toLowerCase();
    const matchesQuery = !query || text.includes(query);
    const matchesStatus = status === "All" || incident.status === status;
    return matchesQuery && matchesStatus;
  });
}

function renderIncidents() {
  const incidents = filteredIncidents();
  document.getElementById("incident-list").innerHTML = incidents.length ? incidents.map(incident => {
    const service = getService(incident.serviceId);
    const canResolve = incident.status !== "Resolved";
    return `
      <article class="incident-card">
        <div>
          <h4>${incident.id} · ${service.name}</h4>
          <p>${incident.summary}</p>
          <div class="incident-meta">
            <span class="severity-pill ${severityClass(incident.severity)}">${incident.severity}</span>
            <span class="status-pill ${statusClass(incident.status)}">${incident.status}</span>
            <span class="chip">Owner: ${incident.owner}</span>
            <span class="chip">Opened: ${incident.openedAt}</span>
          </div>
        </div>
        <div class="incident-actions">
          <button class="action-btn" data-status="Monitoring" data-incident="${incident.id}" ${canResolve ? "" : "disabled"}>Monitor</button>
          <button class="action-btn" data-status="Resolved" data-incident="${incident.id}" ${canResolve ? "" : "disabled"}>Resolve</button>
        </div>
      </article>
    `;
  }).join("") : `<p>No incidents match the current filters.</p>`;
}

function renderDeployments() {
  document.getElementById("deployment-list").innerHTML = appState.deployments.map(deploy => {
    const service = getService(deploy.serviceId);
    return `
      <article class="deployment-item">
        <h4>${deploy.id} · ${service.name} · ${deploy.version}</h4>
        <p>${deploy.notes}</p>
        <div class="deployment-meta">
          <span class="chip">${deploy.status}</span>
          <span class="chip">${deploy.deployedBy}</span>
          <span class="chip">${deploy.deployedAt}</span>
        </div>
      </article>
    `;
  }).join("");
}

function renderIncidentServiceOptions() {
  document.getElementById("incident-service").innerHTML = appState.services.map(service => `
    <option value="${service.id}">${service.name}</option>
  `).join("");
}

async function renderApiOutput() {
  const endpoint = apiSelect.value;
  const response = {
    services: () => MockCloudApi.getServices(),
    incidents: () => MockCloudApi.getIncidents(),
    deployments: () => MockCloudApi.getDeployments(),
    alerts: () => MockCloudApi.getAlerts(),
    summary: () => MockCloudApi.getSummary()
  }[endpoint];

  const data = await response();
  document.getElementById("api-output").textContent = JSON.stringify({
    ok: true,
    endpoint: `/api/${endpoint}`,
    environment: appState.environment,
    data
  }, null, 2);
}

async function render() {
  document.querySelectorAll(".env-btn").forEach(button => {
    button.classList.toggle("active", button.dataset.env === appState.environment);
  });

  renderMetrics();
  renderServices();
  renderAlerts();
  renderIncidents();
  renderDeployments();
  renderIncidentServiceOptions();
  CloudCharts.renderUptimeChart(document.getElementById("uptime-chart"), appState.metrics.uptimeTrend);
  await renderApiOutput();
}

async function createIncident(event) {
  event.preventDefault();
  await MockCloudApi.createIncident({
    serviceId: document.getElementById("incident-service").value,
    severity: document.getElementById("incident-severity").value,
    summary: document.getElementById("incident-summary").value.trim()
  });
  incidentForm.reset();
  dialog.close();
  appState = await MockCloudApi.getState();
  render();
  showToast("Incident created");
}

async function updateIncident(event) {
  const button = event.target.closest("button[data-incident]");
  if (!button || button.disabled) return;
  await MockCloudApi.updateIncidentStatus(button.dataset.incident, button.dataset.status);
  appState = await MockCloudApi.getState();
  render();
  showToast(`Incident moved to ${button.dataset.status}`);
}

async function resetDemo() {
  appState = await MockCloudApi.reset();
  render();
  showToast("Demo data reset");
}

document.querySelectorAll(".nav-item").forEach(button => {
  button.addEventListener("click", () => setView(button.dataset.view));
});

document.querySelectorAll(".env-btn").forEach(button => {
  button.addEventListener("click", () => setEnvironment(button.dataset.env));
});

document.getElementById("btn-create-incident").addEventListener("click", () => dialog.showModal());
document.getElementById("btn-reset").addEventListener("click", resetDemo);
incidentForm.addEventListener("submit", createIncident);
document.getElementById("incident-list").addEventListener("click", updateIncident);
incidentSearch.addEventListener("input", renderIncidents);
incidentFilter.addEventListener("change", renderIncidents);
apiSelect.addEventListener("change", renderApiOutput);

setView(currentView);
refreshState();
