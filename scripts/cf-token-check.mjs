// Diagnostic helper for the GitHub Actions deploy workflow.
// Prints only HTTP status codes and Cloudflare error codes/messages — never the token itself.
const token = process.env.CLOUDFLARE_API_TOKEN ?? '';
const accountId = 'b7f602b13674223d01d3c57a215fbf38';

console.log(`[cf-check] token present: ${token.length > 0}, length: ${token.length}`);

async function check(label, url) {
  try {
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    let body = null;
    try {
      body = await res.json();
    } catch {
      // non-JSON response
    }
    const errors = Array.isArray(body?.errors) && body.errors.length
      ? body.errors.map((e) => `${e.code}: ${e.message}`).join('; ')
      : 'none';
    console.log(`[cf-check] ${label}: HTTP ${res.status}, success=${body?.success}, errors=${errors}`);
    return body;
  } catch (error) {
    console.log(`[cf-check] ${label}: request failed (${error.message})`);
    return null;
  }
}

await check('token verify', 'https://api.cloudflare.com/client/v4/user/tokens/verify');

const accounts = await check('accounts list', 'https://api.cloudflare.com/client/v4/accounts?per_page=50');
const list = Array.isArray(accounts?.result) ? accounts.result : [];
console.log(`[cf-check] accounts visible: ${list.length}, target account visible: ${list.some((a) => a.id === accountId)}`);

await check('pages projects list', `https://api.cloudflare.com/client/v4/accounts/${accountId}/pages/projects?per_page=1`);
