# -*- coding: utf-8 -*-
"""VOICE EVALUATION — English edition data. Generates book.en.json.
   Same structure as content.py (Japanese edition): spreads of lesson (left) + practice (right).
   The secondary line under each title shows the Japanese title, so the edition stays bilingual."""
import json, sys

META = {
  "title": "Voice Evaluation",
  "titleEn": "VOICE EVALUATION",
  "titleJa": "音声評価科学入門",
  "subtitleEn": "The Science of Listening, Speech Perception and AI Voice Assessment",
  "copy": "Hear the difference. Measure it. Put it into words.",
  "author": "Tsuyoshi Yamashita",
  "authorEn": "山下剛史",
  "publisher": "HYOGEN LAB 408",
  "publisherEn": "表現科学研究所",
  "edition": "Preview edition 0.1 · December 2026 · Web",
  "status": "PREVIEW EDITION 0.1",
  "motto": "Making the invisible visible."
}

S = []

def L(id, ch, title, sub, lead, body, key=None, terms=None):
    return {"id": id, "kind": "lesson", "ch": ch, "title": title, "en": sub, "lead": lead, "body": body, "key": key or [], "terms": terms or []}

def R(id, ch, title, sub, **kw):
    d = {"id": id, "kind": "practice", "ch": ch, "title": title, "en": sub}
    d.update(kw)
    return d

CH = {
  1: ("What Is Speech Evaluation Science?", "音声評価科学とは何か", "I"),
  2: ("Physics of Sound", "音の物理学", "I"),
  3: ("Human Hearing", "人間の聴覚", "I"),
  4: ("Speech Production", "音声生成の科学", "I"),
  5: ("Pitch and Intonation", "音高とイントネーション", "II"),
  6: ("Prosody and Timing", "プロソディと時間構造", "II"),
  7: ("Vocal Emotion", "感情表現の科学", "II"),
  8: ("Speaker Intention", "話者の意図とコミュニケーション", "II"),
  9: ("Spontaneous vs. Read Speech", "自然発話と台本読み", "II"),
  10: ("Speech Adherence", "発話指示への適合性", "II"),
  11: ("Recording and Playback", "音声収録と再生環境", "III"),
  12: ("Digital Audio", "デジタル音声", "III"),
  13: ("Degradations and Artifacts", "音声の劣化とアーティファクト", "III"),
  14: ("Analysis and Quality Metrics", "音声分析と品質指標", "III"),
  15: ("Foundations of AI Speech", "AI音声技術の基礎", "IV"),
  16: ("Listening Test Methods", "音声評価方法", "IV"),
  17: ("Data Annotation", "データアノテーション", "IV"),
  18: ("Designing Guidelines", "評価ガイドラインの設計", "IV"),
  19: ("Reliability and QA", "評価の信頼性と品質保証", "IV"),
  20: ("Integrated Practice", "Voice Expert 総合演習", "V"),
}
PARTS = {
  "I": ("Part I", "Foundations", "音声評価の基礎"),
  "II": ("Part II", "Evaluating Expression", "音声表現の評価"),
  "III": ("Part III", "Evaluating Audio Quality", "音響品質の評価"),
  "IV": ("Part IV", "AI Speech Evaluation and QA", "AI音声評価と品質管理"),
  "V": ("Part V", "Practice", "実践"),
}
INCLUDED = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 16, 17, 18, 19]

def part_open(p, chapters, goals):
    num, name, ja = PARTS[p]
    return {"id": "part-" + p.lower(), "kind": "part", "part": p, "num": num, "title": name, "en": ja, "chapters": chapters, "goals": goals}

# ---------------- Part I ----------------
S.append((part_open("I", [1, 2, 3, 4], [
    "Keep measurement, perception and judgment apart",
    "Explain frequency, amplitude, decibels and harmonics in your own words",
    "Explain how a voice arises from a source and a filter"]),
  R("ch01-model", 1, "Five layers of speech evaluation", "音声評価を5つの層に分ける",
    fig="layers", figNote="Schematic · a teaching model devised for this book",
    body=["When an evaluation gets confusing, first ask which layer you are talking about. Writing up a lower-layer problem (noise) as an upper-layer judgment (“the emotion doesn’t come across”) blurs what needs to be fixed.",
          "These five layers are a structure created for learning. They are not an international standard or a validated scientific theory."])))

S.append((L("ch01-a", 1, "Listening is not yet evaluating", "聴くことと、評価することは違う",
    "Anyone can hear a sound and react to it. Evaluation means recording that reaction against agreed criteria, in a form other people can check.",
    ["An evaluation has four parts: <b>what</b> is evaluated (the object), <b>against what</b> (the criteria), <b>on which scale</b>, and <b>why</b> (the evidence). Remove any one and different raters will reach different results from the same audio.",
     "There are two broad kinds of evaluation. In <b>subjective assessment</b> people listen and judge; in <b>objective measurement</b> instruments produce numbers. Loudness can be measured, but whether speech is easy to follow is ultimately judged by people. The two complement each other.",
     "In AI speech development, human ratings become the signal that a model learns from. If ratings drift, the model learns the drift."],
    key=["Evaluation = a reproducible judgment against criteria", "Subjective and objective methods do different jobs", "A score without evidence cannot be reused"],
    terms=[["subjective assessment", "主観評価"], ["objective measurement", "客観測定"], ["criteria", "評価基準"]]),
  R("ch01-b", 1, "Practice: measurement, percept or judgment?", "区別する練習",
    table={"head": ["Statement", "Type"], "rows": [
      ["Mean fundamental frequency was 182 Hz", "Measurement"],
      ["The voice sounded high", "Percept"],
      ["The voice is too high for this scene", "Judgment"],
      ["The speaker was angry", "Inference (cannot be verified)"],
      ["It sounded angry", "Percept"],
      ["A sudden amplitude jump at 0.62 s", "Measurement (observation)"]]},
    task="Cover the right-hand column, classify the six statements yourself, then check. The difference between “was angry” and “sounded angry” is the single most important distinction when writing evaluation comments.",
    note="Values such as 182 Hz are illustrative examples.")))

