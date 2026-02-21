/**
 * capsuleRoutes.js - Express routes for Memory Vault.
 *
 * CORE CONCEPT: Every uploaded media file is deeply connected to AI output.
 * The AI story references images by name, the video showcases the actual
 * uploaded photos, and demo mode personalises output using real text + media.
 */

const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const OpenAI = require("openai");
const ffmpeg = require("fluent-ffmpeg");
const ffmpegPath = require("ffmpeg-static");
const Capsule = require("../models/Capsule");

ffmpeg.setFfmpegPath(ffmpegPath);

/* ------------------------------------------------------------------ */
/* Multer config                                                      */
/* ------------------------------------------------------------------ */
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const dir = path.join(__dirname, "..", "uploads");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    cb(null, Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(file.originalname));
  },
});
const upload = multer({ storage, limits: { fileSize: 25 * 1024 * 1024 } });

/* ------------------------------------------------------------------ */
/* OpenAI client                                                       */
/* ------------------------------------------------------------------ */
const apiKey = process.env.OPENAI_API_KEY || "";
const hasRealKey = apiKey.length > 10 && !apiKey.includes("YOUR") && !apiKey.includes("HERE");
let openai = null;
if (hasRealKey) {
  openai = new OpenAI({ apiKey });
  console.log("OpenAI key detected - AI enabled");
} else {
  console.log("No valid OpenAI key - DEMO mode (content-aware mock AI)");
}

/* ------------------------------------------------------------------ */
/* HELPER: describe an uploaded file for AI context                    */
/* ------------------------------------------------------------------ */
function describeMedia(file) {
  if (!file) return null;
  const ext = path.extname(file.originalname).toLowerCase();
  const name = file.originalname;
  const mb = (file.size / (1024 * 1024)).toFixed(1);
  if (/\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(ext))
    return { type: "image", name, ext, mb, desc: "a photo called " + name + " (" + mb + "MB)" };
  if (/\.(mp3|wav|ogg|m4a|aac|flac)$/i.test(ext))
    return { type: "audio", name, ext, mb, desc: "an audio recording called " + name };
  if (/\.(mp4|webm|mov|avi|mkv)$/i.test(ext))
    return { type: "video", name, ext, mb, desc: "a video clip called " + name };
  return { type: "file", name, ext, mb, desc: "a file called " + name };
}

/* ------------------------------------------------------------------ */
/* DEMO MODE: content-aware personalised AI responses                  */
/* ------------------------------------------------------------------ */
function demoStory(msg, media) {
  var short = (msg || "a quiet thought").substring(0, 100);
  var mc = "";
  var imgs = media.filter(function (m) { return m.type === "image"; });
  var auds = media.filter(function (m) { return m.type === "audio"; });
  var vids = media.filter(function (m) { return m.type === "video"; });

  if (imgs.length === 1) {
    mc = "They held up their phone, the screen glowing with " + imgs[0].desc +
      " - a snapshot frozen in time, capturing a moment words alone could never hold. " +
      "Every pixel of that photo carried weight - the light, the colours, the feeling of being exactly where they were supposed to be. ";
  } else if (imgs.length > 1) {
    mc = "They scrolled through their photos - " + imgs.map(function (m) { return m.desc; }).join(" and ") +
      " - each one a window into a moment that mattered. Together they told a story no single frame could capture. ";
  }
  if (auds.length > 0) {
    mc += "Alongside sat " + auds[0].desc + ", a voice note carrying the raw, unfiltered emotion of that day - every pause, every breath preserved forever. ";
  }
  if (vids.length > 0) {
    mc += "A video clip - " + vids[0].desc + " - played on loop, alive with movement and the chaotic beauty of real life. ";
  }
  if (media.length === 0) {
    mc = "There were no photos this time, just words - but sometimes words carry more than any image ever could. ";
  }

  return "There was a day that felt different from the rest. The kind you only recognise as special when you look back from somewhere far away.\n\n" +
    mc + "\n\n" +
    "The message they wrote was simple yet heavy with meaning: \"" + short + "\"\n\n" +
    "It was not grand or dramatic - it was honest. And that is what made it unforgettable. " +
    "These were the files they chose to preserve - not random, but deliberate. " +
    "Each one a brushstroke in the painting of who they were becoming. " +
    "And one day, when they opened this vault again, they would see not just memories, " +
    "but proof that they had lived fully, even in the ordinary moments.";
}

