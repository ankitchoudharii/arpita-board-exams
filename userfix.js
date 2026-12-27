// Wait for DOM to load, then ensure router runs
document.addEventListener('DOMContentLoaded', () => {
  // Force router to run and wait for home view
  router().then(() => {
    // Ensure home view is visible
    const app = document.getElementById('app');
    if (app && app.innerHTML.trim() === '') {
      // If app is empty, load home view manually
      viewHome().then().catch(e => console.error(e));
    }
  }).catch(e => console.error(e));
});
