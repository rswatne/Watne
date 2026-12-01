// PWA INSTALLER LOGIC
function oppdaterPwaManifest() {
    const manifestLink = document.getElementById('pwa-manifest');
    if (manifestLink) {
        manifestLink.href = "/manifest.json";
    }
}
oppdaterPwaManifest();

let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
});

function apnePwaModal() {
    const modal = document.getElementById('pwa-modal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        window.focusDialog(modal, 'button[onclick="utlosPwaInstallasjon()"]');
        dyttHistorikkState();
    }
}

function lukkPwaModal(fraPopstate = false) {
    const modal = document.getElementById('pwa-modal');
    if (modal && !modal.classList.contains('hidden')) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        window.restoreDialogFocus(modal);
        if (!fraPopstate) dyttHistorikkState();
    }
}

function utlosPwaInstallasjon() {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then((choiceResult) => {
            if (choiceResult.outcome === 'accepted') {
                visToast("App installert!");
                lukkPwaModal();
            }
            deferredPrompt = null;
        }).catch((error) => {
            console.error("PWA installation prompt failed:", error);
            visToast("Kunne ikke starte installasjonen.", "error");
            deferredPrompt = null;
        });
    } else {
        visToast("Installasjon utløses automatisk av nettleseren. Hvis knappen ikke reagerer, bruk menyen øverst til høyre (⋮) og velg 'Installer app'.", "brand");
    }
}
