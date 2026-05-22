const expenseForm = document.getElementById('expense-form');

const expenseTableBody =
  document.getElementById('expense-table-body');

const expenseMobileList =
  document.getElementById('expense-mobile-list');

const dailyTotalEl =
  document.getElementById('daily-total');

const dailyCountEl =
  document.getElementById('daily-count');

const monthlyTotalEl =
  document.getElementById('monthly-total');

const monthlyCountEl =
  document.getElementById('monthly-count');

const resetDailyBtn =
  document.getElementById('reset-daily-expenses');

const resetMonthlyBtn =
  document.getElementById('reset-monthly-summary');

const prevPageBtn =
  document.getElementById('prevPage');

const nextPageBtn =
  document.getElementById('nextPage');

const pageIndicator =
  document.getElementById('pageIndicator');

let dailyExpenses = [];
let monthlyExpenses = [];

let currentPage = 1;
const rowsPerPage = 7;

/* ================= FORMAT ================= */

function formatCurrency(number) {

  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(number);
}

function formatRibuan(input) {

  let numberString =
    input.value.replace(/\D/g, '');

  input.value =
    numberString.replace(
      /\B(?=(\d{3})+(?!\d))/g,
      '.'
    );
}

function parseRupiah(str) {

  return Number(
    str.replace(/\./g, '')
  ) || 0;
}

/* ================= LOAD & SAVE ================= */

function loadExpenses() {

  dailyExpenses =
    JSON.parse(
      localStorage.getItem('dailyExpenses')
    ) || [];

  monthlyExpenses =
    JSON.parse(
      localStorage.getItem('monthlyExpenses')
    ) || [];

  dailyExpenses = dailyExpenses.map(e => ({
    ...e,
    date: new Date(e.date)
  }));

  monthlyExpenses = monthlyExpenses.map(e => ({
    ...e,
    date: new Date(e.date)
  }));
}

function saveDaily() {

  localStorage.setItem(
    'dailyExpenses',
    JSON.stringify(dailyExpenses)
  );
}

function saveMonthly() {

  localStorage.setItem(
    'monthlyExpenses',
    JSON.stringify(monthlyExpenses)
  );
}

/* ================= SUMMARY ================= */

function renderSummary() {

  const dailyTotal =
    dailyExpenses.reduce(
      (sum, e) => sum + e.amount,
      0
    );

  const monthlyTotal =
    monthlyExpenses.reduce(
      (sum, e) => sum + e.amount,
      0
    );

  dailyTotalEl.textContent =
    formatCurrency(dailyTotal);

  monthlyTotalEl.textContent =
    formatCurrency(monthlyTotal);

  dailyCountEl.textContent =
    `${dailyExpenses.length}`;

  monthlyCountEl.textContent =
    `${monthlyExpenses.length}`;
}

/* ================= TABLE ================= */

