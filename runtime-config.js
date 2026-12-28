// Client-side project identifiers only. Never include server keys or secrets.
window.ValuRuntime = Object.freeze({
  projectId: 944025,
  serverZone: 'US',
  apiKey: 'f2f86b59ba6606b4d93c80c2b1f65158',
  // The experiment uses this project's default client deployment.
  get deploymentKey() { return this.apiKey; },
  flagKey: 'payment-operation-unavailable-reduction'
});
