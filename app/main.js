(() => {
  "use strict";

  const speech = window.chatovoiceSpeech;
  const storageKey = "chatovoice.history.v1";
  const limit = 100;
  const form = document.querySelector("#composer");
  const input = document.querySelector("#message");
  const submit = document.querySelector("#speak");
  const voice = document.querySelector("#voice");
  const status = document.querySelector("#status");
  const historyList = document.querySelector("#history");
  const empty = document.querySelector("#empty");
  const count = document.querySelector("#count");
  const storageMessage = document.querySelector("#storage-message");
  let busy = false;
  let composing = false;
  let draftVersion = 0;
  let probeVersion = 0;
  let voiceAfterFailure = false;
  let history = loadHistory();

  function loadHistory() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
      return Array.isArray(saved)
        ? saved.filter((item) => typeof item === "string" && item.trim()).slice(0, limit)
        : [];
    } catch {
      storageMessage.hidden = false;
      return [];
    }
  }

  function remember(text) {
    history = [text, ...history.filter((item) => item !== text)].slice(0, limit);
    try {
      localStorage.setItem(storageKey, JSON.stringify(history));
      storageMessage.hidden = true;
    } catch {
      storageMessage.hidden = false;
    }
    renderHistory();
  }

  function renderHistory() {
    empty.hidden = history.length > 0;
    count.textContent = history.length ? history.length + "件" : "";
    historyList.replaceChildren();
    history.forEach((text, index) => {
      const row = document.createElement("li");
      const paragraph = document.createElement("p");
      paragraph.id = "entry-" + index;
      paragraph.textContent = text;
      const actions = document.createElement("div");
      actions.className = "entry-actions";

      const replay = document.createElement("button");
      replay.type = "button";
      replay.textContent = "再生";
      replay.setAttribute("aria-describedby", paragraph.id);
      replay.addEventListener("click", () => read(text, false));
      const reuse = document.createElement("button");
      reuse.type = "button";
      reuse.textContent = "入力欄へ";
      reuse.setAttribute("aria-describedby", paragraph.id);
      reuse.addEventListener("click", () => {
        input.value = text;
        draftVersion++;
        input.focus();
        input.setSelectionRange(text.length, text.length);
      });
      actions.append(replay, reuse);
      row.append(paragraph, actions);
      historyList.append(row);
    });
  }

  function setStatus(message, error = false) {
    status.textContent = message;
    status.dataset.error = String(error);
  }

  function setVoice(speaker) {
    voice.dataset.engine = speaker === null ? "device" : "voicevox";
    voice.textContent = speaker !== null
      ? "ずんだもん · VOICEVOX"
      : speech.localVoice() ? "端末の日本語音声" : "日本語音声を確認できません";
  }

  function setBusy(next) {
    busy = next;
    submit.disabled = next;
    for (const replay of historyList.querySelectorAll(".entry-actions button:first-child")) {
      replay.disabled = next;
    }
  }

  async function read(text, fromComposer) {
    if (busy) return;
    if (!text) {
      setStatus("読み上げる文章を入力してください。", true);
      input.focus();
      return;
    }

    const version = draftVersion;
    probeVersion++;
    setBusy(true);
    setStatus("音声を準備しています…");
    try {
      const speaker = await speech.findZundamon();
      let audio;
      if (speaker !== null) {
        try {
          audio = await speech.synthesize(text, speaker);
        } catch {
          voiceAfterFailure = true;
        }
      }

      if (audio) {
        voiceAfterFailure = false;
        setVoice(speaker);
        setStatus("ずんだもんで読み上げ中…");
        await speech.playAudio(audio);
      } else {
        const fallback = await speech.waitForLocalVoice();
        setVoice(null);
        setStatus("端末の音声で読み上げ中…");
        await speech.speakLocally(text, fallback);
      }

      if (fromComposer) {
        if (draftVersion === version) input.value = "";
        remember(text);
      }
      setStatus("読み上げが完了しました。");
    } catch (error) {
      setStatus(error.message, true);
    } finally {
      setBusy(false);
    }
  }

  input.addEventListener("input", () => { draftVersion++; });
  input.addEventListener("compositionstart", () => { composing = true; });
  input.addEventListener("compositionend", () => { composing = false; });
  input.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.shiftKey || composing || event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    if (!event.repeat && !busy) form.requestSubmit();
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (composing || busy) return;
    input.focus();
    read(input.value.trim(), true);
  });

  async function refreshVoice() {
    if (busy) return;
    const version = ++probeVersion;
    const speaker = await speech.findZundamon();
    if (!busy && probeVersion === version) setVoice(voiceAfterFailure ? null : speaker);
  }

  window.addEventListener("focus", refreshVoice);
  window.speechSynthesis?.addEventListener("voiceschanged", () => {
    if (!busy && voice.dataset.engine === "device") setVoice(null);
  });

  renderHistory();
  refreshVoice();
})();
