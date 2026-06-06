const ADMIN_CREDENTIALS = {
  email: 'farmfura2025@gmail.com',
  password: 'AKHPRsV@2925',
};
let adminOtp = '';

const api = {
  get: async (path) => {
    const res = await fetch(`/api/admin${path}`);
    if (!res.ok) throw new Error((await res.json()).error || 'Server error');
    return res.json();
  },
  put: async (path, body) => {
    const res = await fetch(`/api/admin${path}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error((await res.json()).error || 'Server error');
    return res.json();
  },
  patch: async (path) => {
    const res = await fetch(`/api/admin${path}`, { method: 'PATCH' });
    if (!res.ok) throw new Error((await res.json()).error || 'Server error');
    return res.json();
  },
  delete: async (path) => {
    const res = await fetch(`/api/admin${path}`, { method: 'DELETE' });
    if (!res.ok) throw new Error((await res.json()).error || 'Server error');
    return res.json();
  },
};

const getElement = (id) => document.getElementById(id);
const showToast = (message, isError = false) => {
  const toast = getElement('toast-message');
  toast.textContent = message;
  toast.style.backgroundColor = isError ? '#dc2626' : '#16a34a';
  toast.classList.remove('opacity-0');
  toast.classList.add('opacity-100');
  setTimeout(() => {
    toast.classList.remove('opacity-100');
    toast.classList.add('opacity-0');
  }, 3000);
};

const showModal = (content) => {
  getElement('admin-modal-content').innerHTML = content;
  getElement('admin-modal').classList.add('visible');
};

window.closeAdminModal = () => {
  getElement('admin-modal').classList.remove('visible');
};

const navigateTo = async (pageId) => {
  document.querySelectorAll('.page').forEach((page) => page.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach((link) => link.classList.remove('active'));
  getElement(pageId)?.classList.add('active');
  const navLink = Array.from(document.querySelectorAll('.nav-link')).find((link) => link.getAttribute('href') === `#${pageId}`);
  if (navLink) navLink.classList.add('active');

  if (pageId === 'dashboard-page') renderDashboardPage();
  if (pageId === 'orders-page') renderOrdersPage();
  if (pageId === 'price-update-page') renderPriceUpdatePage();
};

window.renderDashboardPage = async () => {
  try {
    const summary = await api.get('/summary');
    getElement('kpi-pending-orders').textContent = summary.pendingOrdersCount;
    getElement('kpi-total-products').textContent = summary.totalProducts;
  } catch (error) {
    showToast(error.message, true);
  }
};

window.renderOrdersPage = async () => {
  try {
    const orders = await api.get('/orders');
    const tableBody = getElement('b2c-orders-table-body');
    tableBody.innerHTML = '';
    if (!orders.length) {
      tableBody.innerHTML = `<tr><td colspan="6" class="text-center text-gray-500 py-12">No customer orders found.</td></tr>`;
      return;
    }

    orders.forEach((order) => {
      const items = Array.isArray(order.items)
        ? order.items.map((item) => `${item.name} x${item.quantity}`).join(', ')
        : 'N/A';
      const row = document.createElement('tr');
      row.innerHTML = `
        <td class="font-mono text-sm text-green-700 font-semibold">${order.id}</td>
        <td>
          <div class="text-sm font-semibold text-gray-900">${order.customer || 'Guest'}</div>
          <div class="text-xs text-gray-500">${order.address?.address || 'No address'} ${order.address?.city || ''}</div>
        </td>
        <td class="font-bold">₹${Number(order.total).toFixed(2)}</td>
        <td class="max-w-xs truncate text-sm text-gray-600" title="${items}">${items}</td>
        <td>
          <span class="px-2.5 py-1 text-xs font-semibold rounded-full ${order.status === 'Dispatched' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}">${order.status}</span>
        </td>
        <td>
          ${order.status === 'Pending' ? `<button data-id="${order.id}" class="dispatch-order-btn bg-green-600 hover:bg-green-700 text-white font-bold py-1 px-3 rounded text-xs transition">Dispatch</button>` : '<span class="text-gray-400 text-xs italic">Dispatched</span>'}
        </td>
      `;
      tableBody.appendChild(row);
    });

    tableBody.querySelectorAll('.dispatch-order-btn').forEach((button) => {
      button.addEventListener('click', async () => {
        try {
          await api.patch(`/orders/${button.dataset.id}/dispatch`);
          showToast(`Order ${button.dataset.id} dispatched.`);
          renderOrdersPage();
        } catch (error) {
          showToast(error.message, true);
        }
      });
    });
  } catch (error) {
    showToast(error.message, true);
  }
};

window.clearCompletedOrders = async () => {
  try {
    await api.delete('/orders/dispatched');
    showToast('Cleared dispatched order history.');
    renderOrdersPage();
  } catch (error) {
    showToast(error.message, true);
  }
};

window.renderPriceUpdatePage = async () => {
  try {
    const products = await api.get('/products');
    const query = getElement('price-search').value.toLowerCase().trim();
    const tableBody = getElement('products-price-table-body');
    tableBody.innerHTML = '';

    const filteredProducts = products.filter((product) => product.name.toLowerCase().includes(query));
    if (!filteredProducts.length) {
      tableBody.innerHTML = `<tr><td colspan="4" class="text-center text-gray-500 py-8">No products match your search.</td></tr>`;
      return;
    }

    filteredProducts.forEach((product) => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td class="font-semibold text-gray-800">${product.name}</td>
        <td class="text-gray-500 text-sm capitalize">${product.unit}</td>
        <td>
          <div class="flex items-center gap-1.5">
            <span class="text-gray-600 font-bold">₹</span>
            <input type="number" step="0.5" min="0" value="${product.price}" class="w-24 p-1.5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500 text-center font-bold text-green-700" id="input-price-${product.id}" />
          </div>
        </td>
        <td>
          <button data-id="${product.id}" class="save-price-btn bg-green-600 hover:bg-green-700 text-white text-xs font-bold py-2 px-4 rounded-md transition">Save Price</button>
        </td>
      `;
      tableBody.appendChild(row);
    });

    tableBody.querySelectorAll('.save-price-btn').forEach((button) => {
      button.addEventListener('click', async () => {
        const productId = button.dataset.id;
        const input = getElement(`input-price-${productId}`);
        const price = Number(input.value);
        if (isNaN(price) || price <= 0) {
          showToast('Enter a valid price.', true);
          return;
        }
        try {
          await api.put(`/products/${productId}`, { price });
          showToast(`Price updated for product ${productId}.`);
          renderPriceUpdatePage();
        } catch (error) {
          showToast(error.message, true);
        }
      });
    });
  } catch (error) {
    showToast(error.message, true);
  }
};

const initAdminLogin = () => {
  const loginForm = getElement('admin-login-form');
  const otpForm = getElement('admin-otp-form');
  const passwordStep = getElement('admin-password-step');
  const otpStep = getElement('admin-otp-step');
  const passwordInput = getElement('admin-password');
  const emailInput = getElement('admin-email');
  const otpInput = getElement('admin-otp');

  getElement('toggle-password-visibility').addEventListener('click', () => {
    const isPwd = passwordInput.type === 'password';
    passwordInput.type = isPwd ? 'text' : 'password';
    getElement('eye-icon').classList.toggle('hidden', !isPwd);
    getElement('eye-off-icon').classList.toggle('hidden', isPwd);
  });

  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();
    if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
      adminOtp = String(Math.floor(100000 + Math.random() * 900000));
      showModal(`
        <h3 class="text-lg font-bold mb-2 text-green-700">Verification Code</h3>
        <p class="text-gray-700 text-sm mb-3">Use this one-time code to complete admin login.</p>
        <div class="bg-gray-100 p-4 rounded text-center border">
          <strong class="text-green-600 text-2xl tracking-widest">${adminOtp}</strong>
        </div>
        <button onclick="closeAdminModal()" class="mt-4 w-full bg-green-600 text-white font-bold py-2 rounded-md hover:bg-green-700">Close</button>
      `);
      passwordStep.classList.add('hidden');
      otpStep.classList.remove('hidden');
      otpInput.value = '';
      otpInput.focus();
    } else {
      showToast('Invalid admin email or password.', true);
    }
  });

  otpForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (otpInput.value.trim() === adminOtp) {
      getElement('admin-login-wrapper').style.display = 'none';
      getElement('admin-panel').style.display = 'block';
      renderDashboardPage();
      startPeriodicRefresh();
    } else {
      showToast('Incorrect OTP.', true);
    }
  });
};

const startPeriodicRefresh = () => {
  setInterval(() => {
    const activePage = document.querySelector('.page.active')?.id;
    if (activePage === 'dashboard-page') renderDashboardPage();
    if (activePage === 'orders-page') renderOrdersPage();
    if (activePage === 'price-update-page') renderPriceUpdatePage();
  }, 30000);
};

window.renderVegetablesPage = async () => {
  try {
    const products = await api.get('/products');
    const customVegetables = products.filter((p) => p.isCustom);
    const list = getElement('custom-vegetables-list');
    list.innerHTML = '';

    if (!customVegetables.length) {
      list.innerHTML = '<p class="text-sm text-gray-500 text-center py-4">No custom vegetables yet</p>';
      return;
    }

    customVegetables.forEach((veg) => {
      const item = document.createElement('div');
      item.className = 'flex items-center justify-between p-3 bg-gray-50 rounded border border-gray-200';
      item.innerHTML = `
        <div class="flex-1">
          <div class="font-semibold text-gray-800">${veg.name}</div>
          <div class="text-xs text-gray-500">${veg.names?.kn} / ${veg.names?.hi} • ${veg.unit}</div>
        </div>
        <button data-veg-id="${veg.id}" class="delete-veg-btn bg-red-500 hover:bg-red-600 text-white text-xs font-bold py-1 px-2 rounded transition">Delete</button>
      `;
      list.appendChild(item);
    });

    list.querySelectorAll('.delete-veg-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (confirm('Delete this vegetable?')) {
          try {
            await api.delete(`/vegetables/${btn.dataset.vegId}`);
            showToast('Vegetable deleted.');
            renderVegetablesPage();
          } catch (error) {
            showToast(error.message, true);
          }
        }
      });
    });
  } catch (error) {
    showToast(error.message, true);
  }
};

getElement('admin-logout-btn').addEventListener('click', () => {
  window.location.reload();
});
getElement('clear-orders-btn').addEventListener('click', () => window.clearCompletedOrders());
getElement('price-search').addEventListener('input', () => renderPriceUpdatePage());

// Handle add vegetable form
getElement('add-vegetable-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const nameEn = getElement('veg-name-en').value.trim();
  const nameKn = getElement('veg-name-kn').value.trim();
  const nameHi = getElement('veg-name-hi').value.trim();
  const category = getElement('veg-category').value;
  const unit = getElement('veg-unit').value;
  const image = getElement('veg-image').value.trim();

  if (!nameEn || !nameKn || !nameHi || !category || !unit || !image) {
    showToast('All fields are required.', true);
    return;
  }

  try {
    await api.post('/vegetables', {
      name: nameEn,
      category,
      unit,
      image,
      names: { en: nameEn, kn: nameKn, hi: nameHi },
    });
    showToast('Vegetable added successfully!');
    getElement('add-vegetable-form').reset();
    renderVegetablesPage();
  } catch (error) {
    showToast(error.message, true);
  }
});

// Add post method to api object
api.post = async (path, body) => {
  const res = await fetch(`/api/admin${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error((await res.json()).error || 'Server error');
  return res.json();
};

initAdminLogin();

window.navigateTo = (pageId) => {
  navigateTo(pageId);
  if (pageId === 'vegetables-page') renderVegetablesPage();
};
window.clearCompletedOrders = window.clearCompletedOrders;