S.append((L("ch02-a", 2, "Frequency, amplitude and decibels", "周波数・振幅・デシベル",
    "Sound is a rapid variation in air pressure. How fast it varies is its frequency; how much it varies is its amplitude.",
    ["<b>Frequency</b> is the number of vibrations per second, measured in hertz (Hz). The time one vibration takes is the <b>period</b>, the reciprocal of frequency (0.01 s at 100 Hz). <b>Wavelength</b> is the distance sound travels in one period; with sound at about 343 m/s in air, 343 Hz has a wavelength of about 1 m.",
     "<b>Amplitude</b> is the size of the pressure change. Because the range people deal with is enormous, ratios are expressed on a logarithmic scale, the <b>decibel (dB)</b>. Doubling the amplitude adds about 6 dB; ten times adds 20 dB.",
     "A decibel value always needs a reference. In air it is usually dB SPL (re 20 µPa); in digital audio it is dBFS (re full scale). Decibel values without a stated reference cannot be compared."],
    key=["Frequency (Hz) = rate, amplitude = size", "Double the amplitude ≈ +6 dB", "Every dB value has a reference (SPL, FS…)"],
    terms=[["frequency", "周波数"], ["amplitude", "振幅"], ["sound pressure level", "音圧レベル"]]),
  R("ch02-b", 2, "See the waveform, hear the tone", "波形を見て、聴く",
    fig="wave", figNote="Schematic",
    plays=["tone-220", "tone-440", "tone-440-m6"],
    task="220 Hz and 440 Hz differ by a factor of two (one octave). “440 Hz (−6 dB)” has the same frequency as 440 Hz but about half the amplitude. Check whether pitch and loudness are heard as two separate properties.",
    note="All sounds are synthetic signals computed by this page on the spot.")))

S.append((L("ch02-c", 2, "Harmonics, spectra and loudness", "倍音とスペクトル、そして「大きさ」",
    "Voices and instruments are not single frequencies. They combine a fundamental with components at whole-number multiples of it: the harmonics.",
    ["Splitting a sound into its frequency components gives its <b>spectrum</b>. A waveform shows change over time; a spectrum shows what the sound is made of. A <b>spectrogram</b> shows how that make-up changes over time, as shades of colour.",
     "Physical sound pressure and perceived <b>loudness</b> are not the same. The ear is most sensitive around 3–4 kHz; at the same pressure, very low or very high sounds seem quieter (equal-loudness contours, ISO 226).",
     "So before comparing two recordings, match their measured levels and stay alert to differences in perceived loudness: the louder one tends to sound “better”."],
    key=["Harmonics: whole-number multiples of the fundamental", "Spectrum = make-up; spectrogram = make-up over time", "Sound pressure ≠ loudness"],
    terms=[["harmonics", "倍音"], ["spectrum", "スペクトル"], ["loudness", "ラウドネス"]]),
  R("ch02-d", 2, "Spectrum of a synthetic vowel", "合成母音のスペクトル",
    canvas="spec-vowel-a", figNote="Computed from a synthetic signal (simulation)",
    caption="Average power spectrum of a synthetic /a/ at F0 120 Hz. The narrow peaks are harmonics (120 Hz apart); the broad humps around them are formants.",
    plays=["vowel-a", "vowel-a-200"],
    task="Raising F0 from 120 Hz to 200 Hz spreads the harmonics further apart, but the formants (resonances) stay where they are. Compare the two and check that the vowel still sounds like /a/ even though the pitch has changed.")))

S.append((L("ch03-a", 3, "How the ear works, and where it stops", "耳のしくみと、聞こえの限界",
    "Sound enters the outer ear, is amplified in the middle ear and is separated by frequency in the cochlea of the inner ear, where it becomes nerve signals.",
    ["Each place along the cochlea responds best to certain frequencies: the ear’s <b>frequency selectivity</b>. A loud sound can make a nearby quiet one inaudible. This is <b>masking</b>, one reason speech gets buried in noise.",
     "The smallest detectable difference is the <b>difference limen</b>. For pure tones, about 0.2–0.5% has been reported in the mid range (Wier et al., 1977), but it varies with the sound and with training.",
     "Hearing declines with age, high frequencies first, and varies between people (ISO 7029). Long loud exposure causes temporary <b>auditory fatigue</b>. Ratings depend on the state of the rater’s ears."],
    key=["Frequency selectivity and masking", "Difference limens depend on conditions", "Design evaluations around age, individual differences and fatigue"],
    terms=[["masking", "マスキング"], ["difference limen (JND)", "弁別閾"], ["auditory fatigue", "聴覚疲労"]]),
  R("ch03-b", 3, "The auditory pathway and listener safety", "耳の経路と、評価者の安全",
    fig="ear", figNote="Schematic (not to scale or true shape)",
    checklist=["Start quiet and raise the volume only as far as needed", "Take a break every 45–60 minutes (a guide; stop earlier if tired)", "Never change playback volume within a session", "If you notice ringing or dull hearing, stop and note it in the log", "Compare with the same equipment, room and time of day"],
    task="Write down your listening setup: headphone model, playback device, room and volume setting. Attach this to every evaluation record.",
    note="The break interval is a guideline proposed by this book.")))

S.append((L("ch04-a", 4, "A voice is a source and a filter", "声は「音源」と「フィルタ」でできている",
    "Voice is produced by breath from the lungs (respiration) setting the vocal folds vibrating (phonation), resonating in the throat and mouth (resonance) and being shaped by the tongue and lips (articulation).",
    ["This can be organised by <b>source–filter theory</b> (Fant, 1960). The vibrating vocal folds create a harmonic-rich “source”, and the space from larynx to lips (the vocal tract) acts as a “filter” that strengthens certain frequencies.",
     "The number of times the vocal folds open and close per second is the <b>fundamental frequency (F0)</b>. Frequency bands strengthened by the vocal tract are <b>formants</b>, counted upward as F1, F2… Vowels differ mainly in the combination of F1 and F2.",
     "Sounds with vocal-fold vibration are <b>voiced</b>; sounds without it (such as /s/ and /t/) are <b>voiceless</b>. Their source is turbulent airflow through a narrow gap, or the burst when a closure is released."],
    key=["Source (vocal folds) × filter (vocal tract)", "F0 = vocal-fold rate; formants = tract resonances", "Voiced and voiceless sounds have different sources"],
    terms=[["fundamental frequency (F0)", "基本周波数"], ["formant", "フォルマント"], ["vocal tract", "声道"]]),
  R("ch04-b", 4, "Same source, different filters", "同じ音源、違うフィルタ",
    fig="sourcefilter", figNote="Schematic",
    plays=["vowel-a", "vowel-i", "vowel-u", "vowel-e", "vowel-o"],
    task="The five synthetic vowels share exactly the same source (F0 120 Hz) and differ only in their filter (formant positions). Explain, using the words “source” and “filter”, what changed to make each sound like a different vowel.",
    note="Formant values are teaching approximations based on typical adult ranges, not measurements of a particular speaker. Synthetic sounds are no substitute for human voices.")))

