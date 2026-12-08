// Only for isolated QA. Start the local server with the same FROSTFLOW_DEMO_PASSWORD.
const demoPassword = process.env.FROSTFLOW_DEMO_PASSWORD || 'FrostFlow-isolated-QA';
async function submitDemoPassword(page, staff = false) {
  await page.locator(staff ? '#m-pass' : '#login-pass').fill(demoPassword);
  await page.locator(staff ? '#m-login-form button[type=submit]' : '#login-form button[type=submit]').click();
}
module.exports = {demoPassword, submitDemoPassword};
