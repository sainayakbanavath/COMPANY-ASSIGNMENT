const authPanel = document.getElementById('authPanel');
const meetingApp = document.getElementById('meetingApp');
const loginButton = document.getElementById('loginButton');
const registerButton = document.getElementById('registerButton');
const logoutButton = document.getElementById('logoutButton');
const authEmail = document.getElementById('authEmail');
const authPassword = document.getElementById('authPassword');
const authMessage = document.getElementById('authMessage');
const accountEmail = document.getElementById('accountEmail');
const totalCostEl = document.getElementById('totalCost');
const meetingHeadcount = document.getElementById('meetingHeadcount');
const meetingMinutes = document.getElementById('meetingMinutes');
const agendaInput = document.getElementById('agendaInput');
const meetingType = document.getElementById('meetingType');
const expectedOutcome = document.getElementById('expectedOutcome');
const actualOutcome = document.getElementById('actualOutcome');
const reviewNotes = document.getElementById('reviewNotes');
const recommendationText = document.getElementById('recommendationText');
const postRecommendationText = document.getElementById('postRecommendationText');
const personName = document.getElementById('personName');
const personRate = document.getElementById('personRate');
const addPersonButton = document.getElementById('addPersonButton');
const peopleBody = document.getElementById('peopleBody');
const saveMeetingButton = document.getElementById('saveMeetingButton');
const savedMeetings = document.getElementById('savedMeetings');
const historyPanel = document.getElementById('savedMeetings');

let people = [];
let userToken = null;
let userEmailValue = null;

function fetchJson(url, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (userToken) {
    headers.Authorization = `Bearer ${userToken}`;
  }

  return fetch(url, { ...options, headers })
    .then(async (response) => {
      const contentType = response.headers.get('content-type') || '';
      const body = contentType.includes('application/json') ? await response.json() : null;
      if (!response.ok) {
        const message = body?.message || response.statusText || 'Request failed';
        throw new Error(message);
      }
      return body;
    });
}

function setAuthState(token, email) {
  userToken = token;
  userEmailValue = email;
  if (token) {
    localStorage.setItem('meetingAppToken', token);
    localStorage.setItem('meetingAppEmail', email);
    authPanel.classList.add('hidden');
    meetingApp.classList.remove('hidden');
    logoutButton.classList.remove('hidden');
    accountEmail.textContent = email;
    authMessage.textContent = 'You are signed in. Save meetings to your account history.';
    loadSavedMeetings();
  } else {
    localStorage.removeItem('meetingAppToken');
    localStorage.removeItem('meetingAppEmail');
    authPanel.classList.remove('hidden');
    meetingApp.classList.add('hidden');
    logoutButton.classList.add('hidden');
    accountEmail.textContent = 'guest';
    authMessage.textContent = 'Your meeting history is saved to your account.';
  }
}

function loadAuthState() {
  const token = localStorage.getItem('meetingAppToken');
  const email = localStorage.getItem('meetingAppEmail');
  if (token && email) {
    setAuthState(token, email);
  } else {
    setAuthState(null, null);
  }
}

function showAuthError(message) {
  authMessage.textContent = message;
  authMessage.style.color = '#b91c1c';
}

function clearAuthMessage() {
  authMessage.textContent = 'Your meeting history is saved to your account.';
  authMessage.style.color = '';
}

function addPerson() {
  const name = personName.value.trim();
  const rate = Number(personRate.value.trim());

  if (!name || Number.isNaN(rate) || rate < 0) {
    alert('Please enter a valid attendee name and hourly rate.');
    return;
  }

  people.push({ name, rate });
  personName.value = '';
  personRate.value = '';
  renderPeople();
  updateTotals();
}

function removePerson(index) {
  people.splice(index, 1);
  renderPeople();
  updateTotals();
}