# ---------------- Part II ----------------
S.append((part_open("II", [5, 6, 7, 8, 9, 10], [
    "Describe measured F0 and perceived pitch separately",
    "Separate observable cues from inference when writing about emotion and intent",
    "Evaluate read vs. spontaneous features and adherence to instructions"]),
  R("ch05-acc", 5, "Japanese pitch accent", "日本語の高低アクセント",
    fig="accent", figNote="Schematic (typical Tokyo Japanese patterns)",
    plays=["accent-hl", "accent-lh"],
    body=["In Tokyo Japanese, words can be distinguished by where the pitch falls. <i>Hashi</i> is the classic example: 箸 “chopsticks” is high–low; 橋 “bridge” is low–high with a following particle low; 端 “edge” is low–high with the particle staying high.",
          "Patterns differ between dialects. When you write “the accent is wrong”, state which dialect you used as the reference."],
    note="The audio is a schematic made of vowels, not real words.")))

S.append((L("ch05-a", 5, "F0 is not the same as perceived pitch", "F0 と、聞こえる高さは同じではない",
    "F0 is a measurable physical quantity. The pitch we hear is a percept that the brain builds from it. The two are closely linked, but they are not the same thing.",
    ["Telephone speech with its lowest harmonics removed still sounds the right pitch, because the brain infers the fundamental from the spacing of the harmonics. Conversely, the same F0 can sound higher or lower depending on brightness or loudness.",
     "<b>Intonation</b> is the pitch movement across a whole utterance. In Japanese, a final rise tends to sound like a question and a fall like a statement, but a rise does not always mean a question (it may seek agreement or signal more to come).",
     "<b>Pitch range</b> matters too. A narrow range tends to sound monotonous, a wide one expressive, but the right range is set by the context and the instructions."],
    key=["Write F0 (measured) and pitch (heard) separately", "A final rise is not always a question", "The right range depends on context"],
    terms=[["intonation", "イントネーション"], ["pitch accent", "ピッチアクセント"], ["pitch range", "ピッチレンジ"]]),
  R("ch05-b", 5, "Rising and falling contours", "上がる音、下がる音",
    plays=["contour-rise", "contour-fall"], lab="pitch",
    task="Listen to the two schematics and draw their F0 movement as arrows (↗ ↘). Then decide which sounds more like a question or a statement, and whether that impression comes from the sound itself or from your language experience.",
    body=["In the PITCH LAB you can practise hearing very small pitch differences with pure tones and synthetic vowels."],
    note="These are synthetic signals. Real intonation will use recordings P-01 to P-04 (not yet recorded).")))

S.append((L("ch06-a", 6, "Rhythm, morae and pauses", "リズム・モーラ・間",
    "Prosody is the “shape” of speech that rides on top of the sounds: pitch, duration, intensity and pauses.",
    ["The timing unit of Japanese is the <b>mora</b>: <i>gakkō</i> has four, ga-k-ko-u. Morae are not actually equal in length, but speakers and listeners tend to feel rhythm in mora units.",
     "<b>Speaking rate</b> can be expressed as morae per second. Changes of rate within an utterance (slowing before a key word, for example) shape the impression more than the rate itself.",
     "<b>Pauses</b> mark units of meaning and give listeners time to process. Hesitation silences and deliberate pauses can often be told apart by position and length, though not always from the audio alone. In conversation pauses also signal <b>turn-taking</b> (Sacks et al., 1974)."],
    key=["Japanese timing is counted in morae", "Changes of rate carry meaning", "Record the position and length of pauses"],
    terms=[["prosody", "プロソディ"], ["mora", "モーラ"], ["turn-taking", "話者交替"]]),
  R("ch06-b", 6, "Hearing rate and pause placement", "速さと間を聴き分ける",
    plays=["rate-slow", "rate-fast", "pause-even", "pause-group"], lab="prosody",
    task="“Even pauses” and “4 + 4 grouping” use exactly the same eight vowels; only the silences change. Note how the grouping you hear changes. Practise writing observably: not “bad pausing” but “a silence of about 0.3 s between the 4th and 5th morae”.",
    note="These are synthetic signals.")))

S.append((L("ch07-a", 7, "Vocal emotion is read from many cues", "声の感情は、複数の手がかりの組み合わせ",
    "When we hear emotion in a voice, we do not rely on one feature. We combine pitch, pitch range, rate, loudness and voice quality (Scherer, 2003).",
    ["Emotions are sometimes organised on two axes, <b>valence</b> (pleasant–unpleasant) and <b>arousal</b> (Russell, 1980). Acoustic features relate most clearly to arousal: high-arousal states such as anger or joy tend to show higher F0, wider range, more intensity and faster rate (Juslin & Laukka, 2003).",
     "Valence is much harder to tell from acoustics alone, and recognition is shaped by culture, individual differences and context.",
     "Crucially, <b>emotional expression</b> (how emotion shows in the voice) is not the same as what the speaker <b>actually felt</b>. A rater can write “sounds like…”, no more."],
    key=["Emotion is perceived from combinations of features", "Arousal shows in the voice; valence is harder", "Do not confuse expression with inner state"],
    terms=[["valence", "感情価"], ["arousal", "覚醒度"], ["emotional expression", "感情表現"]]),
  R("ch07-b", 7, "Placing emotions on two axes", "2つの軸で感情を置いてみる",
    fig="va", figNote="Schematic (simplified from Russell’s 1980 circumplex; positions approximate)",
    lab="emotion",
    task="In the EMOTION LAB you record the emotion you perceived (several, or “can’t tell”), its position on the two axes, the cues you used and your confidence. It is practice in putting evidence into words, not in guessing a right answer.",
    note="Human recordings for the EMOTION LAB are not yet available (script E-01 to E-12). You can load your own recordings to try it.")))

