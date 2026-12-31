import './style.css';
import { gqlRequest, getToken, setToken } from './api/graphql';

interface LookupItem {
  id: string;
  name: string;
}

interface Student {
  id: string;
  name: string;
  nis?: string;
  nisn?: string;
  gender_id?: string;
  phone?: string;
  address?: string;
}

interface CounselingCase {
  id: string;
  case_number: string;
  student?: { id: string; name: string };
  status?: { id: string; name: string };
  title: string;
  description?: string;
}

interface DashboardData {
  ping: string;
  lookups: {
    roles: LookupItem[];
    genders: LookupItem[];
    statuses: LookupItem[];
  };
  students: Student[];
  cases: CounselingCase[];
}

const QUERY = `
  query {
    ping
    lookups {
      roles { id name }
      genders { id name }
      statuses { id name }
    }
    students {
      id
      name
      nis
      phone
      address
    }
    cases {
  id
  case_number
  student { id name }
  status { id name }
  title
  description

    }
  }
`;

const CREATE_STUDENT = `
  mutation CreateStudent($name: String!, $nis: String, $nisn: String, $gender_id: ID, $phone: String, $address: String) {
    createStudent(name: $name, nis: $nis, nisn: $nisn, gender_id: $gender_id, phone: $phone, address: $address) {
      id
      name
    }
  }
`;

const CREATE_CASE = `
  mutation CreateCase($case_number: String!, $student_id: ID!, $category_id: ID!, $status_id: ID!, $title: String!, $description: String) {
    createCase(case_number: $case_number, student_id: $student_id, category_id: $category_id, status_id: $status_id, title: $title, description: $description) {
      id
      case_number
      title
    }
  }
`;

const DELETE_CASE = `
  mutation DeleteCase($id: ID!) {
    deleteCase(id: $id)
  }
`;
const LOGIN = `
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      token
      user { id name email }
    }
  }
`;

const REGISTER = `
  mutation Register($role_id: ID!, $name: String!, $username: String!, $email: String!, $password: String!, $phone: String) {
    register(role_id: $role_id, name: $name, username: $username, email: $email, password: $password, phone: $phone) {
      token
      user { id name email }
    }
  }
`;

const DELETE_STUDENT = `
  mutation DeleteStudent($id: ID!) {
    deleteStudent(id: $id)
  }
`;
const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <main class="min-h-screen bg-slate-950 text-slate-100 p-6">
    <div class="max-w-6xl mx-auto space-y-6">
      <header class="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h1 class="text-2xl font-bold">SIMBK Dashboard</h1>
          <p class="text-sm text-slate-400">Sistem Informasi Manajemen Bimbingan Konseling</p>
        </div>
        <span id="status-badge" class="px-3 py-1 rounded-full text-xs bg-slate-800">Loading...</span>
      <div id="auth-area" class="flex items-center gap-2 text-xs">
  <form id="login-form" class="flex items-center gap-1.5">
    <input name="email" type="email" required placeholder="Email" class="rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 w-36" />
    <input name="password" type="password" required placeholder="Password" class="rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 w-28" />
    <button type="submit" class="rounded-lg bg-sky-600 hover:bg-sky-500 px-3 py-1.5 font-medium">Login</button>
  </form>
  <button id="logout-btn" type="button" class="hidden rounded-lg bg-slate-800 hover:bg-slate-700 px-3 py-1.5 font-medium">Logout</button>
