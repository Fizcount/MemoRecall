let typingAudio = null;

export const playSound = (name) => {
  if (name === "typing") {
    playTypingSound();
    return;
  }

  const audio = new Audio(`/sounds/${name}.mp3`);
  audio.volume = 0.4;
  audio.play().catch(() => {});
};

// -------------------------------------
// TYPING SOUND SYSTEM
// -------------------------------------

function playTypingSound() {
  // kalau sudah play → jangan dobel
  if (typingAudio) return;

  typingAudio = new Audio(`/sounds/typing.mp3`);
  typingAudio.volume = 0.35;
  typingAudio.loop = true;

  typingAudio.play().catch(() => {});
}

export const stopTypingSound = () => {
  if (typingAudio) {
    typingAudio.pause();
    typingAudio.currentTime = 0;
    typingAudio = null;
  }
};
