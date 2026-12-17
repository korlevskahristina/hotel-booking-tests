/** Environment settings; defaults are the public demo systems and their published demo logins. */
export const env = {
  apiUrl: process.env.API_URL ?? 'https://restful-booker.herokuapp.com',
  apiUser: process.env.API_USERNAME ?? 'admin',
  apiPassword: process.env.API_PASSWORD ?? 'password123',
  webUrl: process.env.WEB_URL ?? 'https://automationintesting.online',
  webAdminUser: process.env.WEB_ADMIN_USERNAME ?? 'admin',
  webAdminPassword: process.env.WEB_ADMIN_PASSWORD ?? 'password',
};