function renderTable() {

  expenseTableBody.innerHTML = '';
  expenseMobileList.innerHTML = '';

  if (dailyExpenses.length === 0) {

    expenseTableBody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center py-4">
          Belum ada pengeluaran hari ini.
        </td>
      </tr>
    `;

    expenseMobileList.innerHTML = `
      <div class="bg-gray-700 rounded-2xl p-6 text-center text-gray-300">
        Belum ada pengeluaran hari ini.
      </div>
    `;

    renderSummary();

    return;
  }

  const start =
    (currentPage - 1) * rowsPerPage;

  const currentData =
    dailyExpenses.slice(
      start,
      start + rowsPerPage
    );

  currentData.forEach((expense, i) => {

    const dateObj =
      new Date(expense.date);

    const time =
      dateObj.toLocaleTimeString(
        'id-ID',
        {
          hour: '2-digit',
          minute: '2-digit',
        }
      );

    const date =
      dateObj.toLocaleDateString(
        'id-ID'
      );

    /* ================= DESKTOP ================= */

    const row =
      document.createElement('tr');

    row.className =
      'border-b border-gray-700';

    row.innerHTML = `
      <td class="px-4 py-3">
        ${dailyExpenses.length - (start + i)}
      </td>

      <td class="px-4 py-3">
        ${time}
      </td>

      <td class="px-4 py-3 font-medium">
        ${expense.name}
      </td>

      <td class="px-4 py-3 text-red-400">
        ${formatCurrency(expense.amount)}
      </td>

      <td class="px-4 py-3">
        ${date}
      </td>

      <td class="px-4 py-3">
        <button
          onclick="deleteExpense(${start + i})"
          class="text-red-400 hover:text-red-300 transition"
        >
          Hapus
        </button>
      </td>
    `;

    expenseTableBody.appendChild(row);

    /* ================= MOBILE CARD ================= */

    const card =
      document.createElement('div');

    card.className = `
      bg-gray-700/70
      rounded-2xl
      p-4
      border
      border-gray-600
      shadow-lg
      backdrop-blur-sm
    `;

    card.innerHTML = `

      <div class="flex items-start justify-between gap-3 mb-4">

        <div>

          <h3 class="font-semibold text-base text-white leading-tight break-words">
            ${expense.name}
          </h3>

          <p class="text-xs text-gray-400 mt-1">
            ${time}
          </p>

        </div>

        <div class="text-right">

          <p class="text-xs text-gray-400">
            Pengeluaran
          </p>

          <p class="font-bold text-red-400">
            ${formatCurrency(expense.amount)}
          </p>

        </div>

      </div>

      <div class="bg-gray-800 rounded-xl p-3">

        <p class="text-gray-400 text-xs mb-1">
          Tanggal
        </p>

        <p class="font-medium text-white">
          ${date}
        </p>

      </div>

      <div class="mt-4">

        <button
          onclick="deleteExpense(${start + i})"
          class="w-full bg-red-500 hover:bg-red-600 px-4 py-3 rounded-xl text-sm font-medium transition"
        >
          Hapus
        </button>

      </div>
    `;

    expenseMobileList.appendChild(card);
  });

  /* ================= PAGINATION ================= */

  const totalPages =
    Math.ceil(
      dailyExpenses.length / rowsPerPage
    ) || 1;

  pageIndicator.textContent =
    `${currentPage} / ${totalPages}`;

  prevPageBtn.disabled =
    currentPage === 1;

  nextPageBtn.disabled =
    currentPage === totalPages;

  renderSummary();
}

/* ================= ADD EXPENSE ================= */

expenseForm.addEventListener(
  'submit',
  (e) => {

    e.preventDefault();

    const newExpense = {

      name:
        document.getElementById(
          'expense-name'
        ).value,

      amount:
        parseRupiah(
          document.getElementById(
            'expense-amount'
          ).value
        ),

      date: new Date(),
    };

    dailyExpenses.unshift(newExpense);
    monthlyExpenses.unshift(newExpense);

    saveDaily();
    saveMonthly();

    currentPage = 1;

    renderTable();

    expenseForm.reset();
  }
);

/* ================= DELETE ================= */

window.deleteExpense = function(index) {

  if (
    confirm(
      'Hapus pengeluaran ini?'
    )
  ) {

    const deletedExpense =
      dailyExpenses[index];

    /* hapus dari daily */
    dailyExpenses.splice(index, 1);

    /* hapus dari monthly */
    const monthlyIndex =
      monthlyExpenses.findIndex(e =>

        e.name === deletedExpense.name &&
        e.amount === deletedExpense.amount &&
        new Date(e.date).getTime() ===
        new Date(deletedExpense.date).getTime()
      );

    if (monthlyIndex !== -1) {

      monthlyExpenses.splice(monthlyIndex, 1);
    }

    saveDaily();
    saveMonthly();

    renderTable();
  }
};

/* ================= RESET DAILY ================= */

resetDailyBtn.addEventListener(
  'click',
  () => {

    if (
      confirm(
        'Reset pengeluaran hari ini?'
      )
    ) {

      dailyExpenses = [];

      localStorage.removeItem(
        'dailyExpenses'
      );

      currentPage = 1;

      renderTable();
    }
  }
);

/* ================= RESET MONTHLY ================= */

resetMonthlyBtn.addEventListener(
  'click',
  () => {

    if (
      confirm(
        'Reset seluruh summary bulanan?'
      )
    ) {

      monthlyExpenses = [];

      localStorage.removeItem(
        'monthlyExpenses'
      );

      renderTable();
    }
  }
);

/* ================= PAGINATION ================= */

prevPageBtn.addEventListener(
  'click',
  () => {

    if (currentPage > 1) {

      currentPage--;

      renderTable();
    }
  }
);

nextPageBtn.addEventListener(
  'click',
  () => {

    const totalPages =
      Math.ceil(
        dailyExpenses.length /
        rowsPerPage
      );

    if (currentPage < totalPages) {

      currentPage++;

      renderTable();
    }
  }
);

/* ================= FORMAT INPUT ================= */

document
  .getElementById('expense-amount')
  .addEventListener(
    'input',
    function() {

      formatRibuan(this);
    }
  );

/* ================= INIT ================= */

loadExpenses();
renderTable();