S.append((L("ch08-a", 8, "Perceived intent and observable cues", "聞こえた意図と、確かめられる手がかり",
    "The same “That’s great” can be sincere agreement, sarcasm or a way to wrap up the conversation. Pragmatics studies what utterances are used to do.",
    ["Utterances are not only information but also <b>acts</b>: requesting, promising, apologising (Austin, 1962; Searle, 1969). Meaning beyond the literal words, <b>implicature</b>, can come from context (Grice, 1975); sarcasm is the classic case.",
     "The key in judging intent is to separate <b>observable cues</b> from <b>inference</b>. “The final pitch rises” and “‘great’ is long and stressed” are observations. “They actually disagree” is an inference.",
     "Intent depends heavily on context. With no context given, writing why the judgment splits (“could be a question or a request”) is itself a good evaluation."],
    key=["An utterance is information and an act", "Write observation and inference separately", "Without context, explain why it splits"],
    terms=[["pragmatics", "語用論"], ["speech act", "発話行為"], ["implicature", "含意"]]),
  R("ch08-b", 8, "From observation to inference", "観察から推測までの階段",
    fig="ladder", figNote="Schematic · this book’s own structure",
    lab="intention",
    task="In the INTENTION LAB you first judge intent without context, then read the context and judge again. If your judgment changes, note which cue you re-read.",
    note="Human recordings for the INTENTION LAB are not yet available (script I-01 to I-10).")))

S.append((L("ch09-a", 9, "Naturalness is not fluency", "自然さと流暢さは違う",
    "Spontaneous conversation naturally contains <b>fillers</b> such as “um”, <b>self-repairs</b> and hesitations mid-sentence. Read speech has fewer of these, and its pauses tend to fall at sentence boundaries.",
    ["Read and spontaneous speech can be told apart to some extent by intonation and timing (Blaauw, 1994; Laan, 1997). But skilled speakers read naturally, and <b>the features overlap</b>, so no single cue settles it.",
     "<b>Fluency</b> is whether speech flows without stumbling. <b>Naturalness</b> is whether it sounds plausible for that speaker in that situation. Conversation with no hesitation at all is fluent, yet can sound unnatural.",
     "Over-acting (exaggerated intonation, for example) is also judged against the scene that was requested."],
    key=["Fillers, repairs and pause placement are cues", "Features overlap, so don’t conclude from one", "Fluent ≠ natural"],
    terms=[["spontaneous speech", "自発話"], ["read speech", "読み上げ音声"], ["disfluency", "非流暢性"]]),
  R("ch09-b", 9, "Ground truth comes from how it was recorded", "正解ラベルは、収録条件で決まる",
    table={"head": ["Cue", "More typical when read", "More typical when spontaneous"], "rows": [
      ["Fillers", "Few", "Many"],
      ["Self-repairs", "Few", "Present"],
      ["Pause position", "Sentence and phrase boundaries", "Also mid-phrase, while thinking"],
      ["Rate", "Fairly steady", "Fluctuates"],
      ["Wording", "Close to written language", "Spoken language"]]},
    lab="naturalness",
    task="The NATURALNESS LAB records your guess (read or spontaneous) separately from how natural it sounded. The ground-truth label is set by the recording condition, not by how it sounds.",
    note="The table shows general tendencies, not rules for every recording. Human recordings are not yet available (script N-01 to N-08).")))

S.append((L("ch10-a", 10, "Does the speech follow the instruction?", "指示どおりに話されているか",
    "AI speech data and evaluation often come with instructions such as “read this calmly and slowly”. Speech adherence asks how far content, style and emotion instructions were followed.",
    ["First, <b>content accuracy</b>. Compare with the script for <b>misreadings</b>, <b>deletions</b> and <b>insertions</b>, and record where each occurs.",
     "Next, <b>style and emotion instructions</b>. Words like “calm” or “bright” leave room for interpretation, so the guideline should give concrete examples (anchor samples). If the instruction itself is ambiguous, raters should not fill the gap themselves; they record that the interpretation splits, which feeds back into the guideline.",
     "Following the instruction and sounding good are separate questions. A delivery can be appealing and still fail adherence."],
    key=["Record misreadings, deletions and insertions with times", "Raters don’t fill in ambiguous instructions", "Rate adherence and quality separately"],
    terms=[["speech adherence", "指示への適合性"], ["misreading", "誤読"], ["deletion / insertion", "脱落・追加"]]),
  R("ch10-b", 10, "Worked example: content accuracy", "記入例：内容の正確性",
    example=[
      ["Script", "明日の会議は、午後三時から第二会議室で行います。<br><i>Meeting at 3 pm in Room 2.</i>"],
      ["Speech (transcript)", "明日の会議は、午後三時から会議室で行います。<br><i>Meeting at 3 pm in the meeting room.</i>"],
      ["Finding", "1 deletion: 「第二」 “No. 2” (around 2.1 s)"],
      ["Observation", "The word 「第二」 is omitted before 「会議室」."],
      ["Assessment", "This changes the meaning: the listener cannot tell which room is meant."],
      ["Recommendation", "Re-record, or flag the sample as failing content accuracy."]],
    task="Errors are weighted by whether they change the meaning. A meaning-changing deletion is a serious failure, however good the delivery.",
    note="A constructed example of the format, not a real evaluation.")))

# ---------------- Part III ----------------
S.append((part_open("III", [11, 12, 13, 14], [
    "Explain what sample rate and bit depth determine",
    "Hear noise, sibilance, plosives, clipping and transients, and match them to figures",
    "Separate what metrics can and cannot tell you"]),
  R("ch11-env", 11, "Fix the playback chain before judging", "評価の前に、再生環境をそろえる",
    fig="chain", figNote="Schematic",
    body=["What you hear is not the audio file itself but the result of passing it through software, converter, headphones, room and ears. Change any link and the sound changes.",
          "So attach the playback setup to every record and never change equipment or volume mid-session. The full text of Chapter 11 will appear in the next edition."])))