function renderPeople() {
  peopleBody.innerHTML = '';
  if (people.length === 0) {
    peopleBody.innerHTML = '<tr><td colspan="4">Add at least one attendee to calculate meeting cost.</td></tr>';
    return;
  }

  people.forEach((person, index) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${person.name}</td>
      <td>$${person.rate.toFixed(0)}</td>
      <td>$${calculatePersonCost(person).toFixed(2)}</td>
      <td><button type="button" class="secondary secondary-outline" data-index="${index}">Remove</button></td>
    `;
    const button = row.querySelector('button');
    button.addEventListener('click', () => removePerson(index));
    peopleBody.appendChild(row);
  });
}

function calculatePersonCost(person) {
  const minutes = Number(meetingMinutes.value) || 0;
  return (person.rate * minutes) / 60;
}

function calculateTotal() {
  const minutes = Number(meetingMinutes.value) || 0;
  return people.reduce((sum, person) => sum + calculatePersonCost(person), 0);
}

function updateTotals() {
  const minutes = Number(meetingMinutes.value) || 0;
  const total = calculateTotal();
  totalCostEl.textContent = `$${total.toFixed(2)}`;
  meetingHeadcount.textContent = `${people.length} ${people.length === 1 ? 'person' : 'people'} · ${minutes} min`;
  updateRecommendation();
}

function updateRecommendation() {
  const agenda = agendaInput.value.trim();
  const type = meetingType.value;
  let recommendation = 'Add attendees and an agenda to get a recommendation.';

  if (people.length > 0 && agenda) {
    if (type === 'status' && people.length > 3) {
      recommendation = 'This may be too many people for a status update. Consider sharing a short summary instead.';
    } else if (type === 'planning' && people.length >= 3) {
      recommendation = 'Good choice to include multiple stakeholders for planning. Keep the agenda focused.';
    } else if (type === 'decision' && people.length >= 3) {
      recommendation = 'This looks like a strong decision meeting. Confirm that all key approvers are present.';
    } else {
      recommendation = 'This meeting is reasonable if the agenda is clear and attendees are aligned on purpose.';
    }
  }

  recommendationText.textContent = recommendation;
}

function updatePostRecommendation() {
  const outcome = actualOutcome.value;
  let text = 'After the meeting, select the actual outcome to see whether the session was worth it.';

  if (outcome === 'decision') {
    text = 'If the meeting delivered a decision, the cost was likely justified when the decision moves work forward.';
  } else if (outcome === 'action') {
    text = 'A clear action plan is a strong sign the meeting created valuable momentum.';
  } else if (outcome === 'direction') {
    text = 'Clarifying direction can be worth the investment if it removes confusion and enables progress.';
  } else if (outcome === 'status') {
    text = 'A status update may be worth it for large or complex teams, but consider whether a written summary would suffice.';
  } else if (outcome === 'none') {
    text = 'No concrete outcome usually means the meeting cost was high compared to the value delivered.';
  }

  postRecommendationText.textContent = text;
}

function resetForm() {
  meetingMinutes.value = '30';
  agendaInput.value = '';
  meetingType.value = 'decision';
  expectedOutcome.value = '';
  actualOutcome.value = '';
  reviewNotes.value = '';
  people = [];
  renderPeople();
  updateTotals();
}

function getMeetingPayload() {
  return {
    name: agendaInput.value.trim() || `${meetingType.value} meeting`,
    agenda: agendaInput.value.trim(),
    meetingType: meetingType.value,
    expectedOutcome: expectedOutcome.value.trim(),
    actualOutcome: actualOutcome.value,
    reviewNotes: reviewNotes.value.trim(),
    minutes: Number(meetingMinutes.value) || 0,
    cost: Number(calculateTotal().toFixed(2)),
    attendeeNames: people.map((person) => person.name),
  };
}

function renderSavedMeetings(meetings) {
  if (!meetings || meetings.length === 0) {
    savedMeetings.innerHTML = '<p>No saved meetings yet.</p>';
    return;
  }

  savedMeetings.innerHTML = meetings
    .map((meeting) => {
      const savedDate = new Date(meeting.savedAt).toLocaleString();
      return `
        <article class="meeting-card">
          <strong>${meeting.name || meeting.agenda || 'Meeting'}</strong>
          <div class="meeting-meta">${meeting.meetingType} · ${meeting.minutes} min · ${savedDate}</div>
          <p>${meeting.agenda || 'No agenda provided.'}</p>
          <p><strong>Cost:</strong> $${Number(meeting.cost).toFixed(2)}</p>
          <p><strong>Expected outcome:</strong> ${meeting.expectedOutcome || 'None'}</p>
          <p><strong>Actual outcome:</strong> ${meeting.actualOutcome || 'Not recorded'}</p>
          <p><strong>Attendees:</strong> ${meeting.attendeeNames.join(', ')}</p>
          <button type="button" class="secondary secondary-outline" data-meeting-id="${meeting.id}">Delete</button>
        </article>
      `;
    })
    .join('');

  savedMeetings.querySelectorAll('button[data-meeting-id]').forEach((button) => {
    button.addEventListener('click', () => deleteMeeting(button.dataset.meetingId));
  });
}

function handleApiError(error) {
  if (error.message.toLowerCase().includes('token') || error.message.toLowerCase().includes('authorization')) {
    setAuthState(null, null);
    showAuthError('Session expired. Please sign in again.');
  } else {
    alert(error.message);
  }
}

function loadSavedMeetings() {
  fetchJson('/api/meetings')
    .then((data) => renderSavedMeetings(data.meetings || []))
    .catch(handleApiError);
}

function saveMeeting() {
  if (people.length === 0) {
    alert('Add at least one attendee before saving a meeting.');
    return;
  }

  const payload = getMeetingPayload();
  if (!payload.agenda) {
    alert('Please enter a meeting agenda before saving.');
    return;
  }

  fetchJson('/api/meetings', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
    .then(() => {
      resetForm();
      loadSavedMeetings();
    })
    .catch(handleApiError);
}

function deleteMeeting(meetingId) {
  fetchJson(`/api/meetings/${meetingId}`, {
    method: 'DELETE',
  })
    .then(() => loadSavedMeetings())
    .catch(handleApiError);
}

function authenticate(endpoint) {
  clearAuthMessage();
  const email = authEmail.value.trim();
  const password = authPassword.value.trim();

  if (!email || !password) {
    showAuthError('Email and password are required.');
    return;
  }

  fetchJson(`/api/${endpoint}`, {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
    .then((response) => {
      setAuthState(response.token, response.email);
      authEmail.value = '';
      authPassword.value = '';
    })
    .catch((error) => showAuthError(error.message));
}

function logout() {
  setAuthState(null, null);
  resetForm();
}

loginButton.addEventListener('click', () => authenticate('login'));
registerButton.addEventListener('click', () => authenticate('register'));
logoutButton.addEventListener('click', logout);
addPersonButton.addEventListener('click', addPerson);
meetingMinutes.addEventListener('input', updateTotals);
agendaInput.addEventListener('input', updateTotals);
meetingType.addEventListener('change', updateTotals);
actualOutcome.addEventListener('change', updatePostRecommendation);
saveMeetingButton.addEventListener('click', saveMeeting);

renderPeople();
updateTotals();
loadAuthState();
