document.addEventListener('DOMContentLoaded', () => {
  const C = window.BOOKING_CONFIG;
  const $ = (id) => document.getElementById(id);
  const H = 3600000;
  const fmtMoney = (n) => n.toLocaleString('vi-VN') + 'đ';
  const pad = (n) => String(n).padStart(2, '0');
  const imageUrl = (id) => {
    if (!id) return 'assets/hero.jpg';
    if (id.startsWith('assets/')) return id;
    const driveId = id.startsWith('http') ? (id.match(/[?&]id=([^&]+)/) || [])[1] : id;
    return driveId ? `assets/rooms/${driveId}.jpg` : id;
  };
  const galleryOf = (r) => (r.gallery || (C.GALLERY_IDS && C.GALLERY_IDS[r.id]) || [r.image]).map(imageUrl).filter(Boolean);

  /* ---------- Giờ Việt Nam ---------- */
  const vnMs = (d, h) => new Date(`${d}T00:00:00+07:00`).getTime() + h * H;
  const vnParts = (ms) => { const d = new Date(ms + 7 * H); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours() }; };
  const fmtDT = (ms) => { const p = vnParts(ms); return `${pad(p.h)}:00 ${pad(p.d)}/${pad(p.m)}`; };
  const todayStr = () => { const p = vnParts(Date.now()); return `${p.y}-${pad(p.m)}-${pad(p.d)}`; };
  const addDays = (dateStr, n) => { const p = vnParts(vnMs(dateStr, 12) + n * 24 * H); return `${p.y}-${pad(p.m)}-${pad(p.d)}`; };
  const fmtDateVi = (dateStr) => { const m = String(dateStr || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? `${m[3]}/${m[2]}/${m[1]}` : ''; };
  const maskDateVi = (value) => {
    const d = String(value || '').replace(/\D/g, '').slice(0, 8);
    return d.length <= 2 ? d : d.length <= 4 ? `${d.slice(0, 2)}/${d.slice(2)}` : `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
  };
  const parseDateVi = (value) => {
    const m = String(value || '').match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!m) return '';
    const day = +m[1], month = +m[2], year = +m[3];
    const test = new Date(Date.UTC(year, month - 1, day));
    if (test.getUTCFullYear() !== year || test.getUTCMonth() !== month - 1 || test.getUTCDate() !== day) return '';
    return `${year}-${pad(month)}-${pad(day)}`;
  };
  const isWeekend = (dateStr) => { const g = new Date(dateStr + 'T12:00:00Z').getUTCDay(); return g === 0 || g === 6; };

  /* ---------- Giá & lượt ở ---------- */
  const room = () => C.ROOMS.find(r => r.id === state.room);
  const pkgOf = (k) => C.PACKAGES.find(p => p.key === k);
  const priceOf = (r, p, dateStr) => { if (!r || !r.group) return null; const t = C.PRICES[r.group][p.key]; return Array.isArray(t) ? t[isWeekend(dateStr) ? 1 : 0] : t; };
  const depositOf = (total) => C.DEPOSIT_PERCENT >= 100 ? total : Math.min(total, Math.max(C.MIN_DEPOSIT, Math.round(total * C.DEPOSIT_PERCENT / 100 / 1000) * 1000));
  const startsOf = (p) => p.pick === 'hourly'
    ? Array.from({ length: C.HOURLY_START.to - C.HOURLY_START.from + 1 }, (_, i) => C.HOURLY_START.from + i)
    : p.pick === 'night' ? C.NIGHT_STARTS : [p.start];
  const stayOf = (p, dateStr, sh) => { const S = vnMs(dateStr, sh); return { S, E: S + p.hours * H }; };
  const conflictWith = (list, S, E) => list.some(b => S < Date.parse(b.end) && E + H > Date.parse(b.start));

  /* ---------- Scroll reveal ---------- */
  const io = new IntersectionObserver((entries, ob) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const d = +e.target.getAttribute('data-reveal-delay') || 0;
      setTimeout(() => e.target.classList.add('is-visible'), d);
      ob.unobserve(e.target);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
  document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el));

  /* ---------- Lớp dữ liệu: Apps Script hoặc DEMO (localStorage) ---------- */
  const LS = 'demo_bookings_nuc';
  const demoLoad = () => JSON.parse(localStorage.getItem(LS) || '[]');
  const demoSave = (l) => localStorage.setItem(LS, JSON.stringify(l));
  const activeB = (b) => b.status === 'paid' || (b.status === 'hold' && new Date(b.expires) > new Date());

  const api = {
    async list(roomId) {
      if (!C.API_URL) return demoLoad().filter(b => b.room === roomId && activeB(b)).map(b => ({ start: b.startISO, end: new Date(Date.parse(b.endISO) + H).toISOString() }));
      const from = addDays(todayStr(), -1), to = addDays(todayStr(), C.BOOK_AHEAD_DAYS + 3);
      const r = await fetch(`${C.API_URL}?action=bookings&room=${encodeURIComponent(roomId)}&from=${from}&to=${to}`);
      const j = await r.json();
      return j.bookings || [];
    },
    async create(p) {
      if (!C.API_URL) {
        const r = C.ROOMS.find(x => x.id === p.room), pk = pkgOf(p.pkg);
        const sh = p.startHour !== null && p.startHour !== undefined ? p.startHour : pk.start;
        const { S, E } = stayOf(pk, p.date, sh);
        const list = demoLoad();
        if (list.some(b => b.room === p.room && activeB(b) && conflictWith([{ start: b.startISO, end: new Date(Date.parse(b.endISO) + H).toISOString() }], S, E)))
          return { ok: false, error: 'Khung giờ vừa có người giữ. Bạn chọn lại giúp mình.' };
        const id = 'NS' + Math.random().toString(36).slice(2, 7).toUpperCase();
        const expires = new Date(Date.now() + C.HOLD_MINUTES * 60000).toISOString();
        const total = priceOf(r, pk, p.date);
        list.push({ id, room: p.room, startISO: new Date(S).toISOString(), endISO: new Date(E).toISOString(), status: 'hold', expires, name: p.name });
        demoSave(list);
        return { ok: true, id, expires, total, deposit: depositOf(total) };
      }
      const r = await fetch(C.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ action: 'create', ...p }) });
      return r.json();
    }
  };

  /* ---------- State ---------- */
  const state = { room: null, date: '', pkg: null, startHour: null, busy: [] };
  let selection = null;

  /* ---------- Phòng ---------- */
  $('roomGrid').innerHTML = C.ROOMS.map(r => {
    const from = r.group ? C.PRICES[r.group].h3 : null;
    const gallery = galleryOf(r);
    return `<label class="room-card" data-id="${r.id}">
      <input type="radio" name="room" value="${r.id}" class="room-card__input" ${r.bookable === false ? 'disabled' : ''}>
      <div class="room-card__photo" style="background-image:url('${gallery[0]}')"><span class="room-card__code">${r.id}</span><button type="button" class="room-card__details" data-room-details="${r.id}">Xem ảnh & chi tiết</button></div>
      <div class="room-card__body">
        <small class="room-card__property">${r.property || 'The Nexus'} · ${r.location || ''}</small>
        <h4>${r.name} <em>${r.tag}</em></h4>
        <p>${r.amenities.slice(0, 4).join(' · ')}</p>
        <b>${from ? `Từ ${fmtMoney(from)} / 3 giờ` : 'Đang cập nhật giá'}</b><span class="room-card__hint">${gallery.length} ảnh · Bấm để xem phòng</span>
      </div>
    </label>`;
  }).join('');
  const modal = $('roomModal');
  let modalRoom = null, modalIndex = 0;
  function renderRoomModal() {
    if (!modalRoom) return;
    const gallery = galleryOf(modalRoom);
    $('roomModalImage').src = gallery[modalIndex];
    $('roomModalImage').alt = `${modalRoom.name} — ảnh ${modalIndex + 1}`;
    $('roomModalCounter').textContent = `${modalIndex + 1} / ${gallery.length}`;
    $('roomModalPrev').hidden = gallery.length < 2;
    $('roomModalNext').hidden = gallery.length < 2;
    $('roomModalProperty').textContent = `${modalRoom.property || 'The Nexus'} · ${modalRoom.location || ''}`;
    $('roomModalTitle').textContent = modalRoom.name;
    $('roomModalTag').textContent = modalRoom.tag;
    $('roomModalAmenities').innerHTML = modalRoom.amenities.map(a => `<span>${a}</span>`).join('');
    $('roomModalNote').textContent = modalRoom.bookable === false ? 'Giá và lịch đặt trực tiếp đang được cập nhật. Anh/chị có thể xem phòng trước và gọi hotline để được giữ lịch.' : 'Chọn ngày và hình thức thuê ngay bên dưới để xem lịch trống và giữ phòng trong 10 phút.';
    $('roomModalBook').textContent = modalRoom.bookable === false ? 'Gọi hotline để được tư vấn' : 'Chọn phòng này để đặt →';
  }
  function openRoomModal(id) {
    modalRoom = C.ROOMS.find(r => r.id === id); modalIndex = 0; renderRoomModal();
    modal.hidden = false; modal.setAttribute('aria-hidden', 'false'); document.body.classList.add('modal-open');
  }
  function closeRoomModal() { modal.hidden = true; modal.setAttribute('aria-hidden', 'true'); document.body.classList.remove('modal-open'); }
  function selectRoom(input) {
    if (!input || input.disabled) return;
    input.checked = true;
    state.room = input.value; state.pkg = null; state.startHour = null;
    document.querySelectorAll('.room-card').forEach(c => c.classList.toggle('is-active', c.dataset.id === state.room));
    $('roomErr').hidden = true;
    $('availNote').textContent = 'Đang tải giá và giờ trống...';
    refreshBusy();
  }
  $('roomGrid').addEventListener('click', (e) => {
    const details = e.target.closest('[data-room-details]');
    if (details) { e.preventDefault(); e.stopPropagation(); openRoomModal(details.dataset.roomDetails); }
  });
  document.querySelectorAll('[data-close-room-modal]').forEach(el => el.addEventListener('click', closeRoomModal));
  $('roomModalPrev').addEventListener('click', () => { const g = galleryOf(modalRoom); modalIndex = (modalIndex - 1 + g.length) % g.length; renderRoomModal(); });
  $('roomModalNext').addEventListener('click', () => { const g = galleryOf(modalRoom); modalIndex = (modalIndex + 1) % g.length; renderRoomModal(); });
  $('roomModalBook').addEventListener('click', () => { closeRoomModal(); if (modalRoom.bookable === false) { window.location.href = `tel:${C.HOTLINE}`; return; } const input = document.querySelector(`input[name="room"][value="${modalRoom.id}"]`); selectRoom(input); $('chon-phong').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeRoomModal(); });
  $('roomGrid').addEventListener('change', (e) => {
    if (!e.target.matches('input[name="room"]') || e.target.disabled) return;
    selectRoom(e.target);
  });

  /* ---------- Ngày ---------- */
  const today = todayStr();
  const maxDate = addDays(today, C.BOOK_AHEAD_DAYS);
  const dateInput = $('stay_date');
  const dateDisplay = $('stay_date_display');
  const dateField = $('stayDateField');
  const dateErr = $('dateErr');
  dateInput.min = today;
  dateInput.max = maxDate;
  dateInput.value = today;
  dateDisplay.value = fmtDateVi(today);
  state.date = today;
  let lastValidDate = today;
  const setDate = (iso, showError = true) => {
    const valid = !!iso && iso >= today && iso <= maxDate;
    dateField.classList.toggle('error', !valid && showError);
    dateErr.hidden = valid || !showError;
    state.date = valid ? iso : '';
    if (valid) {
      lastValidDate = iso;
      dateInput.value = iso;
      dateDisplay.value = fmtDateVi(iso);
    }
    state.startHour = null;
    render();
    return valid;
  };
  dateDisplay.addEventListener('input', () => {
    dateDisplay.value = maskDateVi(dateDisplay.value);
    const iso = parseDateVi(dateDisplay.value);
    if (dateDisplay.value.length === 10) setDate(iso);
    else {
      dateField.classList.remove('error');
      dateErr.hidden = true;
      state.date = '';
      state.startHour = null;
      render();
    }
  });
  dateDisplay.addEventListener('blur', () => {
    const iso = parseDateVi(dateDisplay.value);
    if (!setDate(iso)) setDate(lastValidDate, false);
  });
  dateInput.addEventListener('change', () => setDate(dateInput.value));
  $('stay_date_picker').addEventListener('click', () => {
    dateInput.value = state.date || today;
    if (typeof dateInput.showPicker === 'function') dateInput.showPicker();
    else dateInput.click();
  });

  /* ---------- Render gói + giờ ---------- */
  function optionStatus(p) {
    const date = state.date;
    return startsOf(p).filter(sh => {
      const { S, E } = stayOf(p, date, sh);
      return S >= Date.now() && !conflictWith(state.busy, S, E);
    });
  }

  function render() {
    selection = null;
    $('slotErr').hidden = true;
    const r = room(), ready = !!(r && state.date);

    if (ready && !r.group) {
      $('pkgList').innerHTML = '<p class="muted">Phòng này đã có trên hệ thống để khách xem trước. Giá và lịch đặt trực tiếp đang được cập nhật; vui lòng gọi hotline để giữ phòng.</p>';
      $('chipsWrap').hidden = true;
      $('priceBox').hidden = true;
      $('availNote').textContent = 'Giá phòng đang cập nhật. Gọi hotline để được tư vấn và giữ phòng.';
      return;
    }

    $('pkgList').innerHTML = C.PACKAGES.map(p => {
      const free = ready ? optionStatus(p) : [];
      const full = ready && !free.length;
      // Gói "day" bị khóa vào T7-CN
      const isWeekendBlocked = ready && p.key === 'day' && isWeekend(state.date);
      const price = ready ? priceOf(r, p, state.date) : null;
      const weekend = ready && Array.isArray(C.PRICES[r.group][p.key]) && isWeekend(state.date);

      const isDisabled = !ready || full || isWeekendBlocked;
      // Nếu kín lịch thực → "Hết chỗ"; nếu chỉ bị khóa cuối tuần → vẫn hiện giá nhưng mờ
      const priceDisplay = (full && !isWeekendBlocked) ? '<em>Hết chỗ</em>' : (price ? fmtMoney(price) : '—');

      return `<button type="button" class="pkg${state.pkg === p.key ? ' is-active' : ''}" data-k="${p.key}" ${isDisabled ? 'disabled' : ''}>
        <span class="pkg__main"><b>${p.label}</b><small>${p.desc}${weekend && !isWeekendBlocked ? ' · giá T7–CN' : ''}</small></span>
        <span class="pkg__price">${ready ? priceDisplay : '—'}</span>
      </button>`;
    }).join('');

    $('pkgList').querySelectorAll('.pkg').forEach(b => b.addEventListener('click', () => {
      state.pkg = b.dataset.k; state.startHour = null; render();
    }));

    // Chip giờ vào
    const p = state.pkg ? pkgOf(state.pkg) : null;
    if (ready && p && p.pick) {
      const free = optionStatus(p);
      $('chipsWrap').hidden = false;
      $('chipsLabel').textContent = p.pick === 'night' ? 'Giờ vào (ở 12 tiếng)' : 'Giờ bắt đầu';
      $('chips').innerHTML = startsOf(p).map(sh => {
        const ok = free.includes(sh);
        const { E } = stayOf(p, state.date, sh);
        return `<button type="button" class="chip${state.startHour === sh ? ' is-active' : ''}${ok ? '' : ' is-full'}" data-h="${sh}" ${ok ? '' : 'disabled'}>
          <b>${sh === 24 ? '24h' : pad(sh) + 'h'}</b><small>→ ${pad(vnParts(E).h)}h</small></button>`;
      }).join('');
      $('chips').querySelectorAll('.chip').forEach(b => b.addEventListener('click', () => { state.startHour = +b.dataset.h; render(); }));
    } else {
      $('chipsWrap').hidden = true;
    }

    // Lựa chọn hợp lệ
    if (ready && p) {
      const sh = p.pick ? state.startHour : p.start;
      if (sh !== null && sh !== undefined) {
        const { S, E } = stayOf(p, state.date, sh);
        const total = priceOf(r, p, state.date);
        selection = { pkg: p.key, startHour: sh, S, E, total, deposit: depositOf(total), label: `${p.label} · ${fmtDT(S)} → ${fmtDT(E)}` };
      }
    }

    $('availNote').textContent = !r ? 'Chọn phòng để xem giá và giờ trống.'
      : !p ? 'Chọn hình thức thuê. Giữa hai lượt khách luôn chừa 1 tiếng dọn phòng.'
      : p.pick && !selection ? 'Chọn giờ vào để xem giá.' : 'Giữa hai lượt khách luôn chừa 1 tiếng dọn phòng.';

    if (selection) {
      $('priceTime').textContent = `${fmtDT(selection.S)} → ${fmtDT(selection.E)}`;
      if ($('priceTotal')) $('priceTotal').textContent = fmtMoney(selection.total);
      if ($('priceDeposit')) $('priceDeposit').textContent = fmtMoney(selection.deposit);
    }
    $('priceBox').hidden = !selection;
  }

  const showErr = (msg) => { $('slotErr').textContent = msg; $('slotErr').hidden = false; };

  async function refreshBusy() {
    if (!room()) { render(); return; }
    try { state.busy = await api.list(room().id); } catch(e) { state.busy = []; }
    render();
  }
  render();

  /* ---------- Submit ---------- */
  const setErr = (el, on) => { const f = el.closest('.field'); f.classList.toggle('error', on); const e = f.querySelector('.field__err'); if (e) e.hidden = !on; };
  let current = null, timer = null;

  $('bookingForm').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if ($('hp').value) return;
    let ok = true;
    if (!state.room) { $('roomErr').hidden = false; ok = false; }
    const nm = $('name'); setErr(nm, !nm.value.trim()); ok = ok && !!nm.value.trim();
    const ph = $('phone'); const phOk = /^0\d{9}$/.test(ph.value.replace(/\s/g, '')); setErr(ph, !phOk); ok = ok && phOk;
    if (!selection) { showErr('Bạn chọn giúp hình thức thuê và giờ còn trống.'); ok = false; }
    const guests = +$('adults').value + +$('children').value;
    if (guests > C.MAX_GUESTS) { showErr(`Căn này tối đa ${C.MAX_GUESTS} khách. Cần thêm người, bạn gọi hotline giúp The Nexus nhé.`); ok = false; }
    if (!ok) return;

    const btn = $('submitBtn');
    btn.disabled = true;
    btn.firstElementChild.textContent = 'Đang giữ phòng...';
    $('formError').hidden = true;

    const payload = {
      room: state.room,
      pkg: selection.pkg,
      date: state.date,
      startHour: selection.startHour,
      adults: +$('adults').value,
      children: +$('children').value,
      name: nm.value.trim(),
      phone: ph.value.replace(/\s/g, ''),
      note: $('special_requests').value.trim()
    };

    try {
      const res = await api.create(payload);
      if (!res.ok) {
        $('formError').textContent = res.error || 'Không giữ được phòng.';
        $('formError').hidden = false;
        await refreshBusy();
        return;
      }
      current = { ...payload, id: res.id, expires: new Date(res.expires), deposit: res.deposit, total: res.total };
      showHold();
    } catch(e) {
      $('formError').textContent = 'Lỗi kết nối, bạn thử lại giúp mình.';
      $('formError').hidden = false;
    } finally {
      btn.disabled = false;
      btn.firstElementChild.textContent = 'Tạo phiên thanh toán 10 phút';
    }
  });

  function showHold() {
    $('bookingForm').hidden = true;
    $('expiredState').hidden = true;
    $('successState').hidden = false;

    $('holdSummary').textContent = `${room().name} · ${selection.label} · Tổng ${fmtMoney(current.total)}`;

    // Hiển thị mã đặt phòng
    var codeEl = document.getElementById('holdCodeDisplay');
    if (codeEl) codeEl.textContent = current.id;

    // VietQR thanh toán đủ 100%, nội dung gắn đúng mã booking để vận hành đối chiếu.
    var paymentContent = 'THE NEXUS ' + current.id;
    var qrUrl = 'https://img.vietqr.io/image/' + C.BANK.bin + '-' + C.BANK.account + '-compact2.png' +
      '?amount=' + encodeURIComponent(current.total) +
      '&addInfo=' + encodeURIComponent(paymentContent) +
      '&accountName=' + encodeURIComponent(C.BANK.name);
    $('paymentQr').src = qrUrl;
    $('paymentAmount').textContent = fmtMoney(current.total);
    $('paymentContent').textContent = paymentContent;
    $('paymentBank').textContent = C.BANK.name + ' · ' + C.BANK.account;

    // Zalo cá nhân chỉ nhận mã/biên nhận. Nhân viên vẫn phải đối chiếu giao dịch thật.
    var zaloNumber = C.OPERATIONS_ZALO || C.HOTLINE;
    var msg = [
      'Chào The Nexus, mình đã tạo phiên thanh toán trên web.',
      'Mã: ' + current.id,
      'Phòng: ' + room().name,
      'Lịch: ' + selection.label,
      'Số tiền cần thanh toán đủ 100%: ' + fmtMoney(current.total),
      'SĐT khách: ' + current.phone,
      'Mình sẽ gửi biên nhận tại đây, nhờ bộ phận vận hành kiểm tra và xác nhận booking.'
    ].join('\n');
    current.zaloMessage = msg;
    var zaloLink = 'https://zalo.me/' + zaloNumber;
    $('zaloBtn').href = zaloLink;
    $('zaloCopyStatus').textContent = 'Khi bấm mở Zalo, hệ thống sẽ sao chép sẵn mã và thông tin booking để bạn chỉ cần dán rồi gửi.';

    $('successState').scrollIntoView({ behavior: 'smooth', block: 'center' });

    clearInterval(timer);
    const tick = () => {
      const left = Math.max(0, current.expires - Date.now());
      $('holdCountdown').textContent = `${pad(Math.floor(left / 60000))}:${pad(Math.floor(left / 1000) % 60)}`;
      if (!left) { clearInterval(timer); $('successState').hidden = true; $('expiredState').hidden = false; }
    };
    tick();
    timer = setInterval(tick, 1000);
  }

  $('zaloBtn').addEventListener('click', () => {
    if (!current || !current.zaloMessage) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(current.zaloMessage).then(() => {
        $('zaloCopyStatus').textContent = 'Đã sao chép nội dung booking. Nếu Zalo chưa tự điền, bạn chỉ cần dán rồi bấm Gửi.';
      }).catch(() => {
        $('zaloCopyStatus').textContent = 'Zalo đã mở. Nếu chưa có nội dung, hãy gửi mã booking hiển thị phía trên.';
      });
    }
  });

  $('retryBtn').addEventListener('click', () => {
    $('expiredState').hidden = true;
    $('bookingForm').hidden = false;
    refreshBusy();
    document.getElementById('chon-phong').scrollIntoView({ behavior: 'smooth' });
  });
});