S.append((L("ch12-a", 12, "Sample rate and bit depth", "サンプリング周波数とビット深度",
    "Digital audio turns a continuous sound wave into numbers taken at regular intervals.",
    ["How many values are taken per second is the <b>sample rate</b>. The highest frequency it can represent is half of it, the <b>Nyquist frequency</b> (Shannon, 1949): 24 kHz at 48 kHz, 12 kHz at 24 kHz. Higher components left in during conversion produce false tones (aliasing), so they are removed first by <b>anti-aliasing</b> filtering.",
     "How finely each value is graded is the <b>bit depth</b>. Rounding to those steps is <b>quantization</b>; more steps mean smaller rounding error. Each bit adds about 6 dB of range: about 96 dB at 16 bits.",
     "<b>Resampling</b> from 48 kHz to 24 kHz mainly removes content above 12 kHz. WAV (uncompressed) versus MP3 and similar (compressed) is a separate issue."],
    key=["Nyquist = half the sample rate", "Bit depth = fineness (≈6 dB per bit)", "Going to 24 kHz mainly loses content above 12 kHz"],
    terms=[["sample rate", "サンプリング周波数"], ["quantization", "量子化"], ["aliasing", "エイリアシング"]]),
  R("ch12-b", 12, "Conditions for a 24 vs 48 kHz comparison", "24 kHz と 48 kHz を比べる条件",
    canvas="sg-sr", figNote="Computed from a synthetic signal (simulation)",
    caption="Spectrogram of the “24 kHz-equivalent” condition: almost nothing above the dotted line (11 kHz).",
    plays=["sr-48", "sr-24"], lab="samplerate",
    checklist=["Make both from one master, with anti-aliasing", "Match their levels (RMS or loudness)", "Log the playback device and output rate", "Compare blind (e.g. ABX)"],
    note="A different sample rate is not always audible. If the material has no high-frequency content, there is little to hear.")))

S.append((L("ch13-a", 13, "Naming degradations precisely", "劣化の種類を言葉で区別する",
    "“It sounds bad” can’t be fixed. Say what happens, when, and how much.",
    ["<b>Noise floor</b>: the constant background noise even in silent parts (air conditioning, equipment). <b>Sibilance</b>: high “s” energy so strong it stings. <b>Plosive (pop)</b>: a low thump when the breath of /p/ or /b/ hits the microphone.",
     "<b>Clipping</b>: the signal exceeds the maximum that can be recorded, flattening the wave tops; it is heard as <b>distortion</b>. <b>Transient</b>: a very short sudden change, such as a click at an edit point. <b>Dropout</b>: a momentary gap or loss.",
     "Others include codec <b>artifacts</b>, the “underwater” sound of heavy noise reduction, and room <b>reverberation</b>. Always record <b>time</b> and <b>severity</b>."],
    key=["Degradations have names", "Always add time and severity", "Write guesses about causes apart from observations"],
    terms=[["sibilance", "歯擦音"], ["clipping", "クリッピング"], ["transient", "過渡音"]]),
  R("ch13-b", 13, "Hear it, see it, match them", "聴いて、見て、対応づける",
    canvas="sg-sib", figNote="Computed from a synthetic signal (simulation)",
    caption="Schematic with sibilance raised by 12 dB. The dark bands above 4 kHz correspond to the “s”.",
    plays=["clean", "snr-20", "sib-12", "clip-2", "click"],
    lab2=["noise", "sibilance"],
    task="Listen to the five sounds and name each degradation. In the two labs the figures switch to match whatever you play.",
    note="All synthetic. In real recordings these vary with speaker, microphone and room.")))

S.append((L("ch14-a", 14, "What metrics can and cannot tell", "測定値でわかること、わからないこと",
    "Metrics make evaluations checkable. But a metric is not, by itself, a quality score.",
    ["<b>RMS</b> is the average level over a stretch; <b>peak</b> is the instantaneous maximum. A very small gap between them (the <b>crest factor</b>) suggests heavy compression or clipping. <b>LUFS</b> is a programme-loudness unit designed to track perceived loudness, defined in ITU-R BS.1770.",
     "<b>SNR</b> (signal-to-noise ratio) expresses the ratio of signal to noise in dB. Measuring it requires deciding what counts as signal and what as noise, and the value depends on that decision.",
     "Automatic F0 tracking is error-prone with breathy or creaky voices and in noise (octave errors, for example). Check metrics by listening before you rely on them. <b>The relationship between subjective quality and objective metrics depends on purpose and material.</b>"],
    key=["RMS, peak, LUFS and SNR measure different things", "Always state the method and the segment", "Check metrics by ear before using them"],
    terms=[["RMS", "二乗平均平方根"], ["LUFS", "ラウドネス単位"], ["signal-to-noise ratio", "信号対雑音比"]]),
  R("ch14-b", 14, "Values computed in this page", "この画面で計算した値",
    metrics=["clean", "snr-20", "clip-2", "click"], figNote="Computed by this page from synthetic signals",
    task="These values were just computed by your device. For the clipped sound, check that the crest factor drops and flat runs (traces of clipped tops) appear. For the noisy sound RMS goes up, which does not mean it got “better”.",
    note="LUFS is not shown, because the K-weighting and gating implementation has not been verified.")))

# ---------------- Part IV ----------------
S.append((part_open("IV", [15, 16, 17, 18, 19], [
    "Choose MOS, pairwise comparison or ABX to fit the purpose",
    "Write comments split into observation, assessment and recommendation",
    "Explain why agreement is checked with chance-corrected statistics"]),
  R("ch15-ai", 15, "AI speech and human evaluation", "AI音声と人間の評価",
    table={"head": ["Technology", "Input → output"], "rows": [
      ["TTS (speech synthesis)", "Text → speech"],
      ["ASR (speech recognition)", "Speech → text"],
      ["Voice conversion (VC)", "Speech → speech in another voice"],
      ["Speech-to-speech", "Speech → speech (translation, response…)"]]},
    body=["Typical AI speech problems include misreadings, unnatural intonation, emotion that doesn’t fit the context, noise or metallic timbre, and instability where the same text comes out differently each time.",
          "Many of these are hard to capture with automatic metrics, so human evaluation is needed (King, 2014). The full text of Chapter 15 will appear in the next edition."])))

S.append((L("ch16-a", 16, "Choose the method for the question", "目的に合わせて評価方法を選ぶ",
    "The method follows from what you want to know. No single method does everything.",
    ["A <b>MOS</b> (mean opinion score) test rates each sample on an absolute scale, often five points, and averages over many raters. It is defined for telephone speech quality in ITU-T P.800, with a crowdsourcing procedure in ITU-T P.808. For noise suppression, ITU-T P.835 rates speech, background noise and overall quality separately.",
     "<b>Pairwise comparison</b> asks which of two samples is better (or by how much) and suits small differences. <b>A/B test</b> is the general name for comparing two. An <b>ABX test</b> checks whether a difference can be heard at all.",
     "In every method: <b>blinding</b> (raters don’t know which condition is which), <b>randomised</b> order, and <b>control conditions</b> such as anchor samples."],
    key=["MOS = absolute, pairwise = relative, ABX = discrimination", "Blinding, randomisation, controls", "Use standards within their scope"],
    terms=[["mean opinion score (MOS)", "平均オピニオン評点"], ["pairwise comparison", "一対比較"], ["ABX test", "ABXテスト"]]),
  R("ch16-b", 16, "Methods compared, and ABX practice", "方法の比較と、ABX の練習",
    table={"head": ["Method", "Question answered", "Good for"], "rows": [
      ["MOS (absolute)", "What score is this sample?", "Ranking overall quality across many conditions"],
      ["Pairwise", "Is A or B better?", "Small differences, before/after"],
      ["ABX", "Is X the same as A or B?", "Whether a difference is audible at all"]]},
    lab="abx",
    body=["Note: ITU-T P.800 and related standards are for evaluating telecommunication speech quality. They are not standards for evaluating emotion or speaker intent, and this book does not apply their names to such evaluations."],
    task="In the ABX LAB, run 16 trials of “no clipping vs. light clipping” and record your score and the probability of doing that well by chance.")))