</div>
        </header>

      <div id="alert-box" class="hidden rounded-xl border border-rose-800 bg-rose-950/60 px-4 py-3 text-sm text-rose-200"></div>

      <section id="lookups-section" class="rounded-xl border border-slate-800 bg-slate-900 p-4"></section>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- STUDENTS -->
        <section class="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-4">
          <h2 class="font-semibold text-lg">Students (<span id="students-count">0</span>)</h2>

          <form id="student-form" class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
            <input name="name" required placeholder="Nama Lengkap *" class="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2" />
            <input name="nis" placeholder="NIS" class="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2" />
            <input name="nisn" placeholder="NISN" class="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2" />
            <select name="gender_id" id="gender-select" class="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2">
              <option value="1">Laki-laki</option>
              <option value="2">Perempuan</option>
            </select>
            <input name="phone" placeholder="No. HP" class="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2" />
            <input name="address" placeholder="Alamat" class="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2" />
            <button type="submit" class="sm:col-span-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-medium py-2 transition">
              + Tambah Siswa
            </button>
          </form>

          <div id="students-list" class="space-y-2 text-sm"></div>
        </section>

        <!-- CASES -->
        <section class="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-4">
          <h2 class="font-semibold text-lg">Counseling Cases (<span id="cases-count">0</span>)</h2>

          <form id="case-form" class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
            <input name="case_number" required placeholder="No. Kasus (mis: CASE-002) *" class="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2" />
            <select name="student_id" id="student-select" required class="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2"></select>
            <input name="category_id" required value="1" placeholder="Category ID *" class="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2" />
            <select name="status_id" id="status-select" required class="rounded-lg bg-slate-950 border border-slate-700 px-3 py-2"></select>
            <input name="title" required placeholder="Judul Kasus *" class="sm:col-span-2 rounded-lg bg-slate-950 border border-slate-700 px-3 py-2" />
            <textarea name="description" rows="2" placeholder="Deskripsi singkat" class="sm:col-span-2 rounded-lg bg-slate-950 border border-slate-700 px-3 py-2"></textarea>
            <button type="submit" class="sm:col-span-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 font-medium py-2 transition">
              + Tambah Kasus
            </button>
          </form>

          <div id="cases-list" class="space-y-2 text-sm"></div>
        </section>
      </div>
    </div>
  </main>
`;

function showError(msg: string) {
  const box = document.querySelector<HTMLDivElement>('#alert-box')!;
  box.textContent = msg;
  box.classList.remove('hidden');
}

function clearError() {
  const box = document.querySelector<HTMLDivElement>('#alert-box')!;
  box.classList.add('hidden');
  box.textContent = '';
}

async function loadData() {
  const badge = document.querySelector('#status-badge')!;
  try {
    clearError();
    const data = await gqlRequest<DashboardData>(QUERY);

    badge.textContent = data.ping;
    badge.className = 'px-3 py-1 rounded-full text-xs bg-emerald-900 text-emerald-200';

    // Lookups
    document.querySelector('#lookups-section')!.innerHTML = `
      <h2 class="font-semibold mb-3">Data Master / Lookups</h2>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div>
          <p class="text-slate-400 mb-1 font-medium">Roles (${data.lookups.roles.length})</p>
          <p class="text-slate-200">${data.lookups.roles.map((r) => r.name).join(' • ')}</p>
        </div>
        <div>
          <p class="text-slate-400 mb-1 font-medium">Genders (${data.lookups.genders.length})</p>
          <p class="text-slate-200">${data.lookups.genders.map((g) => g.name).join(' • ')}</p>
        </div>
        <div>
          <p class="text-slate-400 mb-1 font-medium">Statuses (${data.lookups.statuses.length})</p>
          <p class="text-slate-200">${data.lookups.statuses.map((s) => s.name).join(' • ')}</p>
        </div>
      </div>
    `;

    // Dropdowns
    document.querySelector('#gender-select')!.innerHTML = data.lookups.genders
      .map((g) => `<option value="${g.id}">${g.name}</option>`)
      .join('');
    document.querySelector('#status-select')!.innerHTML = data.lookups.statuses
      .map((s) => `<option value="${s.id}">${s.name}</option>`)
      .join('');
    document.querySelector('#student-select')!.innerHTML = data.students
      .map((s) => `<option value="${s.id}">${s.name} (ID: ${s.id})</option>`)
      .join('');

    // Map status untuk badge
    const statusMap = new Map(data.lookups.statuses.map((s) => [s.id, s.name]));
    const studentMap = new Map(data.students.map((s) => [s.id, s.name]));

    // Students list
    document.querySelector('#students-count')!.textContent = String(data.students.length);
    document.querySelector('#students-list')!.innerHTML = data.students.length
      ? data.students
          .map(
            (s) => `
        <div class="rounded-lg border border-slate-800 bg-slate-950 p-3 flex items-center justify-between">
          <div>
            <p class="font-medium text-slate-100">${s.name}</p>
            <p class="text-xs text-slate-400">ID: ${s.id} • NIS: ${s.nis ?? '-'} • HP: ${s.phone ?? '-'}</p>
          </div>
         <div class="flex items-center gap-2">
  <span class="text-xs text-slate-500">${s.address ?? ''}</span>
  <button data-delete-student="${s.id}" class="shrink-0 rounded-md bg-rose-900/70 hover:bg-rose-800 px-2.5 py-1 text-xs text-rose-200">
    Hapus
  </button>
