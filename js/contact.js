document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('.contact-form');
    const status = document.getElementById('form-status');
    if (!form || !status) return;

    // Show success message after FormSubmit redirects back.
    const params = new URLSearchParams(window.location.search);
    if (params.get('terkirim') === '1' || params.get('success') === 'true') {
        status.innerHTML = `
            <div class="form-alert form-alert--success">
                <i class="fas fa-check-circle" aria-hidden="true"></i>
                Pesan berhasil dikirim. Terima kasih!
            </div>
        `;
        // Clean URL without reloading.
        if (window.history.replaceState) {
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }

    form.addEventListener('submit', (e) => {
        const action = form.getAttribute('action');
        const btn = form.querySelector('button[type="submit"]');
        if (!btn) return;

        // FormSubmit works via normal form submission + redirect.
        if (action && action.includes('formsubmit.co')) {
            btn.disabled = true;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Mengirim...';
            form.setAttribute('aria-busy', 'true');
            status.innerHTML = `
                <div class="form-alert form-alert--success">
                    <i class="fas fa-paper-plane" aria-hidden="true"></i>
                    Mengalihkan ke halaman pengiriman...
                </div>
            `;
            return;
        }

        // Fallback for Formspree or other fetch-based endpoints.
        e.preventDefault();
        submitViaFetch(form, status);
    });
});

async function submitViaFetch(form, status) {
    const btn = form.querySelector('button[type="submit"]');
    const originalHTML = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Mengirim...';
    status.innerHTML = '';

    const action = form.getAttribute('action');
    if (!action || action.includes('YOUR_FORM_ID')) {
        status.innerHTML = `
            <div class="form-alert form-alert--error">
                <i class="fas fa-exclamation-triangle"></i>
                Endpoint form belum diatur. Periksa pengaturan di contact.html.
            </div>
        `;
        btn.disabled = false;
        btn.innerHTML = originalHTML;
        return;
    }

    try {
        const response = await fetch(action, {
            method: 'POST',
            body: new FormData(form),
            headers: { Accept: 'application/json' }
        });

        if (response.ok) {
            status.innerHTML = `
                <div class="form-alert form-alert--success">
                    <i class="fas fa-check-circle"></i>
                    Pesan berhasil dikirim. Terima kasih!
                </div>
            `;
            form.reset();
        } else {
            const data = await response.json().catch(() => ({}));
            status.innerHTML = `
                <div class="form-alert form-alert--error">
                    <i class="fas fa-exclamation-triangle"></i>
                    Gagal mengirim: ${data.error || 'Silakan coba lagi.'}
                </div>
            `;
        }
    } catch (err) {
        status.innerHTML = `
            <div class="form-alert form-alert--error">
                <i class="fas fa-exclamation-triangle"></i>
                Terjadi kesalahan jaringan. Silakan coba lagi.
            </div>
        `;
    } finally {
        btn.disabled = false;
        btn.innerHTML = originalHTML;
    }
}
