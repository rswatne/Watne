(function (root) {
    let pdfjsPromise = null;

    root.loadWatnePdfJs = function () {
        if (root.pdfjsLib) return Promise.resolve(root.pdfjsLib);
        if (!pdfjsPromise) {
            pdfjsPromise = import('/assets/pdfjs/pdf.min.mjs')
                .then((pdfjs) => {
                    if (typeof pdfjs.getDocument !== 'function') {
                        throw new Error('The local PDF.js module did not expose getDocument.');
                    }
                    pdfjs.GlobalWorkerOptions.workerSrc = '/assets/pdfjs/pdf.worker.min.mjs';
                    root.pdfjsLib = pdfjs;
                    return pdfjs;
                })
                .catch((error) => {
                    pdfjsPromise = null;
                    throw error;
                });
        }
        return pdfjsPromise;
    };
})(window);
