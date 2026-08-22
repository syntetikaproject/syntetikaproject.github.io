document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('.contact-form');
    const status = document.getElementById('form-status');
    if (!form || !status) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = form.querySelector('button[type="submit"]');
        const originalHTML = btn.innerHTML;

        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Mengirim...';
        status.innerHTML = '';

        const action = form.getAttribute('action');
        if (action.includes('YOUR_FORM_ID')) {
            status.innerHTML = `
                <div class="form-alert form-alert--error">
                    <i class="fas fa-exclamation-triangle"></i>
                    Formspree endpoint belum diatur. Ganti <code>YOUR_FORM_ID</code> di <code>contact.html</code>.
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
    });
});
