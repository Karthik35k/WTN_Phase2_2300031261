/**
 * Automated End-to-End Verification Script
 * Executes the complete 13-step Case Study: "2BHK Apartment in Vijayawada"
 * plus Admin overview & SearchService filter checks against the live API Gateway.
 */
const axios = require('axios');

const API = process.env.API_URL || 'http://127.0.0.1:5000/api';

const assert = (cond, msg) => {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
  console.log(`  ✔ ${msg}`);
};

async function run() {
  console.log('\n=== Real Estate PMS — End-to-End Case Study Verification ===\n');

  // 0. Health check all 7 microservices
  console.log('Step 0: Checking API Gateway & all 7 microservices...');
  const health = await axios.get(`${API}/health`);
  assert(health.data.gateway === 'up', 'API Gateway is up');
  for (const [svc, info] of Object.entries(health.data.services)) {
    assert(info.status === 'up', `${svc} is up`);
  }

  // 1. Customer registers and logs in
  const uniqueEmail = `test.buyer.${Date.now()}@example.com`;
  console.log('\nStep 1: Customer Registration & Login...');
  const regRes = await axios.post(`${API}/auth/register`, {
    name: 'Vijayawada Buyer Test',
    email: uniqueEmail,
    password: 'Password@123',
    phone: '+91 90000 12345',
    role: 'customer',
  });
  assert(regRes.status === 201 && regRes.data.data.token, 'Customer registered & JWT issued');

  const loginRes = await axios.post(`${API}/auth/login`, {
    email: uniqueEmail,
    password: 'Password@123',
  });
  const customerToken = loginRes.data.data.token;
  const customerHeaders = { Authorization: `Bearer ${customerToken}` };
  assert(loginRes.data.data.user.role === 'customer', 'Customer logged in with role=customer');

  // 2-4. Search 2BHK Apartment in Vijayawada via SearchService
  console.log('\nSteps 2-4: Searching for 2BHK Apartments in Vijayawada...');
  const searchRes = await axios.get(`${API}/search`, {
    params: { city: 'Vijayawada', bhk: 2, propertyType: 'Apartment' },
  });
  assert(searchRes.data.data.length >= 2, `Found ${searchRes.data.data.length} matching 2BHK apartments in Vijayawada`);
  const target = searchRes.data.data[0];

  // 5. View complete property details
  console.log('\nStep 5: Viewing full property details...');
  const detailRes = await axios.get(`${API}/properties/${target._id}`);
  assert(detailRes.data.data.location.city === 'Vijayawada', `Loaded "${detailRes.data.data.title}"`);
  assert(detailRes.data.data.agentSnapshot?.email, `Agent contact info present: ${detailRes.data.data.agentSnapshot.email}`);
  assert(detailRes.data.data.location.coordinates?.lat, 'Map coordinates present');

  // 6-7. Customer submits enquiry
  console.log('\nSteps 6-7: Submitting property enquiry...');
  const enqRes = await axios.post(
    `${API}/enquiries`,
    {
      propertyId: target._id,
      customerName: 'Vijayawada Buyer Test',
      customerEmail: uniqueEmail,
      customerPhone: '+91 90000 12345',
      message: 'Hi, I am interested in this 2BHK apartment in Vijayawada. Is the price negotiable?',
    },
    { headers: customerHeaders }
  );
  assert(enqRes.status === 201 && enqRes.data.data.status === 'Pending', 'Enquiry saved with status Pending');

  // 8. Login as Agent and verify enquiry notification
  console.log('\nStep 8: Checking Agent notification for new enquiry...');
  const agentLogin = await axios.post(`${API}/auth/login`, {
    email: 'ramesh.agent@estatehub.com',
    password: 'Agent@123',
  });
  const agentHeaders = { Authorization: `Bearer ${agentLogin.data.data.token}` };
  const agentNotifs = await axios.get(`${API}/notifications`, { headers: agentHeaders });
  assert(
    agentNotifs.data.data.some((n) => n.type === 'enquiry' && n.message.includes('Vijayawada Buyer Test')),
    'Agent received in-app enquiry notification'
  );

  // 9-10. Customer schedules site visit & verify conflict prevention
  console.log('\nSteps 9-10: Scheduling site visit & checking conflict prevention...');
  const visitDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const slotsRes = await axios.get(`${API}/visits/available-slots`, {
    params: { propertyId: target._id, date: visitDate },
  });
  const firstOpen = slotsRes.data.data.slots.find((s) => s.available);
  assert(Boolean(firstOpen), `Found open time slot: ${visitDate} ${firstOpen.time}`);

  const visitRes = await axios.post(
    `${API}/visits`,
    {
      propertyId: target._id,
      visitDate,
      visitTime: firstOpen.time,
      notes: 'Visiting with family to check ventilation and parking.',
    },
    { headers: customerHeaders }
  );
  const visitId = visitRes.data.data._id;
  assert(visitRes.status === 201 && visitRes.data.data.status === 'Pending', 'Site visit request saved');

  // Attempt duplicate conflicting booking
  try {
    await axios.post(
      `${API}/visits`,
      { propertyId: target._id, visitDate, visitTime: firstOpen.time },
      { headers: customerHeaders }
    );
    throw new Error('Duplicate booking should have been rejected!');
  } catch (err) {
    assert(err.response?.status === 409, 'Conflict/duplicate booking properly blocked (HTTP 409)');
  }

  // 11. Agent approves site visit
  console.log('\nStep 11: Agent approving site visit...');
  const approveRes = await axios.patch(
    `${API}/visits/${visitId}/status`,
    { status: 'Approved', agentMessage: 'See you at the main gate!' },
    { headers: agentHeaders }
  );
  assert(approveRes.data.data.status === 'Approved', 'Agent approved the site visit');

  // 12. Customer receives confirmation notification
  console.log('\nStep 12: Checking Customer confirmation notification...');
  const custNotifs = await axios.get(`${API}/notifications`, { headers: customerHeaders });
  assert(
    custNotifs.data.data.some((n) => n.type === 'visit_approved'),
    'Customer received visit_approved confirmation notification'
  );

  // 13. Both customer & agent see confirmed visit
  console.log('\nStep 13: Confirming visit visible in both dashboards...');
  const custVisits = await axios.get(`${API}/visits/my`, { headers: customerHeaders });
  const agentVisits = await axios.get(`${API}/visits/my`, { headers: agentHeaders });
  assert(custVisits.data.data.some((v) => v._id === visitId && v.status === 'Approved'), 'Customer sees Approved visit');
  assert(agentVisits.data.data.some((v) => v._id === visitId && v.status === 'Approved'), 'Agent sees Approved visit');

  // Bonus: Admin Overview aggregation check
  console.log('\nBonus: Checking Admin Overview REST aggregation...');
  const adminLogin = await axios.post(`${API}/auth/login`, {
    email: 'admin@estatehub.com',
    password: 'Admin@123',
  });
  const overview = await axios.get(`${API}/admin/overview`, {
    headers: { Authorization: `Bearer ${adminLogin.data.data.token}` },
  });
  assert(overview.data.data.properties.totalProperties >= 10, 'Admin overview aggregates properties');
  assert(overview.data.data.users.totalCustomers >= 2, 'Admin overview aggregates users');
  assert(overview.data.data.enquiries.totalEnquiries >= 1, 'Admin overview aggregates enquiries');
  assert(overview.data.data.visits.totalVisits >= 1, 'Admin overview aggregates visits');

  console.log('\nALL CHECKS PASSED SUCCESSFULLY! Complete end-to-end workflow verified.\n');
}

run().catch((err) => {
  console.error('\nVERIFICATION FAILED:', err.response?.data || err.message);
  process.exit(1);
});