function demoSummary(msg, media) {
  var hasImg = media.some(function (m) { return m.type === "image"; });
  var hasAud = media.some(function (m) { return m.type === "audio"; });
  var short = (msg || "").substring(0, 50);
  var l1 = hasImg ? "Your photo holds more than pixels - it holds a piece of who you were." : "Words written with trembling hope, sealed for a future you have not met.";
  var l2 = hasAud ? "A voice note that carries the warmth of today into tomorrow." : "A message from the heart, waiting patiently to be re-discovered.";
  var l3 = short ? "\"" + short + "...\" - the spark that started this time capsule." : "A quiet moment, preserved forever in the vault of memories.";
  return l1 + "\n" + l2 + "\n" + l3;
}

function demoLetter(msg, media) {
  var has = media.length > 0;
  var names = media.map(function (m) { return m.name; }).join(", ");
  var short = (msg || "").substring(0, 60);
  return "Dear Future Me,\n\n" +
    "If you are reading this, you unlocked something precious. " +
    (has
      ? "I saved " + media.length + " file" + (media.length > 1 ? "s" : "") + " for you - " + names + ". " +
        "Look closely. That is not just data - that is a piece of your story, a moment you chose to freeze in time. "
      : "I did not have photos to attach this time, but the words alone should take you back. ") +
    "When I wrote \"" + short + "...\" I meant every word. " +
    "I hope you still feel that way - or even better, I hope you have grown beyond what I could imagine.\n\n" +
    "Remember the campus, the friends, the late-night conversations. " +
    "Do not forget who you were here. That person had courage.\n\nWith love,\nPast You";
}

function demoVideoText(msg, media) {
  var hasImg = media.some(function (m) { return m.type === "image"; });
  var short = (msg || "a sealed memory").substring(0, 35);
  if (hasImg) {
    var imgName = media.find(function (m) { return m.type === "image"; }).name;
    return "This photo holds a story only you know\n\"" + short + "...\"\n" + imgName + " - frozen in time, waiting for you\nYour past self saved this. Remember why.";
  }
  return "A memory sealed in time\n\"" + short + "...\"\nWaiting for you to return\nThe future remembers what the present forgot";
}

/* ================================================================== */
/* 1) POST /generate-memory                                            */
/* Images + audio -> transcript, story, summary, letter                */
/* KEY: AI prompt describes what media was uploaded and references it   */
/* ================================================================== */
router.post(
  "/generate-memory",
  upload.fields([{ name: "images", maxCount: 2 }, { name: "audio", maxCount: 1 }]),
  async (req, res) => {
    try {
      var transcript = "";
      var allMedia = [];
      var imageFiles = req.files && req.files.images ? req.files.images : [];
      var audioFile = req.files && req.files.audio ? req.files.audio[0] : null;

      imageFiles.forEach(function (f) { var d = describeMedia(f); if (d) allMedia.push(d); });
      if (audioFile) { var d = describeMedia(audioFile); if (d) allMedia.push(d); }

      console.log("Uploaded:", allMedia.length, "file(s) -", allMedia.map(function (m) { return m.desc; }).join(", "));

      if (audioFile && openai) {
        try {
          var audioStream = fs.createReadStream(audioFile.path);
          var wr = await openai.audio.transcriptions.create({ file: audioStream, model: "whisper-1" });
          transcript = wr.text;
        } catch (we) {
          console.error("Whisper failed:", we.message);
          transcript = req.body.fallbackText || "(Audio transcription unavailable)";
        }
      } else {
        transcript = req.body.fallbackText || "(No audio provided)";
      }

      var story, summary, letter;

      if (openai) {
        var mediaCtx = allMedia.length > 0
          ? "The student also uploaded these files: " + allMedia.map(function (m) { return m.desc; }).join("; ") + ". CRITICAL: Reference these uploaded files in your story by name. Describe what they might contain and weave them into the narrative as meaningful keepsakes."
          : "No media files were uploaded.";

        var prompt = "You are a warm, nostalgic storyteller for a campus time-capsule app.\n\nStudent message:\n\"" + transcript + "\"\n\n" + mediaCtx + "\n\nGenerate JSON ONLY:\n{\"story\":\"<200 word story in third person referencing each uploaded file by name>\",\"summary\":\"<3 emotional lines, at least one referencing the media>\",\"letter\":\"<letter to future self ~100 words mentioning the saved files>\"}";

        var chatResp = await openai.chat.completions.create({
          model: "gpt-3.5-turbo",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.85,
          max_tokens: 900,
        });

        var raw = chatResp.choices[0].message.content.trim();
        var parsed;
        try { parsed = JSON.parse(raw); } catch (e) {
          var cleaned = raw.replace(/```json\n?/g, "").replace(/```/g, "").trim();
          parsed = JSON.parse(cleaned);
        }
        story = parsed.story;
        summary = parsed.summary;
        letter = parsed.letter;
      } else {
        console.log("Demo: personalised memory from", allMedia.length, "files");
        story = demoStory(transcript, allMedia);
        summary = demoSummary(transcript, allMedia);
        letter = demoLetter(transcript, allMedia);
      }

      var imagePaths = imageFiles.map(function (f) { return "/uploads/" + f.filename; });
      var audioFilePath = audioFile ? "/uploads/" + audioFile.filename : null;

      return res.json({ transcript: transcript, story: story, summary: summary, letter: letter, images: imagePaths, audioPath: audioFilePath });
    } catch (err) {
      console.error("generate-memory error:", err);
      return res.status(500).json({ error: "Failed to generate memory. " + err.message });
    }
  }
);

