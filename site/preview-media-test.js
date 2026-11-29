function createTone() {
  const rate = 44100;
  const frames = rate * 4;
  const wav = new DataView(new ArrayBuffer(44 + frames * 2));
  function writeText(offset, text) {
    for (const [index, character] of [...text].entries()) wav.setUint8(offset + index, character.charCodeAt(0));
  }
  writeText(0, "RIFF");
  wav.setUint32(4, 36 + frames * 2, true);
  writeText(8, "WAVEfmt ");
  wav.setUint32(16, 16, true);
  wav.setUint16(20, 1, true);
  wav.setUint16(22, 1, true);
  wav.setUint32(24, rate, true);
  wav.setUint32(28, 2 * rate, true);
  wav.setUint16(32, 2, true);
  wav.setUint16(34, 16, true);
  writeText(36, "data");
  wav.setUint32(40, 2 * frames, true);
  for (let i = 0; i < frames; i++) {
    const fade = Math.min(1, i / 900, (frames - 1 - i) / 900);
    wav.setInt16(44 + 2 * i, 3000 * fade * Math.sin(2 * Math.PI * 440 * i / rate), true);
  }
  return new File([wav.buffer], "synthetic.wav", { type: "audio/wav" });
}

async function makeMp3(file) {
  const worker = new Worker(new URL("./assets/encoder.worker-BqJYAsIa.js", import.meta.url), { type: "module" });
  try {
    const bytes = await new Promise((resolve, reject) => {
      worker.onerror = event => reject(new Error(event.message));
      worker.onmessage = ({ data }) => {
        if (data.type === "error") reject(new Error(data.message));
        if (data.type === "done") resolve(data.mp3);
      };
      worker.postMessage({ file, purpose: "publish", mono: true, bitrate: 64, dsp: {} });
    });
    return new Blob([bytes], { type: "audio/mpeg" });
  } finally {
    worker.terminate();
  }
}

async function makeMp4(file, status) {
  const { generateLongVideo } = await import("./assets/longVideo-DbCV1iY7.js");
  const result = await generateLongVideo({
    file, title: "書き出し試験", number: "TEST", height: 360, signal: new AbortController().signal,
    onProgress: progress => { status.textContent = "生成中… " + Math.round(progress * 100) + "%"; },
  });
  try {
    return new Blob([await result.file.arrayBuffer()], { type: "video/mp4" });
  } finally {
    await navigator.storage.getDirectory().then(dir => dir.removeEntry(result.file.name)).catch(() => {});
  }
}

function bind(format, generate) {
  const button = document.querySelector("#" + format + "-run");
  const status = document.querySelector("#" + format + "-status");
  const preview = document.querySelector("#" + format + "-preview");
  const save = document.querySelector("#" + format + "-save");
  let url;
  button.addEventListener("click", async () => {
    button.disabled = true;
    preview.hidden = save.hidden = true;
    if (url) {
      preview.removeAttribute("src");
      preview.load();
      URL.revokeObjectURL(url);
      url = undefined;
    }
    status.textContent = "生成中…";
    try {
      const blob = await generate(createTone(), status);
      if (!blob.size) throw new Error("出力が空です");
      url = URL.createObjectURL(blob);
      preview.src = save.href = url;
      preview.hidden = save.hidden = false;
      status.textContent = format.toUpperCase() + "生成成功 · " + blob.size.toLocaleString("ja-JP") + " バイト";
    } catch (error) {
      status.textContent = format.toUpperCase() + "生成失敗 · " + error.name + " · " + error.message;
    } finally {
      button.disabled = false;
    }
  });
}
bind("mp3", makeMp3);
bind("mp4", makeMp4);