</div>
        </div>`
          )
          .join('')
      : '<p class="text-slate-500 text-xs">Belum ada data siswa.</p>';

    // Cases list
    document.querySelector('#cases-count')!.textContent = String(data.cases.length);
    document.querySelector('#cases-list')!.innerHTML = data.cases.length
      ? data.cases
          .map(
            (c) => `
        <div class="rounded-lg border border-slate-800 bg-slate-950 p-3 flex items-start justify-between gap-3">
          <div>
            <p class="font-medium text-slate-100">${c.case_number} — ${c.title}</p>
            <p class="text-xs text-slate-400">
             Siswa: ${c.student?.name ?? '-'} •
Status: <span class="text-emerald-300">${c.status?.name ?? '-'}</span>            </p>
            ${c.description ? `<p class="text-xs text-slate-300 mt-1">${c.description}</p>` : ''}
          </div>
          <button data-delete-case="${c.id}" class="shrink-0 rounded-md bg-rose-900/70 hover:bg-rose-800 px-2.5 py-1 text-xs text-rose-200">
            Hapus
          </button>
        </div>`
          )
          .join('')
      : '<p class="text-slate-500 text-xs">Belum ada data kasus.</p>';

    // Bind delete buttons
    document.querySelectorAll<HTMLButtonElement>('[data-delete-case]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.deleteCase!;
        try {
          await gqlRequest(DELETE_CASE, { id });
          await loadData();
        } catch (err) {
          showError((err as Error).message);
        }
      });
    });
  } catch (err) {
    badge.textContent = 'Error';
    badge.className = 'px-3 py-1 rounded-full text-xs bg-rose-900 text-rose-200';
    showError((err as Error).message);
  }
}
document.querySelectorAll<HTMLButtonElement>('[data-delete-student]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const id = btn.dataset.deleteStudent!;
    try {
      await gqlRequest(DELETE_STUDENT, { id });
      await loadData();
    } catch (err) {
      showError((err as Error).message);
    }
  });
});
// Submit Student
document.querySelector<HTMLFormElement>('#student-form')!.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.currentTarget as HTMLFormElement;
  const fd = new FormData(form);
  try {
    await gqlRequest(CREATE_STUDENT, {
      name: String(fd.get('name') || ''),
      nis: String(fd.get('nis') || '') || null,
      nisn: String(fd.get('nisn') || '') || null,
      gender_id: String(fd.get('gender_id') || '') || null,
      phone: String(fd.get('phone') || '') || null,
      address: String(fd.get('address') || '') || null,
    });
    form.reset();
    await loadData();
  } catch (err) {
    showError((err as Error).message);
  }
});

// Submit Case
document.querySelector<HTMLFormElement>('#case-form')!.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.currentTarget as HTMLFormElement;
  const fd = new FormData(form);
  try {
    await gqlRequest(CREATE_CASE, {
      case_number: String(fd.get('case_number') || ''),
      student_id: String(fd.get('student_id') || ''),
      category_id: String(fd.get('category_id') || '1'),
      status_id: String(fd.get('status_id') || '1'),
      title: String(fd.get('title') || ''),
      description: String(fd.get('description') || '') || null,
    });
    form.reset();
    await loadData();
  } catch (err) {
    showError((err as Error).message);
  }
});
const loginForm = document.querySelector<HTMLFormElement>('#login-form')!;
const logoutBtn = document.querySelector<HTMLButtonElement>('#logout-btn')!;

function syncAuthUI() {
  const loggedIn = Boolean(getToken());
  loginForm.classList.toggle('hidden', loggedIn);
  logoutBtn.classList.toggle('hidden', !loggedIn);
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(loginForm);
  try {
    const res = await gqlRequest<{ login: { token: string } }>(LOGIN, {
      email: String(fd.get('email') || '').trim(),
      password: String(fd.get('password') || ''),
    });
    setToken(res.login.token);
    loginForm.reset();
    syncAuthUI();
    await loadData();
  } catch (err) {
    showError((err as Error).message);
  }
});

logoutBtn.addEventListener('click', () => {
  setToken(null);
  syncAuthUI();
});

syncAuthUI();
loadData();