/* ================================================================== */
/* 2) POST /create-capsule                                             */
/* KEY: AI story references the uploaded media file by name             */
/* ================================================================== */
router.post("/create-capsule", upload.single("media"), async (req, res) => {
  try {
    var messageText = req.body.messageText;
    var unlockDate = req.body.unlockDate;
    var generateAI = req.body.generateAI;

    if (!messageText || !unlockDate) {
      return res.status(400).json({ error: "messageText and unlockDate are required." });
    }

    var mediaDesc = req.file ? describeMedia(req.file) : null;
    var mediaArr = mediaDesc ? [mediaDesc] : [];
    if (req.file) console.log("Capsule media:", mediaDesc.desc);

    var aiStory = null;

    if (generateAI === "true" || generateAI === true) {
      if (openai) {
        try {
          var mediaCtx = mediaDesc
            ? "The student also uploaded " + mediaDesc.desc + ". CRITICAL: Describe this file in the story. Imagine what the photo/video/audio captures and weave it as THE CENTRAL piece of the memory. Mention the file by name."
            : "No media was uploaded.";

          var prompt = "You are a warm emotional storyteller. Student message for future self:\n\"" + messageText + "\"\n\n" + mediaCtx + "\n\nWrite a ~150 word emotional story in third person. MUST reference the uploaded file by name. Return ONLY story text.";

          var resp = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: prompt }],
            temperature: 0.85,
            max_tokens: 400,
          });
          aiStory = resp.choices[0].message.content.trim();
        } catch (ae) {
          console.error("AI story failed:", ae.message);
        }
      } else {
        console.log("Demo: capsule story with media context");
        aiStory = demoStory(messageText, mediaArr);
      }
    }

    var capsule = await Capsule.create({
      messageText: messageText,
      mediaUrl: req.file ? "/uploads/" + req.file.filename : null,
      unlockDate: new Date(unlockDate),
      aiStory: aiStory,
    });

    return res.status(201).json({ capsuleId: capsule._id, message: "Time capsule created!" });
  } catch (err) {
    console.error("create-capsule error:", err);
    return res.status(500).json({ error: "Failed to create capsule. " + err.message });
  }
});

/* ================================================================== */
/* 3) GET /capsule/:id                                                 */
/* ================================================================== */
router.get("/capsule/:id", async (req, res) => {
  try {
    var capsule = await Capsule.findById(req.params.id);
    if (!capsule) return res.status(404).json({ error: "Capsule not found." });

    var now = new Date();
    if (now >= capsule.unlockDate) {
      if (!capsule.isUnlocked) { capsule.isUnlocked = true; await capsule.save(); }
      return res.json({
        status: "unlocked",
        messageText: capsule.messageText,
        mediaUrl: capsule.mediaUrl,
        createdAt: capsule.createdAt,
        unlockDate: capsule.unlockDate,
        aiStory: capsule.aiStory,
        aiVideoUrl: capsule.aiVideoUrl,
        reminders: capsule.reminders,
      });
    }

    return res.json({
      status: "locked",
      unlockDate: capsule.unlockDate,
      remainingMs: capsule.unlockDate.getTime() - now.getTime(),
      reminders: capsule.reminders,
      message: "This capsule is still sealed. Come back later!",
    });
  } catch (err) {
    console.error("get-capsule error:", err);
    return res.status(500).json({ error: "Failed to retrieve capsule. " + err.message });
  }
});

