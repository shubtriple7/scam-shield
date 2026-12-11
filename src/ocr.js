export async function recognizeScreenshot(file, onProgress) {
  const { createWorker } = await import('tesseract.js');
  const root = new URL(import.meta.env.BASE_URL + 'ocr/', location.origin);
  const worker = await createWorker('eng', 1, {
    workerPath: new URL('worker.min.js', root).href,
    langPath: root.href,
    corePath: root.href,
    cacheMethod: 'none',
    logger: ({ status, progress }) => {
      if (status === 'recognizing text') onProgress(Math.round(progress * 100));
    },
  });
  try {
    const { data } = await worker.recognize(file);
    return data.text.trim();
  } finally {
    await worker.terminate();
  }
}
