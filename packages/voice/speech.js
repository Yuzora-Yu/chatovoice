(() => {
  "use strict";

  const engine = "http://127.0.0.1:50021";
  const speakerUuid = "388f246b-8c41-4ac1-8e2d-5d79f3ff56d9";

  async function request(path, options = {}, timeout = 1500) {
    const response = await fetch(engine + path, {
      ...options,
      cache: "no-store",
      signal: AbortSignal.timeout(timeout),
    });
    if (!response.ok) throw new Error("VOICEVOX に接続できませんでした。");
    return response;
  }

  async function findZundamon() {
    try {
      const speakers = await (await request("/speakers")).json();
      const zundamon = speakers.find(({ speaker_uuid }) => speaker_uuid === speakerUuid);
      return zundamon?.styles.find(({ name }) => name === "ノーマル")?.id ?? null;
    } catch {
      return null;
    }
  }

  async function synthesize(text, speaker) {
    const parameters = new URLSearchParams({ text, speaker });
    const query = await (await request("/audio_query?" + parameters, { method: "POST" }, 15000)).json();
    const response = await request("/synthesis?speaker=" + speaker, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(query),
    }, 60000);
    return response.blob();
  }

  async function playAudio(blob) {
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    try {
      await new Promise((resolve, reject) => {
        audio.onended = resolve;
        audio.onerror = () => reject(new Error("ずんだもんの音声を再生できませんでした。"));
        audio.play().catch(() => reject(new Error("ずんだもんの音声を再生できませんでした。")));
      });
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function localVoice() {
    return window.speechSynthesis?.getVoices().find(
      (voice) => voice.localService && /^ja(?:[-_]|$)/i.test(voice.lang),
    );
  }

  function waitForLocalVoice() {
    const voice = localVoice();
    const synthesis = window.speechSynthesis;
    if (voice || !synthesis) return Promise.resolve(voice);

    return new Promise((resolve) => {
      function finish() {
        clearTimeout(timer);
        synthesis.removeEventListener("voiceschanged", onVoicesChanged);
        resolve(localVoice());
      }

      function onVoicesChanged() {
        if (localVoice()) finish();
      }

      const timer = setTimeout(finish, 800);
      synthesis.addEventListener("voiceschanged", onVoicesChanged);
    });
  }

  async function speakLocally(text, voice) {
    if (!voice) {
      throw new Error("ずんだもんに接続できません。VOICEVOXを起動するか、端末に日本語音声を追加してください。");
    }

    for (const sentence of text.split(/(?<=[。！？!?])|\n+/u)) {
      const characters = Array.from(sentence.trim());
      for (let offset = 0; offset < characters.length; offset += 120) {
        const segment = characters.slice(offset, offset + 120).join("");
        await new Promise((resolve, reject) => {
          const utterance = new SpeechSynthesisUtterance(segment);
          utterance.voice = voice;
          utterance.lang = voice.lang;
          utterance.onend = resolve;
          utterance.onerror = () => reject(new Error("端末の日本語音声で読み上げできませんでした。"));
          speechSynthesis.speak(utterance);
        });
      }
    }
  }

  window.chatovoiceSpeech = {
    findZundamon,
    synthesize,
    playAudio,
    localVoice,
    waitForLocalVoice,
    speakLocally,
  };
})();