/* ================================================================== */
/* 4) POST /generate-video                                             */
/* Combines ACTUAL uploaded images + audio into cinematic video         */
/* ================================================================== */
router.post("/generate-video", express.json(), async (req, res) => {
  try {
    var imagePaths = req.body.imagePaths;
    var audioPath = req.body.audioPath;
    var storyText = req.body.storyText;

    if (!imagePaths || imagePaths.length === 0)
      return res.status(400).json({ error: "At least one image path is required." });

    var uploadsDir = path.join(__dirname, "..", "uploads");
    var videoName = "memory-" + Date.now() + ".mp4";
    var outputPath = path.join(uploadsDir, videoName);

    var resolved = imagePaths.map(function (p) { return path.join(__dirname, "..", p.replace(/^\//, "")); });
    var resAudio = audioPath ? path.join(__dirname, "..", audioPath.replace(/^\//, "")) : null;

    for (var i = 0; i < resolved.length; i++) {
      if (!fs.existsSync(resolved[i]))
        return res.status(400).json({ error: "Image not found: " + resolved[i] });
    }

    var dur = 8;
    var total = resolved.length * dur;
    var cPath = path.join(uploadsDir, "concat-" + Date.now() + ".txt");
    var cContent = resolved.map(function (img) { return "file '" + img.replace(/\\/g, "/") + "'\nduration " + dur; }).join("\n");
    fs.writeFileSync(cPath, cContent + "\nfile '" + resolved[resolved.length - 1].replace(/\\/g, "/") + "'");

    var safe = (storyText || "").replace(/\\/g, "\\\\").replace(/'/g, "'\\''").replace(/:/g, "\\:").replace(/%/g, "%%").substring(0, 300);
    var wrapped = safe.replace(/(.{1,45})(\s|$)/g, "$1\n").trim();

    await new Promise(function (resolve, reject) {
      var cmd = ffmpeg().input(cPath).inputOptions(["-f", "concat", "-safe", "0"]).inputOptions(["-t", String(total)]);
      if (resAudio && fs.existsSync(resAudio)) cmd = cmd.input(resAudio);
      cmd.videoCodec("libx264")
        .outputOptions(["-pix_fmt", "yuv420p", "-vf",
          "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2:black," +
          "drawtext=text='" + wrapped + "':fontsize=22:fontcolor=white:x=(w-text_w)/2:y=h-th-40:box=1:boxcolor=black@0.55:boxborderw=12",
          "-t", String(total), "-movflags", "+faststart"])
        .audioCodec("aac")
        .on("end", function () { fs.unlinkSync(cPath); console.log("Video generated:", videoName); resolve(); })
        .on("error", function (err) { if (fs.existsSync(cPath)) fs.unlinkSync(cPath); reject(err); })
        .save(outputPath);
    });

    return res.json({ videoUrl: "/uploads/" + videoName });
  } catch (err) {
    console.error("generate-video error:", err);
    return res.status(500).json({ error: "Failed to generate video. " + err.message });
  }
});

/* ================================================================== */
/* 5) POST /capsule/:id/reminder                                       */
/* ================================================================== */
router.post("/capsule/:id/reminder", express.json(), async (req, res) => {
  try {
    var capsule = await Capsule.findById(req.params.id);
    if (!capsule) return res.status(404).json({ error: "Capsule not found." });
    var rd = req.body.reminderDate;
    var rm = req.body.reminderMsg;
    if (!rd) return res.status(400).json({ error: "reminderDate is required." });
    var rDate = new Date(rd);
    if (rDate >= capsule.unlockDate)
      return res.status(400).json({ error: "Reminder must be before the unlock date." });
    capsule.reminders.push({ reminderDate: rDate, reminderMsg: rm || "Your time capsule is waiting" });
    await capsule.save();
    return res.json({ message: "Reminder added!", reminders: capsule.reminders });
  } catch (err) {
    console.error("add-reminder error:", err);
    return res.status(500).json({ error: "Failed to add reminder. " + err.message });
  }
});

/* ================================================================== */
/* 6) DELETE /capsule/:id/reminder/:reminderId                         */
/* ================================================================== */
router.delete("/capsule/:id/reminder/:reminderId", async (req, res) => {
  try {
    var capsule = await Capsule.findById(req.params.id);
    if (!capsule) return res.status(404).json({ error: "Capsule not found." });
    capsule.reminders = capsule.reminders.filter(function (r) { return r._id.toString() !== req.params.reminderId; });
    await capsule.save();
    return res.json({ message: "Reminder removed.", reminders: capsule.reminders });
  } catch (err) {
    console.error("delete-reminder error:", err);
    return res.status(500).json({ error: "Failed to delete reminder. " + err.message });
  }
});

/* ================================================================== */
/* 7) POST /capsule/:id/ai-video                                      */
/* KEY: Uses capsule's ACTUAL uploaded image as video background with   */
/* Ken Burns zoom + personalised text overlay from user's message       */
/* ================================================================== */
router.post("/capsule/:id/ai-video", async (req, res) => {
  try {
    var capsule = await Capsule.findById(req.params.id);
    if (!capsule) return res.status(404).json({ error: "Capsule not found." });

    var uploadsDir = path.join(__dirname, "..", "uploads");
    var videoName = "capsule-video-" + Date.now() + ".mp4";
    var outputPath = path.join(uploadsDir, videoName);

    var hasImage = capsule.mediaUrl && /\.(jpg|jpeg|png|gif|webp)$/i.test(capsule.mediaUrl);
    var mediaFileName = capsule.mediaUrl ? path.basename(capsule.mediaUrl) : null;
    var mediaArr = [];
    if (hasImage) mediaArr.push({ type: "image", name: mediaFileName });

    var videoText;
    if (openai) {
      try {
        var mCtx = hasImage ? "The capsule includes a photo (\"" + mediaFileName + "\") shown as video background." : "No media uploaded.";
        var pr = "Student time capsule message: \"" + capsule.messageText + "\". " + mCtx + " Write 4 short poetic lines for video overlay (max 15 words each). Reference the photo if present. Return ONLY the 4 lines.";
        var resp = await openai.chat.completions.create({ model: "gpt-3.5-turbo", messages: [{ role: "user", content: pr }], temperature: 0.9, max_tokens: 150 });
        videoText = resp.choices[0].message.content.trim();
      } catch (e) {
        console.error("AI video text failed:", e.message);
        videoText = demoVideoText(capsule.messageText, mediaArr);
      }
    } else {
      videoText = demoVideoText(capsule.messageText, mediaArr);
    }

    var safe = videoText.replace(/\\/g, "\\\\").replace(/'/g, "'\\''").replace(/:/g, "\\:").replace(/%/g, "%%").substring(0, 300);
    var wrapped = safe.replace(/(.{1,40})(\s|$)/g, "$1\n").trim();
    var duration = 12;

    await new Promise(function (resolve, reject) {
      var cmd = ffmpeg();
      if (hasImage) {
        var imgPath = path.join(__dirname, "..", capsule.mediaUrl.replace(/^\//, ""));
        if (fs.existsSync(imgPath)) {
          cmd = cmd.input(imgPath).inputOptions(["-loop", "1"])
            .outputOptions(["-pix_fmt", "yuv420p", "-vf",
              "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080," +
              "zoompan=z='min(zoom+0.0015,1.3)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=" + (duration * 25) + ":s=1280x720:fps=25," +
              "drawtext=text='" + wrapped + "':fontsize=26:fontcolor=white:x=(w-text_w)/2:y=(h-th)/2:line_spacing=14:box=1:boxcolor=black@0.5:boxborderw=16," +
              "fade=t=in:st=0:d=2,fade=t=out:st=" + (duration - 2) + ":d=2",
              "-t", String(duration), "-movflags", "+faststart"]);
        } else {
          cmd = cmd.input("color=c=0x1a1030:s=1280x720:d=" + duration).inputOptions(["-f", "lavfi"])
            .outputOptions(["-pix_fmt", "yuv420p", "-vf",
              "drawtext=text='" + wrapped + "':fontsize=28:fontcolor=white:x=(w-text_w)/2:y=(h-th)/2:line_spacing=16:box=1:boxcolor=black@0.5:boxborderw=18,fade=t=in:st=0:d=1.5,fade=t=out:st=" + (duration - 1.5) + ":d=1.5",
              "-t", String(duration), "-movflags", "+faststart"]);
        }
      } else {
        cmd = cmd.input("color=c=0x1a1030:s=1280x720:d=" + duration).inputOptions(["-f", "lavfi"])
          .outputOptions(["-pix_fmt", "yuv420p", "-vf",
            "drawtext=text='" + wrapped + "':fontsize=28:fontcolor=white:x=(w-text_w)/2:y=(h-th)/2:line_spacing=16:box=1:boxcolor=black@0.5:boxborderw=18,fade=t=in:st=0:d=1.5,fade=t=out:st=" + (duration - 1.5) + ":d=1.5",
            "-t", String(duration), "-movflags", "+faststart"]);
      }
      cmd.videoCodec("libx264")
        .on("start", function (c) { console.log("AI Video ffmpeg:", c); })
        .on("end", function () { console.log("AI Video generated:", videoName); resolve(); })
        .on("error", function (err) { console.error("ffmpeg error:", err.message); reject(err); })
        .save(outputPath);
    });

    capsule.aiVideoUrl = "/uploads/" + videoName;
    await capsule.save();
    return res.json({ videoUrl: capsule.aiVideoUrl });
  } catch (err) {
    console.error("ai-video error:", err);
    return res.status(500).json({ error: "Failed to generate AI video. " + err.message });
  }
});

module.exports = router;