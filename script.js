
const tracks = [
  { name: "Track 1", src: "songs/song1.mp3", color: "#ff9a9e", art: "songs/art1.jpg" },
  { name: "Track 2", src: "songs/song2.mp3", color: "#a18cd1", art: "songs/art2.jpg" },
  { name: "Track 3", src: "songs/song3.mp3", color: "#fad0c4", art: "songs/art3.jpg" }
];

const audio = document.getElementById("audio");
const trackName = document.getElementById("track-name");
const albumImg = document.getElementById("album-img");
const playBtn = document.getElementById("play");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const loopBtn = document.getElementById("loop");
const shuffleBtn = document.getElementById("shuffle");
const progress = document.getElementById("progress");
const trackList = document.getElementById("track-list");
const volumeControl = document.getElementById("volume");
const body = document.body;
const canvas = document.getElementById("visualizer");
const ctx = canvas.getContext("2d");

let currentTrack = 0;
let isPlaying = false;
let isLoop = false;
let isShuffle = false;


const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
const analyser = audioCtx.createAnalyser();
const source = audioCtx.createMediaElementSource(audio);
source.connect(analyser);
analyser.connect(audioCtx.destination);
analyser.fftSize = 64;

const bufferLength = analyser.frequencyBinCount;
const dataArray = new Uint8Array(bufferLength);


tracks.forEach((track, index) => {
  const li = document.createElement("li");
  li.textContent = track.name;
  li.addEventListener("click", () => {
    currentTrack = index;
    loadTrack();
    playTrack();
  });
  trackList.appendChild(li);
});


function loadTrack() {
  audio.src = tracks[currentTrack].src;
  trackName.textContent = tracks[currentTrack].name;
  albumImg.src = tracks[currentTrack].art;
  body.style.background = `linear-gradient(135deg, ${tracks[currentTrack].color}, #fff)`;
  progress.value = 0;
}


function playTrack() {
  audio.play();
  audioCtx.resume();
  isPlaying = true;
  playBtn.textContent = "⏸️";
}
function pauseTrack() {
  audio.pause();
  isPlaying = false;
  playBtn.textContent = "▶️";
}
playBtn.addEventListener("click", () => {
  isPlaying ? pauseTrack() : playTrack();
});


prevBtn.addEventListener("click", () => {
  currentTrack = (currentTrack - 1 + tracks.length) % tracks.length;
  loadTrack();
  playTrack();
});
nextBtn.addEventListener("click", () => {
  if (isShuffle) currentTrack = Math.floor(Math.random() * tracks.length);
  else currentTrack = (currentTrack + 1) % tracks.length;
  loadTrack();
  playTrack();
});


loopBtn.addEventListener("click", () => {
  isLoop = !isLoop;
  loopBtn.style.background = isLoop ? "#2ecc71" : "#3498db";
});
shuffleBtn.addEventListener("click", () => {
  isShuffle = !isShuffle;
  shuffleBtn.style.background = isShuffle ? "#9b59b6" : "#3498db";
});


audio.addEventListener("timeupdate", () => {
  if (audio.duration) progress.value = (audio.currentTime / audio.duration) * 100;
});
progress.addEventListener("input", () => {
  audio.currentTime = (progress.value / 100) * audio.duration;
});


volumeControl.addEventListener("input", () => {
  audio.volume = volumeControl.value;
});


audio.addEventListener("ended", () => {
  if (isLoop) playTrack();
  else nextBtn.click();
});


function animate() {
  requestAnimationFrame(animate);
  analyser.getByteFrequencyData(dataArray);
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const barWidth = canvas.width / bufferLength;
  let x = 0;
  for (let i = 0; i < bufferLength; i++) {
    const barHeight = dataArray[i];
    ctx.fillStyle = `rgb(${barHeight+100},50,200)`;
    ctx.fillRect(x, canvas.height - barHeight, barWidth - 2, barHeight);
    x += barWidth;
  }
}
animate();


loadTrack();