S.append((L("ch17-a", 17, "Annotation: turning judgments into data", "アノテーション：判断を、使えるデータにする",
    "Annotation attaches judgments and information to audio as labels, producing data for machine learning and quality control.",
    ["First decide the <b>unit</b>: the whole file, each sentence, or a moment in time. Then the <b>label types</b>: <b>categories</b> such as “noise” or “clipping”, <b>ordinal scales</b> such as 1–5, and <b>timestamps</b> for where problems occur.",
     "Always record the <b>evidence</b>. Split comments into <b>observation</b> (what was heard), <b>assessment</b> (how it changed the rating) and <b>recommendation</b>. Splitting them lets other raters and developers see where they agree and where judgment diverged.",
     "Not forcing a score when unsure is part of quality. Record <b>confidence</b>, and choose <b>cannot judge</b> or <b>on hold</b> when you can’t decide."],
    key=["Decide unit, labels, scale and timing first", "Split observation / assessment / recommendation", "Confidence and “on hold” are valid answers"],
    terms=[["annotation", "アノテーション"], ["ordinal scale", "順序尺度"], ["confidence", "確信度"]]),
  R("ch17-b", 17, "The comment template", "評価コメントの型",
    example=[
      ["Observation", "The final phrase contains a noticeable rise in pitch.<br>文末の句で、高さがはっきり上がっている。"],
      ["Assessment", "This may weaken the impression of finality in the given context.<br>この文脈では、言い切りの印象を弱める可能性がある。"],
      ["Recommendation", "Consider a more controlled final pitch contour if a decisive delivery is required.<br>断定的な話し方が求められる場合は、文末の高さの動きを抑えることを検討する。"]],
    lab="annotation",
    task="In the ANNOTATION LAB, listen to “Pairwise B”, pick one problem, write a comment in this three-part form, and export it as CSV or JSON.",
    note="Records are stored only in your own browser.")))

S.append((L("ch18-a", 18, "Seven evaluation axes (proposal v0.1)", "7つの評価軸（提案モデル v0.1）",
    "This book proposes seven evaluation axes for Japanese speech, as a first draft.",
    ["① <b>Acoustic fidelity</b> (no noise, distortion or dropouts) ② <b>Intelligibility</b> (can the words be understood) ③ <b>Prosodic appropriateness</b> (pitch, rate and pauses fit content and context) ④ <b>Emotional fit</b> (sounds like the requested emotion) ⑤ <b>Intent conveyance</b> (the purpose comes across) ⑥ <b>Naturalness</b> (plausible for this speaker and situation) ⑦ <b>Instruction adherence</b> (follows script and instructions).",
     "Each axis’s definition, exclusions, 1–5 rubric and cannot-judge rules are in Guideline v0.1.",
     "<b>Never add the seven scores into one “overall quality score”.</b> Which axes matter depends on the purpose (e.g. ①②⑦ for read speech, ③④⑤ for emotional delivery). The model is an <b>unvalidated proposal</b>; its validity and reliability still need testing with raters."],
    key=["Choose axes to fit the purpose", "Never sum them into one score", "An unvalidated proposal"],
    terms=[["evaluation dimension", "評価軸"], ["exclusion criteria", "除外条件"], ["rubric", "ルーブリック"]]),
  R("ch18-b", 18, "Rubric example: prosodic appropriateness", "採点基準の例：韻律の適切性",
    table={"head": ["Score", "Criterion"], "rows": [
      ["5", "Pitch, rate and pauses fit content and context; nothing unnatural draws attention"],
      ["4", "About one small oddity, with no effect on how the meaning comes across"],
      ["3", "Several noticeable oddities, but the meaning is conveyed correctly"],
      ["2", "Misplaced boundaries or emphasis could cause misunderstanding"],
      ["1", "Prosody does not fit the content and hinders understanding"],
      ["N/A", "Prosody cannot be judged because of noise, dropouts etc. (record why)"]]},
    body=["Exclusions: noise and distortion belong to “acoustic fidelity” and misreadings to “instruction adherence”; they are not penalised here."],
    note="These criteria are this book’s proposal (v0.1), to be revised while collecting boundary cases and anchor samples and checking inter-rater agreement.")))

S.append((L("ch20-a", 20, "A worked pairwise comparison", "一対比較の評価実例",
    "Now a pairwise comparison with two samples you can actually hear, and a written report. The samples are synthetic, so exactly what was done to them is known.",
    ["<b>A</b>: a schematic utterance “sa-i-o” (no degradation). <b>B</b>: the same material with ① pink noise added (SNR 32 dB), ② hard clipping at 55% of peak, and ③ one click near 0.62 s. A and B are matched in RMS (average level).",
     "Only one axis is rated: acoustic fidelity. Normally the rater would listen without knowing the processing. This spread lets you check, with the processing known, how observations, measurements and perception line up.",
     "The values on the right were just computed by your device from A and B."],
    key=["Match levels before comparing", "Rate one axis at a time", "Line up processing, observation and measurement"],
    terms=[["pairwise comparison", "一対比較"], ["acoustic fidelity", "音響的忠実度"]]),
  R("ch20-b", 20, "Evaluation report (EN / JA)", "評価レポート（日英）",
    plays=["pair-a", "pair-b"], figNote="Measurements computed by this page from synthetic signals",
    metrics=["pair-a", "pair-b"],
    example=[
      ["Verdict", "Acoustic fidelity: A is better (confidence: high)<br>音響的忠実度：A が良い（確信度：高）"],
      ["Observation", "B has broadband background noise throughout, a brief click near 0.62 s, and a slightly harsh, distorted quality on louder vowels."],
      ["Assessment", "These do not prevent understanding, but they lower acoustic fidelity relative to A."],
      ["Recommendation", "Check gain staging to avoid clipping, and inspect the edit around 0.62 s."]],
    note="The verdict and comments are a worked example for synthetic signals whose processing is known. In a real evaluation the rater would not know the processing.")))

