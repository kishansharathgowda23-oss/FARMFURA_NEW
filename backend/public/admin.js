let pendingAdminPhone = '';

const getAdminToken = () => sessionStorage.getItem('farmfura_admin_token');
const authenticatedHeaders = (headers = {}) => {
  const token = getAdminToken();
  return {
    ...headers,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const parseResponse = async (res) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      sessionStorage.removeItem('farmfura_admin_token');
    }
    throw new Error(data.error || 'Server error');
  }
  return data;
};

const api = {
  get: async (path) => {
    const res = await fetch(`/api/admin${path}`, { headers: authenticatedHeaders() });
    return parseResponse(res);
  },
  put: async (path, body) => {
    const res = await fetch(`/api/admin${path}`, {
      method: 'PUT',
      headers: authenticatedHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(body),
    });
    return parseResponse(res);
  },
  patch: async (path) => {
    const res = await fetch(`/api/admin${path}`, {
      method: 'PATCH',
      headers: authenticatedHeaders(),
    });
    return parseResponse(res);
  },
  patchJson: async (path, body) => {
    const res = await fetch(`/api/admin${path}`, {
      method: 'PATCH',
      headers: authenticatedHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(body),
    });
    return parseResponse(res);
  },
  delete: async (path) => {
    const res = await fetch(`/api/admin${path}`, {
      method: 'DELETE',
      headers: authenticatedHeaders(),
    });
    return parseResponse(res);
  },
};

const getElement = (id) => document.getElementById(id);
const escapeAttr = (value = '') => String(value)
  .replace(/&/g, '&amp;')
  .replace(/"/g, '&quot;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;');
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
  if (pageId === 'delivery-charge-page') renderDeliveryChargePage();
};

