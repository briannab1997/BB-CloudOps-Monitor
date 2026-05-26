const CloudOpsStore = (() => {
  const STORAGE_KEY = "cloudops_monitor_state";

  const seedState = {
    environment: "Production",
    services: [
      {
        id: "svc-api",
        name: "Customer API",
        owner: "Platform",
        status: "Healthy",
        uptime: 99.98,
        latency: 118,
        errorRate: 0.04,
        region: "us-east-1"
      },
      {
        id: "svc-checkout",
        name: "Checkout Service",
        owner: "Payments",
        status: "Degraded",
        uptime: 99.72,
        latency: 248,
        errorRate: 1.12,
        region: "us-east-1"
      },
      {
        id: "svc-auth",
        name: "Auth Gateway",
        owner: "Identity",
        status: "Healthy",
        uptime: 99.99,
        latency: 96,
        errorRate: 0.02,
        region: "us-west-2"
      },
      {
        id: "svc-worker",
        name: "Job Worker",
        owner: "Operations",
        status: "Healthy",
        uptime: 99.91,
        latency: 141,
        errorRate: 0.18,
        region: "us-east-2"
      }
    ],
    incidents: [
      {
        id: "INC-1042",
        serviceId: "svc-checkout",
        severity: "SEV-2",
        status: "Investigating",
        summary: "Elevated checkout latency affecting order confirmation.",
        openedAt: "2026-05-25 09:42",
        owner: "Payments"
      },
      {
        id: "INC-1039",
        serviceId: "svc-worker",
        severity: "SEV-3",
        status: "Monitoring",
        summary: "Delayed background jobs after scheduled maintenance.",
        openedAt: "2026-05-24 18:15",
        owner: "Operations"
      },
      {
        id: "INC-1034",
        serviceId: "svc-auth",
        severity: "SEV-2",
        status: "Resolved",
        summary: "Short-lived authentication error spike after deployment.",
        openedAt: "2026-05-23 11:08",
        owner: "Identity"
      }
    ],
    deployments: [
      {
        id: "DEP-881",
        serviceId: "svc-api",
        version: "v2.14.3",
        status: "Successful",
        deployedBy: "Release Bot",
        deployedAt: "2026-05-25 08:30",
        notes: "Added request tracing and retry metadata."
      },
      {
        id: "DEP-880",
        serviceId: "svc-checkout",
        version: "v4.9.1",
        status: "Monitoring",
        deployedBy: "Payments Team",
        deployedAt: "2026-05-24 16:45",
        notes: "Updated payment callback handling."
      },
      {
        id: "DEP-879",
        serviceId: "svc-worker",
        version: "v1.22.0",
        status: "Successful",
        deployedBy: "Ops Team",
        deployedAt: "2026-05-24 10:15",
        notes: "Improved queue retry visibility."
      }
    ],
    alerts: [
      { id: "ALR-1", name: "Error rate above 1%", target: "Checkout Service", threshold: "1% for 5 minutes", enabled: true },
      { id: "ALR-2", name: "Latency above 250ms", target: "Customer API", threshold: "p95 over 250ms", enabled: true },
      { id: "ALR-3", name: "Uptime below 99.9%", target: "Any production service", threshold: "rolling 24 hours", enabled: true },
      { id: "ALR-4", name: "Failed deployment", target: "Release pipeline", threshold: "any failed release", enabled: true }
    ],
    metrics: {
      uptimeTrend: [99.96, 99.97, 99.98, 99.98, 99.95, 99.96, 99.91, 99.88, 99.93, 99.95, 99.96, 99.97, 99.95, 99.94, 99.92, 99.91, 99.89, 99.9, 99.92, 99.93, 99.94, 99.95, 99.96, 99.97]
    },
    activity: [
      { time: "2026-05-25 09:42", message: "INC-1042 opened for Checkout Service" },
      { time: "2026-05-25 08:30", message: "DEP-881 deployed to Customer API" },
      { time: "2026-05-24 18:15", message: "INC-1039 moved to monitoring" }
    ]
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return clone(seedState);
    try {
      return JSON.parse(raw);
    } catch {
      return clone(seedState);
    }
  }

  function save(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function reset() {
    const fresh = clone(seedState);
    save(fresh);
    return fresh;
  }

  return {
    load,
    save,
    reset,
    seedState
  };
})();