S.append((L("ch19-a", 19, "Agreement beyond chance", "一致しているか、偶然か",
    "Ratings are reliable when the same rater gets similar results on repeat (<b>intra-rater reliability</b>) and different raters do too (<b>inter-rater reliability</b>).",
    ["The simplest index is <b>raw agreement</b>, but with two choices even guessing agrees about half the time. Chance-corrected indices are used instead: <b>Cohen’s κ</b> for two raters (Cohen, 1960), and <b>Krippendorff’s α</b>, which handles more raters, missing data and different scale types (Hayes & Krippendorff, 2007).",
     "Interpretation guides exist (e.g. Landis & Koch, 1977), but the level required depends on the purpose; they are not pass marks.",
     "When agreement is low, <b>analyse the disagreements</b>. Most come from vague definitions or missing boundary cases. Run <b>calibration</b> with anchor samples and revise the guideline."],
    key=["Raw agreement can’t separate out chance", "When to use κ and when α", "Disagreement is material for the guideline"],
    terms=[["inter-rater reliability", "評価者間信頼性"], ["Cohen’s kappa", "カッパ係数"], ["calibration", "キャリブレーション"]]),
  R("ch19-b", 19, "Computing kappa by hand", "κ の計算例",
    kappa={"a": 40, "b": 10, "c": 5, "d": 45},
    figNote="Calculation with fictional numbers (not measured data)",
    body=["Suppose two raters label 100 samples “problem / no problem”."],
    task="Try changing the counts. For example, when nearly everything is “no problem” for both raters, agreement can be high while κ is low.",
    note="This is not an agreement figure computed from the author’s or the labs’ records.")))

BACK = {
 "limits": {
   "id": "limits", "kind": "lesson", "ch": None, "title": "Limitations and future validation", "en": "この先行版の限界と、今後の検証",
   "lead": "This is an unfinished textbook that puts scientific accuracy first. What it does not yet do is stated here.",
   "body": ["<b>Audio</b>: experiments that need human speech (emotion, intent, naturalness, real-speech pitch and prosody) have no recordings yet. Synthetic signals are never used as a stand-in for human voices. The recording script and specification are in the appendix.",
            "<b>Evaluation model</b>: the five layers and seven axes are this book’s proposals and have not been validated with raters. Validation will need repeated ratings by several raters, intra- and inter-rater agreement, and a set of anchor and boundary samples.",
            "<b>Numbers</b>: no measured accuracy, reproducibility or inter-rater agreement appears in this book. A figure of “about 90% reliability” seen in a job posting is that employer’s guidance, not this book’s pass mark or an international standard.",
            "<b>Missing chapters</b>: the full text of Chapters 11 and 15 and the Chapter 20 exercises will appear in the next edition."],
   "key": [], "terms": []},
}

PROSE = {
 "about": {"title": "About this book", "en": "この本について", "html": """
<p>This is an introduction to <b>hearing</b> differences in voices, <b>measuring</b> them and <b>putting the judgment into words others can check</b>. From the basics of acoustics, psychoacoustics and phonetics to AI speech evaluation, annotation and reliability, it is built to be learned by listening.</p>
<p>It is an <b>independent, self-published educational resource</b>. It is not an official, certified or endorsed material of any company or organisation, nor preparation material for any hiring test. </p>
<p>How it was made: planned and supervised by the author, Tsuyoshi Yamashita, with text, figures and code drafted with AI assistance (Anthropic’s Claude). The author’s review of the text is in progress.</p>
<dl class="legend"><dt>Schematic</dt><dd>Shows an idea; not a measurement</dd><dt>Computed from a synthetic signal</dt><dd>Figures and values this page computes from sounds it generates</dd><dt>Fictional numbers</dt><dd>Examples that show how a calculation works</dd></dl>"""},
 "english": {"title": "Overview", "en": "概要", "lang": "en", "html": """
<p><b>VOICE EVALUATION</b> is an interactive textbook on how to listen to speech critically, describe what is heard in verifiable terms, and turn those judgments into reliable annotation data for speech technology. This is the English edition; the original is Japanese.</p>
<p>The preview edition covers acoustics, hearing, speech production, prosody, vocal emotion, speaker intention, read vs. spontaneous speech, speech adherence, digital audio, degradations and artifacts, listening-test methods (MOS, pairwise, ABX), annotation, guideline design, and inter-rater reliability.</p>
<p>Ten listening labs run in the browser. Labs that need human speech are clearly marked as <i>not yet recorded</i>; synthetic signals are never presented as human voices. All metrics shown are computed live from synthetic stimuli. No listening accuracy or agreement figures are reported, because none have been measured yet.</p>
<p>Japanese examples (pitch accent, sample sentences) are kept in Japanese with English glosses, because the evaluation framework is designed for Japanese speech.</p>"""},
 "howto": {"title": "How to use this book", "en": "この本の使い方", "html": """
<p>Read the idea on the <b>left page</b> of each spread; listen, look, compare and write on the <b>right page</b>.</p>
<dl class="howto"><div class="row"><dt>▶ button</dt><dd>Plays a synthetic signal computed on the spot. Press again to stop.</dd></div>
<div class="row"><dt>LAB</dt><dd>Opens a listening lab. All ten labs are also under “Labs” at the top.</dd></div>
<div class="row"><dt>Key points</dt><dd>What to take away from the spread.</dd></div>
<div class="row"><dt>Terms</dt><dd>English terms with their Japanese equivalents, also collected in the glossary.</dd></div></dl>
<p class="caution"><b>Before you listen</b>: start with the volume low. Headphones are recommended, but avoid long continuous listening.</p>"""},
}

