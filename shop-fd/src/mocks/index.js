async function enableMocking() {
  if (process.env.NODE_ENV !== "development") return;
  if (!location.search.includes("mock=true")) return;

  const { worker } = await import("./browser");
  return worker.start({
    onUnhandledRequest: "bypass",
  });
}

export { enableMocking };
