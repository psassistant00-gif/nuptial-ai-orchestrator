
document.addEventListener("keydown", (e) => {
  if (e.key === "PrintScreen") {
    alert("Screenshot attempt detected. Logging and notifying admin...");
    fetch('/api/log-screenshot', { method: 'POST' }); // Trigger the backend log
  }
});