PROFILE = {"title": "About the author", "en": "著者について", "html": """
<p class="pf-name">Tsuyoshi Yamashita<span>山下剛史</span></p>
<p class="pf-role">Director, HYOGEN LAB 408 (表現科学研究所)</p>
<ul class="pf">
<li>Entered voice and music as a vocalist after high school; about 30 years as a performer.</li>
<li>Teaching voice since 2006; about 200 students to date at his voice school Koejuku (声塾), mainly singing, coached through spoken instruction.</li>
<li>Coached voice actress Kaori Maeda and singer Diana Garnet; voice direction on Kenta Matsukuma’s solo debut.</li>
<li>Practical production experience with RVC voice-conversion models.</li>
<li>Recording equipment: Neumann KU100 (binaural head), Neumann U87 Ai.</li>
<li>Published a modern Japanese rendering of Zeami’s <i>Fūshikaden</i>; preprint on Jxiv (ORCID 0009-0009-9914-4824).</li>
</ul>
<p class="pf-note">Role in this book: concept, structure and supervision. He has no formal training in audio engineering; this book is also part of a structured study of acoustics and evaluation methodology. Biography is self-reported and includes items awaiting confirmation.</p>"""}

GLOSSARY = [
 ["ABX test", "ABXテスト", "Answer whether X matches reference A or B, to check whether a difference is audible"],
 ["annotation", "アノテーション", "Attaching labels and judgments to audio so it can be used as data"],
 ["anti-aliasing", "アンチエイリアシング", "Removing components above the Nyquist frequency before sampling"],
 ["blind evaluation", "ブラインド評価", "Evaluating without being told the conditions"],
 ["calibration", "キャリブレーション", "Aligning raters’ judgments with anchor samples"],
 ["clipping", "クリッピング", "The signal exceeds full scale and the waveform tops are cut off"],
 ["Cohen’s kappa", "Cohen の κ", "Agreement between two raters, corrected for chance"],
 ["formant", "フォルマント", "A frequency band strengthened by vocal-tract resonance"],
 ["fundamental frequency (F0)", "基本周波数", "Vocal-fold vibrations per second; a measurable quantity"],
 ["inter-rater reliability", "評価者間信頼性", "How well different raters agree"],
 ["intonation", "イントネーション", "Pitch movement across an utterance"],
 ["intra-rater reliability", "評価者内信頼性", "How consistent one rater is on repeat"],
 ["Krippendorff’s alpha", "Krippendorff の α", "Agreement index handling several raters, missing data and scale types"],
 ["loudness", "ラウドネス", "Perceived loudness; LUFS is a programme-loudness unit"],
 ["mean opinion score (MOS)", "平均オピニオン評点", "The average of absolute ratings by many raters"],
 ["mora", "モーラ", "The timing unit of Japanese"],
 ["noise floor", "ノイズフロア", "The level of the constant background noise"],
 ["Nyquist frequency", "ナイキスト周波数", "Half the sample rate; the highest frequency that can be represented"],
 ["pairwise comparison", "一対比較", "Judging which of two samples is better"],
 ["plosive (pop)", "破裂音（ポップ）", "A low thump when the breath of /p/ etc. hits the microphone"],
 ["prosody", "プロソディ", "Pitch, duration, intensity and pauses: the shape of speech"],
 ["sibilance", "歯擦音", "High fricative energy of “s” sounds; harsh when too strong"],
 ["signal-to-noise ratio (SNR)", "信号対雑音比", "Ratio of signal to noise power, in dB"],
 ["spectrogram", "スペクトログラム", "Frequency content over time, shown as shading"],
 ["spontaneous speech", "自発話", "Speech produced without a script"],
 ["transient", "過渡音", "A very short sudden change, such as a click"],
]

APPENDIX = {"title": "Appendix: recording script (excerpt)", "en": "付録：音源収録台本（抜粋）", "html": """
<p>Recordings for the human-speech labs follow a script and spec (full text in recording-script.md, in Japanese).</p>
<table class="tbl"><thead><tr><th>ID</th><th>Lab</th><th>Content</th></tr></thead><tbody>
<tr><td>P-01–08</td><td>Prosody</td><td>One sentence read with different rate, intonation, pauses and emphasis</td></tr>
<tr><td>E-01–12</td><td>Emotion</td><td>A neutral sentence read with an instructed emotional expression (expression, not inner state)</td></tr>
<tr><td>I-01–10</td><td>Intent</td><td>One sentence read as question, request, command, empathy or sarcasm, plus a context sentence</td></tr>
<tr><td>N-01–08</td><td>Naturalness</td><td>Talk freely on a topic, then read the transcript of that talk as a script</td></tr></tbody></table>
<p><b>Spec</b>: 48 kHz / 24-bit / mono WAV; fixed mic distance; peaks below about −6 dBFS; unprocessed original kept. Signed consent from each speaker, with the permitted scope of publication.</p>"""}

def build():
    import importlib.util, os
    spec = importlib.util.spec_from_file_location('c', os.path.join(os.path.dirname(__file__), 'content.py'))
    c = importlib.util.module_from_spec(spec); spec.loader.exec_module(c)
    pages = []
    for l, r in S:
        pages.append(l); pages.append(r)
    refs = []
    heads = ["Standards (status checked on the ITU website, 6 December 2026)", "Acoustics, hearing and speech production", "Prosody, emotion, intent and naturalness", "Evaluation methods and reliability"]
    for (h, lst), eh in zip(c.REFS, heads):
        refs.append([eh, [r.replace("適用範囲：", "Scope: ").replace("通信の音声品質の主観評価（ACR・DCR・CCR）。", "subjective quality of transmitted speech (ACR, DCR, CCR).").replace("クラウドソーシングによる音声品質の主観評価。", "subjective speech quality evaluated through crowdsourcing.").replace("雑音抑圧を含む系の評価（音声・背景雑音・全体の3尺度）。", "systems with noise suppression (three scales: speech, background noise, overall).") for r in lst]])
    return {"meta": META, "lang": "en",
            "chapters": [{"n": k, "ja": v[0], "en": v[1], "part": v[2], "included": k in INCLUDED} for k, v in CH.items()],
            "parts": [{"id": k, "num": v[0], "ja": v[1], "en": v[2]} for k, v in PARTS.items()],
            "pages": pages, "back": BACK, "prose": PROSE, "profile": PROFILE, "refs": refs, "glossary": GLOSSARY, "appendix": APPENDIX}

if __name__ == "__main__":
    d = build()
    assert [p["id"] for p in d["pages"]] == [p["id"] for p in json.load(open("/home/claude/ve/book.json", encoding="utf-8"))["pages"]], "page ids differ from JA edition"
    json.dump(d, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("ok", len(d["pages"]), "pages")
    for g in d["refs"]:
        for r in g[1]:
            if any(ord(ch) > 0x3000 for ch in r): print("JA left in ref:", r[:80])
