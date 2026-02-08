
  /*const video = document.getElementById("video");
  const transcriptDiv = document.getElementById("transcript");

  fetch("subtitles.vtt")
    .then(res => res.text())
    .then(vtt => {
      const lines = vtt.split("\n");
      const cues = [];

      for (let i = 0; i < lines.length; i++) {
        if (lines[i].includes("-->")) {
          const start = toSeconds(lines[i].split(" --> ")[0]);
          const text = lines[i + 1];
          cues.push({ start, text });
        }
      }

      cues.forEach(cue => {
        const div = document.createElement("div");
        div.className = "cue";
        div.textContent = cue.text;

        div.onclick = () => {
          video.currentTime = cue.start;
          video.play();
        };

        transcriptDiv.appendChild(div);
        cue.element = div;
      });

      video.addEventListener("timeupdate", () => {
        cues.forEach(cue => {
          if (
            video.currentTime >= cue.start &&
            video.currentTime < cue.start + 3
          ) {
            cue.element.classList.add("active");
          } else {
            cue.element.classList.remove("active");
          }
        });
      });
    });

  function toSeconds(time) {
    const parts = time.split(":");
    return parseFloat(parts[0]) * 60 + parseFloat(parts[1]);
  }*/