window.renderDashboardPage = async () => {
  try {
    const summary = await api.get('/summary');
    getElement('kpi-total-orders').textContent = summary.totalOrders || 0;
    getElement('kpi-pending-orders').textContent = summary.pendingOrdersCount;
    getElement('kpi-total-products').textContent = summary.totalProducts;
    getElement('kpi-total-revenue').textContent = `₹${Number(summary.totalRevenue || 0).toFixed(2)}`;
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
      const deliveryDate = order.deliveryDate || 'Not selected';
      const paymentLabel = order.paymentMethod
        ? order.paymentMethod.toUpperCase()
        : 'COD';
      const statusOptions = ['Pending', 'Accepted', 'Packed', 'Out For Delivery', 'Delivered', 'Cancelled']
        .map((status) => `<option value="${status}" ${order.status === status ? 'selected' : ''}>${status}</option>`)
        .join('');
      const row = document.createElement('tr');
      row.innerHTML = `
        <td class="font-mono text-sm text-green-700 font-semibold">${order.id}</td>
        <td>
          <div class="text-sm font-semibold text-gray-900">${order.customer || 'Guest'}</div>
          <div class="text-xs text-gray-500">${order.address?.address || 'No address'} ${order.address?.city || ''}</div>
          <div class="text-xs text-gray-500 mt-1">Delivery: ${deliveryDate}, ${order.deliverySlot || 'morning'}</div>
          <div class="text-xs text-gray-500">Payment: ${paymentLabel}</div>
        </td>
        <td class="font-bold">₹${Number(order.total).toFixed(2)}</td>
        <td class="max-w-xs truncate text-sm text-gray-600" title="${items}">${items}</td>
        <td>
          <span class="px-2.5 py-1 text-xs font-semibold rounded-full ${order.status === 'Dispatched' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}">${order.status}</span>
        </td>
        <td>
          <div class="flex flex-col sm:flex-row gap-2">
            <select data-id="${order.id}" class="order-status-select p-1.5 border rounded text-xs bg-white">
              ${statusOptions}
            </select>
            <button data-id="${order.id}" class="save-status-btn bg-green-600 hover:bg-green-700 text-white font-bold py-1 px-3 rounded text-xs transition">Save</button>
          </div>
        </td>
      `;
      tableBody.appendChild(row);
    });

    tableBody.querySelectorAll('.save-status-btn').forEach((button) => {
      button.addEventListener('click', async () => {
        const status = tableBody.querySelector(`.order-status-select[data-id="${CSS.escape(button.dataset.id)}"]`)?.value;
        try {
          await api.patchJson(`/orders/${button.dataset.id}/status`, { status });
          showToast(`Order ${button.dataset.id} updated.`);
          renderOrdersPage();
          renderDashboardPage();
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
      tableBody.innerHTML = `<tr><td colspan="5" class="text-center text-gray-500 py-8">No products match your search.</td></tr>`;
      return;
    }

    filteredProducts.forEach((product) => {
      const row = document.createElement('tr');
      const imageSrc = product.image || 'https://placehold.co/96x96/e5e7eb/4b5563?text=Veg';
      row.innerHTML = `
        <td>
          <img
            src="${escapeAttr(imageSrc)}"
            alt="${escapeAttr(product.name)}"
            class="h-14 w-14 rounded-md object-cover border border-gray-200 bg-gray-100"
            loading="lazy"
            onerror="this.onerror=null;this.src='https://placehold.co/96x96/e5e7eb/4b5563?text=Veg';"
          />
        </td>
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
  const phoneStep = getElement('admin-phone-step');
  const otpStep = getElement('admin-otp-step');
  const phoneInput = getElement('admin-phone');
  const otpInput = getElement('admin-otp');

  phoneInput.addEventListener('input', () => {
    phoneInput.value = phoneInput.value.replace(/\D/g, '').slice(0, 10);
  });
  otpInput.addEventListener('input', () => {
    otpInput.value = otpInput.value.replace(/\D/g, '').slice(0, 6);
  });

  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const phone = phoneInput.value.trim();
    if (!/^\d{10}$/.test(phone)) {
      showToast('Enter a valid 10-digit admin number.', true);
      return;
    }
    try {
      const res = await fetch('/api/admin/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      const data = await parseResponse(res);
      pendingAdminPhone = phone;
      phoneStep.classList.add('hidden');
      otpStep.classList.remove('hidden');
      otpInput.value = '';
      otpInput.focus();
      showToast(data.message);
    } catch (error) {
      showToast(error.message, true);
    }
  });

  otpForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      const res = await fetch('/api/admin/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: pendingAdminPhone, otp: otpInput.value.trim() }),
      });
      const data = await parseResponse(res);
      sessionStorage.setItem('farmfura_admin_token', data.token);
      getElement('admin-login-wrapper').style.display = 'none';
      getElement('admin-panel').style.display = 'block';
      renderDashboardPage();
      startPeriodicRefresh();
    } catch (error) {
      showToast(error.message, true);
    }
  });

  getElement('admin-change-number').addEventListener('click', () => {
    pendingAdminPhone = '';
    otpInput.value = '';
    otpStep.classList.add('hidden');
    phoneStep.classList.remove('hidden');
    phoneInput.focus();
  });

  if (getAdminToken()) {
    api.get('/summary').then(() => {
      getElement('admin-login-wrapper').style.display = 'none';
      getElement('admin-panel').style.display = 'block';
      renderDashboardPage();
      startPeriodicRefresh();
    }).catch(() => {
      sessionStorage.removeItem('farmfura_admin_token');
      getElement('admin-login-wrapper').style.display = 'flex';
      getElement('admin-panel').style.display = 'none';
    });
  }
};

window.exportOrders = async () => {
  try {
    const res = await fetch('/api/admin/orders/export', {
      headers: authenticatedHeaders(),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Export failed.');
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'farmfura-orders.xlsx';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  } catch (error) {
    showToast(error.message, true);
  }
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

window.renderDeliveryChargePage = async () => {
  try {
    const data = await api.get('/delivery-charge');
    getElement('delivery-charge-value').textContent = `₹${Number(data.deliveryCharge).toFixed(2)}`;
    getElement('delivery-charge-input').value = data.deliveryCharge;
  } catch (error) {
    showToast(error.message, true);
  }
};

getElement('delivery-charge-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const charge = Number(getElement('delivery-charge-input').value);
  if (isNaN(charge) || charge < 0) {
    showToast('Enter a valid delivery charge.', true);
    return;
  }
  try {
    const data = await api.put('/delivery-charge', { deliveryCharge: charge });
    getElement('delivery-charge-value').textContent = `₹${Number(data.deliveryCharge).toFixed(2)}`;
    showToast('Delivery charge updated successfully.');
  } catch (error) {
    showToast(error.message, true);
  }
});

getElement('admin-logout-btn').addEventListener('click', () => {
  sessionStorage.removeItem('farmfura_admin_token');
  window.location.reload();
});
getElement('clear-orders-btn').addEventListener('click', () => window.clearCompletedOrders());
getElement('export-orders-btn').addEventListener('click', (event) => {
  event.preventDefault();
  window.exportOrders();
});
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
    headers: authenticatedHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(body),
  });
  return parseResponse(res);
};

initAdminLogin();

window.navigateTo = (pageId) => {
  navigateTo(pageId);
  if (pageId === 'vegetables-page') renderVegetablesPage();
  if (pageId === 'delivery-charge-page') renderDeliveryChargePage();
};
window.clearCompletedOrders = window.clearCompletedOrders;
