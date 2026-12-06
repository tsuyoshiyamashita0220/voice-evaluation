/* VOICE EVALUATION — i18n-en.js
   English translation layer for the listening labs (labs.js), loaded only by en.html.
   The lab code stays identical in both editions: this file translates its data (stimulus labels,
   lab names, form fields) and, with a MutationObserver, any Japanese text that the labs write
   into the page. Strings are matched whole; messages with numbers use the patterns below. */
(() => {
  'use strict';
  const D = {
    // ---- stimuli ----
    '220 Hz 純音': '220 Hz pure tone', '440 Hz 純音': '440 Hz pure tone', '440 Hz 純音（−6 dB）': '440 Hz pure tone (−6 dB)', '1000 Hz 純音': '1000 Hz pure tone',
    '合成母音「あ」F0 120 Hz': 'Synthetic /a/ F0 120 Hz', '合成母音「い」F0 120 Hz': 'Synthetic /i/ F0 120 Hz', '合成母音「う」F0 120 Hz': 'Synthetic /u/ F0 120 Hz',
    '合成母音「え」F0 120 Hz': 'Synthetic /e/ F0 120 Hz', '合成母音「お」F0 120 Hz': 'Synthetic /o/ F0 120 Hz', '合成母音「あ」F0 200 Hz': 'Synthetic /a/ F0 200 Hz',
    '上昇調（F0 120→175 Hz）': 'Rising (F0 120→175 Hz)', '下降調（F0 140→100 Hz）': 'Falling (F0 140→100 Hz)',
    '2拍「高低」型の模式音': '2-mora high–low schematic', '2拍「低高」型の模式音': '2-mora low–high schematic',
    '拍の列：遅い（1拍 約0.26秒）': 'Mora train: slow (≈0.26 s each)', '拍の列：速い（1拍 約0.14秒）': 'Mora train: fast (≈0.14 s each)',
    '間：均等に配置': 'Pauses: even', '間：4拍＋4拍にまとめる': 'Pauses: 4 + 4 grouping',
    '基準（劣化なし）': 'Reference (clean)', 'ピンク雑音 SNR 40 dB': 'Pink noise SNR 40 dB', 'ピンク雑音 SNR 30 dB': 'Pink noise SNR 30 dB', 'ピンク雑音 SNR 20 dB': 'Pink noise SNR 20 dB', 'ピンク雑音 SNR 10 dB': 'Pink noise SNR 10 dB',
    '歯擦音 基準': 'Sibilance: reference', '歯擦音 +6 dB': 'Sibilance +6 dB', '歯擦音 +12 dB': 'Sibilance +12 dB',
    '破裂の衝撃なし': 'No plosive burst', '強い低域の衝撃（ポップ様）': 'Strong low thump (pop-like)',
    'クリッピングなし': 'No clipping', '軽いクリッピング': 'Light clipping', '強いクリッピング': 'Heavy clipping',
    'クリック（過渡音）を1つ含む': 'One click (transient)', '30 ms の音切れを含む': 'One 30 ms dropout',
    '48 kHz 条件（マスターそのまま）': '48 kHz condition (master as is)', '24 kHz 相当（11 kHz 以下に帯域制限）': '24 kHz-equivalent (band-limited to 11 kHz)',
    '12 kHz 確認音（小さめ）': '12 kHz check tone (quiet)', '14 kHz 確認音（小さめ）': '14 kHz check tone (quiet)', '16 kHz 確認音（小さめ）': '16 kHz check tone (quiet)',
    '一対比較 A': 'Pairwise A', '一対比較 B': 'Pairwise B',
    // ---- lab list ----
    '音高の微細な差': 'Very small pitch differences', '速度・抑揚・間': 'Rate, intonation and pauses', '知覚した感情と根拠': 'Perceived emotion and evidence', '意図と文脈': 'Intent and context',
    '段階的な雑音': 'Graded noise', '歯擦音・破裂・過渡音': 'Sibilance, plosives, transients', '24 kHz と 48 kHz': '24 kHz vs 48 kHz', '台本読みと自発話': 'Read vs spontaneous',
    'ABX 識別テスト': 'ABX discrimination test', '評価の記録と書き出し': 'Record and export ratings',
    '合成信号': 'Synthetic', '合成信号＋収録音声（未収録）': 'Synthetic + recordings (not yet)', '収録音声が必要': 'Needs recordings', '合成信号＋読み込んだ音声': 'Synthetic + your files',
    '聴覚実験室': 'Listening labs', '実験室一覧': 'All labs', '実験室を閉じる': 'Close the lab',
    // ---- common ----
    '条件': 'Conditions', '課題': 'Task', '実験室の音量': 'Lab volume', '収録音声': 'Recordings', '収録音声：未収録': 'Recordings: not yet made',
    '再生前に音量を小さめにしてから、少しずつ上げてください。長時間の連続試聴は聴覚疲労の原因になります。': 'Turn the volume down before playing, then raise it gradually. Long continuous listening causes auditory fatigue.',
    '10の実験室は、合成信号で動くものと、人間の収録音声が必要なものに分かれます。合成信号は聴取の練習用であり、人間の音声の代わりにはなりません。': 'The ten labs either run on synthetic signals or need human recordings. Synthetic signals are for listening practice; they are no substitute for human voices.',
    'この実験に使う人間の音声は、まだ収録されていません。音のないボタンは置いていません。収録台本と仕様は、目次の「付録：音源収録台本」と配布資料 recording-script.md にあります。': 'The human speech for this lab has not been recorded yet, so there are no silent buttons here. The recording script and spec are in the appendix and in recording-script.md.',
    '自分の音声ファイルを読み込む': 'Load your own audio file', 'ファイル未選択（端末の中だけで再生し、どこにも送信しません）': 'No file chosen (played on your device only; nothing is uploaded)',
    '読み込んだ音声を再生': 'Play loaded audio', '自分の収録音声で試す': 'Try with your own recording',
    'この判断を記録': 'Save this judgment', '判断の根拠（観察したこと）': 'Evidence (what you observed)', '例：文末で声が上がり、最後の語が長く伸びていた': 'e.g. the voice rose at the end and the last word was drawn out',
    'この端末では音を鳴らせません': 'This device cannot play audio', 'この音は用意できませんでした': 'This sound could not be prepared', '記録しました': 'Saved',
    'まだ記録はありません。': 'No records yet.', '履歴を消しました': 'History cleared', '記録を消しました': 'Records cleared',
    '音声ファイルを読み込めませんでした': 'Could not load the audio file', 'このファイルは再生できない形式でした': 'This file format cannot be played',
    '内容をコピー': 'Copy contents', 'コピーしました': 'Copied', '選択しました。長押しでコピーしてください': 'Selected. Long-press to copy',
    // ---- pitch ----
    '2つの音を続けて鳴らします。2つ目は1つ目より高いか低いかを答えてください。純音（1つの周波数だけの音）と、倍音を含む合成母音で、同じ差でも聞こえ方が変わるかを比べます。': 'Two sounds play in a row. Say whether the second is higher or lower than the first. Compare pure tones (a single frequency) with synthetic vowels (with harmonics) to see whether the same difference is heard differently.',
    '音の種類': 'Sound type', '純音': 'Pure tone', '合成母音': 'Synthetic vowel', '高さの差': 'Pitch difference', '▶ 2音を鳴らす': '▶ Play the two sounds',
    '2つ目が高い': 'Second is higher', '2つ目が低い': 'Second is lower', 'まだ回答はありません。': 'No answers yet.', 'この結果の読み方': 'How to read this result', '正解です。': 'Correct.',
    'ここでの正答数は、あなたの今の環境（機器・音量・集中度）での練習記録です。聴取能力の検定や、何らかの基準への合否を示すものではありません。純音の周波数弁別閾は条件によって変わり、中音域で約0.2〜0.5%程度という報告があります（Wier ほか 1977）。1%は約17セントです。': 'Your score here is a practice record for your current setup (equipment, volume, attention). It is not a test of hearing ability and not a pass/fail against any standard. Pure-tone frequency discrimination depends on conditions; around 0.2–0.5% has been reported in the mid range (Wier et al., 1977). 1% is about 17 cents.',
    // ---- prosody ----
    '発話の速度・抑揚・間の違いを、まず模式音で聴き分けます。模式音は「母音の列」なので言葉の意味はありません。韻律だけを取り出して聴くための練習台です。': 'Start by hearing differences in rate, intonation and pausing with schematics. They are strings of vowels with no meaning: a way to listen to prosody on its own.',
    '模式音はすべて合成信号です。実際の日本語の発話（同じ文を速度・抑揚・間・強調を変えて読んだもの）は収録台本 P-01〜P-08 で収録予定です。': 'All schematics are synthetic. Real Japanese speech (one sentence read with different rate, intonation, pauses and emphasis) will be recorded from script P-01 to P-08.',
    '抑揚（F0 の動き）': 'Intonation (F0 movement)', '2拍のアクセント型（模式）': 'Two-mora accent patterns (schematic)', '速度': 'Rate', '間の配置': 'Pause placement',
    '「間：4拍＋4拍にまとめる」を聴き、どこで区切りを感じたかを、拍の番号（1〜8）で書き留めてください。区切りの手がかりが「無音の長さ」だけだったか、それ以外もあったかを確かめます（この模式音では、手がかりは無音の長さとわずかな F0 の下降だけです）。': 'Listen to “Pauses: 4 + 4 grouping” and note where you hear the break, by mora number (1–8). Check whether the only cue was the silence or something else too (in this schematic the cues are the silence and a slight F0 fall).',
    // ---- noise ----
    '同じ合成音声（模式的な「さ・い・お」）に、ピンク雑音を段階的に加えます。雑音が「聞こえ始める」点と、「気になり始める」点は同じではありません。2つを分けて書き留めてください。': 'Pink noise is added in steps to the same synthetic utterance (a schematic “sa-i-o”). The point where you first notice noise and the point where it starts to matter are not the same. Note them separately.',
    'SNR は信号区間全体の RMS を基準に、この画面のプログラムが計算して混ぜています（ピンク雑音、乱数の種は固定）。各条件の全体の大きさはそろえていないため、雑音が多いほど少し大きく聞こえます。': 'SNR is computed by this page against the RMS of the whole signal (pink noise, fixed random seed). Overall levels are not matched, so noisier conditions sound slightly louder.',
    '波形（合成信号から計算）：最後に再生した条件': 'Waveform (computed from the synthetic signal): last condition played', '選んだ条件の波形': 'Waveform of the chosen condition',
    '①雑音の存在に気づいた最初の条件、②雑音が評価に影響すると判断した最初の条件、を書き留め、①と②の間で何が変わったかを言葉にしてください。': 'Note ① the first condition where you noticed noise and ② the first where it would affect your rating, then describe what changed between ① and ②.',
    // ---- sibilance ----
    '歯擦音（サ行などの「シー」という成分）、破裂音の低い衝撃、クリック、音切れ、クリッピングを聴き、スペクトログラムや波形の上でどこに現れるかを対応づけます。': 'Listen to sibilance (the hiss of “s”), a low plosive thump, a click, a dropout and clipping, and match each to where it appears on the spectrogram and waveform.',
    'すべて合成信号です。歯擦音は約 4〜12 kHz を中心とする帯域雑音で近似しています。実際の /s/ の音響特性は話者・母音環境・マイク位置によって大きく変わります。再生前に音量を小さめにしてから、少しずつ上げてください。長時間の連続試聴は聴覚疲労の原因になります。': 'All synthetic. Sibilance is approximated with band-limited noise centred roughly on 4–12 kHz; real /s/ varies widely with speaker, vowel context and microphone position. Turn the volume down before playing, then raise it gradually. Long continuous listening causes auditory fatigue.',
    '歯擦音の強さ': 'Sibilance level', '破裂・過渡音・音切れ': 'Plosive, transient, dropout', 'クリッピング': 'Clipping', 'スペクトログラム': 'Spectrogram', '波形': 'Waveform',
    'スペクトログラム（合成信号から計算）：横が時間、縦が周波数、濃いほど強い': 'Spectrogram (computed from the synthetic signal): time across, frequency up, darker = stronger', '波形（同上）': 'Waveform (same)',
    // ---- sample rate ----
    '同じマスター音源から作った「48 kHz 条件」と「24 kHz 相当」を比べます。ここで比べているのは、主に「約11〜12 kHz より上の成分があるかないか」です。': 'Compare a “48 kHz condition” and a “24 kHz-equivalent” made from the same master. What you are really comparing is whether content above about 11–12 kHz is present.',
    'マスター：48 kHz で合成した「さ・さ」（歯擦音は 4.5 kHz 以上の雑音で、20 kHz 近くまで成分を持つ）。24 kHz 相当：511タップの窓関数法 FIR（Blackman 窓）で 11 kHz 付近から上を除去したもの。24 kHz に変換したときのアンチエイリアシング処理を、48 kHz のまま再現した形で、ブラウザの間引き・補間の品質に結果が左右されないようにしています。両者は RMS をそろえています。': 'Master: “sa-sa” synthesised at 48 kHz (the sibilant is noise above 4.5 kHz, with content up to nearly 20 kHz). 24 kHz-equivalent: the same with content above about 11 kHz removed by a 511-tap windowed-sinc FIR (Blackman window). This reproduces the anti-aliasing of a 24 kHz conversion while staying at 48 kHz, so the browser’s own resampling quality does not affect the result. Both are RMS-matched.',
    'スペクトログラム（合成信号から計算）。点線は 11 kHz。': 'Spectrogram (computed from the synthetic signal). Dotted line: 11 kHz.',
    '差が聞こえなくても、異常ではありません。': 'Not hearing a difference is normal.',
    '高い周波数の聞こえは年齢とともに低下しやすく、個人差も大きい（ISO 7029）。': 'High-frequency hearing tends to decline with age and varies a lot between people (ISO 7029).',
    '再生機器（ヘッドホン・DAC）の高域特性で差が消えることがある。': 'The high-frequency response of your headphones or DAC can hide the difference.',
    'ブラウザや OS は内部で出力レート（例：44.1 kHz や 48 kHz）に変換して鳴らす。この端末の出力レート：': 'Browsers and operating systems convert to their output rate (e.g. 44.1 or 48 kHz). This device’s output rate:',
    '人の声のエネルギーの多くは低い帯域にあり、母音中心の発話では差が出にくい。差が出やすいのは歯擦音や息の成分。': 'Most speech energy is in lower bands, so vowel-heavy speech shows little difference; sibilants and breath show it most.',
    'つまり「サンプリング周波数が違えば必ず聞き分けられる」わけではありません。条件をそろえて、二重盲検の ABX で確かめるのが確実です（LAB 09 に同じ組み合わせがあります）。': 'So a different sample rate is not always audible. The reliable check is a level-matched, double-blind ABX test (the same pair is in LAB 09).',
    '自分の高域の聞こえを確かめる（任意）': 'Check your own high-frequency hearing (optional)', '音量を十分に下げてから鳴らしてください。聞こえなくても無理に音量を上げないでください。': 'Turn the volume well down first. If you can’t hear a tone, don’t turn it up to force it.',
    '取得できません': 'unavailable',
    // ---- ABX ----
    'A と B は条件の違う音です。X は毎回ランダムに A か B のどちらかと同じ音になります。X がどちらと同じかを答えてください。何度聴き直しても構いません。': 'A and B are different conditions. X is randomly the same as A or B on each trial. Say which one X matches. Replay as often as you like.',
    'X の割り当ては試行ごとに乱数で決まり、答えるまで表示されません（二重盲検に近い形：出題者も答えを知らない状態で、画面だけが記録します）。A と B の大きさは RMS でそろえています。当て推量でも 1/2 の確率で当たるため、正答率だけでなく「偶然でこの成績以上になる確率」も表示します。': 'X is assigned at random on each trial and not revealed until you answer (close to double-blind: nobody knows the answer, the page just records it). A and B are RMS-matched. Guessing is right half the time, so the page also shows the probability of scoring this well by chance.',
    '比べる組': 'Pair to compare', '試行回数': 'Trials', 'テストを始める': 'Start the test', 'X は A': 'X is A', 'X は B': 'X is B',
    '回答履歴（この端末に保存）': 'Answer history (saved on this device)', '履歴を JSON で書き出す': 'Export history as JSON', '履歴を消す': 'Clear history',
    '日時': 'Date', '組': 'Pair', '正答': 'Correct', '偶然以上の確率': 'p (chance)', '0.001 未満': 'below 0.001',
    '合成母音 F0 差 5セント': 'Synthetic vowel, F0 differs by 5 cents', '合成母音 F0 差 2セント': 'Synthetic vowel, F0 differs by 2 cents', '雑音 SNR 40 dB と 30 dB': 'Noise: SNR 40 dB vs 30 dB',
    'クリッピングなし と 軽いクリッピング': 'No clipping vs light clipping', '48 kHz 条件 と 24 kHz 相当': '48 kHz vs 24 kHz-equivalent',
    // ---- annotation ----
    '音声を聴き、評価軸・得点・問題ラベル・タイムスタンプ・判断根拠・確信度を記録します。評価コメントは「観察」「評価への影響」「改善提案」に分けて書きます。': 'Listen and record the axis, score, issue labels, timestamp, evidence and confidence. Split comments into observation, assessment and recommendation.',
    '用意してある音は合成信号です。自分の収録音声を読み込んで評価することもできます（端末の中だけで処理し、送信しません）。記録はこの端末のブラウザに保存されます。': 'The provided sounds are synthetic. You can also load and rate your own recordings (processed on your device; nothing is uploaded). Records are saved in this browser.',
    '音声': 'Audio', '読み込んだファイル': 'Loaded file', '再生／停止': 'Play / stop', 'いまの位置で時刻を打つ': 'Stamp the current time', '時刻：—': 'Time: —',
    '評価軸': 'Axis', '得点（1〜5）または評価不能': 'Score (1–5) or cannot judge', '評価不能': 'Cannot judge', '問題ラベル（複数可）': 'Issue labels (any)',
    'タイムスタンプ（秒）': 'Timestamp (s)', '例 0.62': 'e.g. 0.62',
    '観察（Observation）': 'Observation', '評価への影響（Assessment）': 'Assessment', '改善提案（Recommendation）': 'Recommendation',
    '例：0.62 秒付近に短いクリック音がある': 'e.g. a short click near 0.62 s', '例：内容の理解は妨げないが、品質の印象を下げる': 'e.g. does not hinder understanding but lowers perceived quality', '例：編集点の処理を見直す': 'e.g. review the edit point',
    '評価を保留する（理由を観察欄に書く）': 'Put on hold (give the reason under Observation)', '記録する': 'Save record', '記録一覧': 'Records',
    'CSV で書き出す': 'Export CSV', 'JSON で書き出す': 'Export JSON', '他の実験室の記録も含めて JSON': 'JSON incl. other labs', '記録を消す': 'Clear records', 'もう一度押すと消えます': 'Press again to clear',
    '軸': 'Axis', '点': 'Score', '時刻': 'Time', 'ラベル': 'Labels', '確信': 'Conf.',
    '再生中に押してください': 'Press while playing', '先にファイルを読み込んでください': 'Load a file first',
    '得点か「評価不能」、または保留を選んでください': 'Choose a score, “cannot judge”, or on hold', 'タイムスタンプは秒の数値で入力してください': 'Enter the timestamp as seconds',
    '音響的忠実度': 'Acoustic fidelity', '明瞭度': 'Intelligibility', '韻律の適切性': 'Prosodic appropriateness', '感情表現の適合性': 'Emotional fit', '意図の伝達': 'Intent conveyance', '発話の自然さ': 'Naturalness', '指示への適合性': 'Instruction adherence',
    '雑音': 'Noise', '歯擦音': 'Sibilance', '破裂音（ポップ）': 'Plosive (pop)', 'クリック・過渡音': 'Click / transient', '音切れ': 'Dropout', '残響': 'Reverb', '不自然なノイズ除去': 'Unnatural noise reduction', '誤読': 'Misreading', '脱落': 'Deletion', '追加': 'Insertion', 'その他': 'Other',
    '低': 'Low', '中': 'Medium', '高': 'High',
    '差は「セント」で指定します（100セント＝半音、1セント＝半音の1/100）。合成母音は加算合成の近似で、人間の声ではありません。実際の発話のピッチ識別は、収録音声が揃った段階で追加します。再生前に音量を小さめにしてから、少しずつ上げてください。長時間の連続試聴は聴覚疲労の原因になります。': 'Differences are set in cents (100 cents = a semitone; 1 cent = 1/100 of a semitone). The synthetic vowel is an additive-synthesis approximation, not a human voice. Pitch discrimination with real speech will be added once recordings exist. Turn the volume down before playing, then raise it gradually. Long continuous listening causes auditory fatigue.',
    'SNR は信号区間全体の RMS を基準に、この画面のプログラムが計算して混ぜています（ピンク雑音、乱数の種は固定）。各条件の全体の大きさはそろえていないため、雑音が多いほど少し大きく聞こえます。再生前に音量を小さめにしてから、少しずつ上げてください。長時間の連続試聴は聴覚疲労の原因になります。': 'SNR is computed by this page against the RMS of the whole signal (pink noise, fixed random seed). Overall levels are not matched, so noisier conditions sound slightly louder. Turn the volume down before playing, then raise it gradually. Long continuous listening causes auditory fatigue.',
    '差': 'Difference',
    '確信度': 'Confidence',
    // ---- recorded-speech labs ----
    '文脈を表示する': 'Show context', '文脈を隠す': 'Hide context',
    '文脈の例：（収録音源ごとに台本で指定。読み込んだ音声の場合は、自分で文脈をメモしてから判断を記録してください）': 'Context: (specified per recording in the script. For your own audio, note the context yourself before recording a judgment.)',
    '収録条件（正解ラベル）— 収録した人が記入': 'Recording condition (ground truth), filled in by whoever recorded it', '台本読み': 'Read', '自発話': 'Spontaneous', '不明': 'Unknown'
  };
  const FORMS_EN = {
    emotion: { lead: 'Listen, then record the emotion you perceived and the sound features your judgment rests on. This lab does not decide a “correct” emotion, because how the speaker actually felt cannot be established from audio.',
      fields: [['Perceived emotion (any)', 'multi', ['Joy', 'Sadness', 'Anger', 'Fear', 'Surprise', 'Calm', 'Irritation', 'Can’t tell']], ['Valence', 'scale', ['Unpleasant', 'Neutral', 'Pleasant']], ['Arousal', 'scale', ['Low', 'Medium', 'High']], ['Features used as evidence', 'multi', ['Pitch', 'Pitch range', 'Rate', 'Loudness', 'Voice quality (breathy, pressed)', 'Pauses', 'Word content']], ['Confidence', 'one', ['Low', 'Medium', 'High']]] },
    intention: { lead: 'Record what intent (question, request, command, empathy, sarcasm…) the same sentence seems to carry. Judge first without context, then read the context and judge again to see whether it changes.',
      fields: [['Judgment without context', 'one', ['Question', 'Request', 'Command', 'Empathy', 'Sarcasm', 'Can’t tell']], ['Judgment with context', 'one', ['Question', 'Request', 'Command', 'Empathy', 'Sarcasm', 'Can’t tell']], ['Cues observed', 'multi', ['Final rise', 'Final fall', 'Stressed word', 'Change of rate', 'Pause', 'Voice quality']], ['Confidence', 'one', ['Low', 'Medium', 'High']]] },
    naturalness: { lead: 'Keep the subjective rating of naturalness separate from the ground-truth label (read or spontaneous). The label comes from how the audio was recorded, not from whether it sounded natural.',
      fields: [['Your guess', 'one', ['Read', 'Spontaneous', 'Can’t tell']], ['How natural it sounded', 'scale', ['Unnatural', 'In between', 'Natural']], ['Cues', 'multi', ['Fillers (um, er)', 'Self-repairs', 'Pause placement', 'Rate fluctuation', 'Even intonation', 'Word choice']], ['Confidence', 'one', ['Low', 'Medium', 'High']]] }
  };
  const P = [
    [/^違いました（2つ目は(高い|低い)音でした）。$/, (m, d) => `Not quite: the second sound was ${d === '高い' ? 'higher' : 'lower'}.`],
    [/^この回の記録：(\d+)試行中 (\d+)回正答（直前の試行：(純音|合成母音)・(\d+)セント。条件を変えた試行も合算しています）$/, (m, n, k, t, c) => `This session: ${k} correct out of ${n} (last trial: ${t === '純音' ? 'pure tone' : 'synthetic vowel'}, ${c} cents; trials under different settings are pooled).`],
    [/^(\d+) \/ (\d+) 正答$/, (m, a, b) => `${a} / ${b} correct`],
    [/^当て推量だけでこの成績以上になる確率（片側二項検定）：(.+?)。この値が小さいほど「偶然ではなさそう」と言えますが、1回のテストだけで聴取能力を結論づけることはできません。日を変えて繰り返し、条件（機器・音量）を記録してください。$/, (m, p) => `Probability of scoring this well or better by guessing (one-sided binomial test): ${p === '0.001 未満' ? 'below 0.001' : p}. The smaller it is, the less likely the result is chance, but one test cannot establish listening ability. Repeat on different days and record your setup (equipment, volume).`],
    [/^試行 (\d+) \/ (\d+)$/, (m, a, b) => `Trial ${a} / ${b}`],
    [/^この端末に (\d+) 件の記録があります（ANNOTATION LAB から書き出せます）。$/, (m, n) => `${n} records on this device (export them from the ANNOTATION LAB).`],
    [/^時刻：([\d.]+) 秒$/, (m, t) => `Time: ${t} s`],
    [/^(.+)（([\d.]+) 秒・(\d+) Hz・(\d+)ch）$/, (m, f, d, r, c) => `${f} (${d} s · ${r} Hz · ${c} ch)`],
    [/^(.+)：ピーク (.+) dBFS ／ RMS (.+) dBFS ／ 波高率 (.+) dB ／ 平坦区間 (\d+) か所（計算値）$/, (m, l, a, b, c, f) => `${T(l)}: peak ${a} dBFS / RMS ${b} dBFS / crest ${c} dB / ${f} flat runs (computed)`],
    [/^スペクトログラム（合成信号から計算）：(.+)。点線は 11 kHz。$/, (m, l) => `Spectrogram (computed from the synthetic signal): ${T(l)}. Dotted line: 11 kHz.`],
    [/^(.+)　保存を試みました。保存されない表示環境では、下の内容をコピーして保存してください。$/, (m, f) => `${f} — download attempted. If this view blocks downloads, copy the text below and save it.`],
    [/^(.+)　下の内容をコピーして保存してください。$/, (m, f) => `${f} — copy the text below and save it.`],
    [/^(pair-a|pair-b|clean|snr-20|clip-1|click|dropout|sib-12)：(.+)$/, (m, id, l) => `${id}: ${T(l)}`]
  ];
  const JA = /[ぁ-んァ-ヶ一-龯]/;
  function T(s) {
    if (s == null || !JA.test(s)) return s;
    const lead = s.match(/^\s*/)[0], tail = s.match(/\s*$/)[0], core = s.trim();
    if (Object.prototype.hasOwnProperty.call(D, core)) return lead + D[core] + tail;
    for (const [re, fn] of P) { const m = core.match(re); if (m) return lead + fn(...m) + tail; }
    return s;
  }
  window.VE_T = T;

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { const v = T(root.nodeValue); if (v !== root.nodeValue) root.nodeValue = v; return; }
    if (root.nodeType !== 1) return;
    ['placeholder', 'aria-label', 'title'].forEach((a) => { if (root.hasAttribute && root.hasAttribute(a)) { const v = T(root.getAttribute(a)); if (v !== root.getAttribute(a)) root.setAttribute(a, v); } });
    if (root.tagName === 'INPUT' && (root.type === 'radio' || root.type === 'checkbox') && JA.test(root.value)) root.value = T(root.value);
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n = tw.nextNode();
    while (n) { if (n.nodeType === 3) { const v = T(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; } else walkAttrs(n); n = tw.nextNode(); }
  }
  function walkAttrs(el) {
    ['placeholder', 'aria-label', 'title'].forEach((a) => { if (el.hasAttribute(a)) { const o = el.getAttribute(a), v = T(o); if (v !== o) el.setAttribute(a, v); } });
    if (el.tagName === 'INPUT' && (el.type === 'radio' || el.type === 'checkbox') && JA.test(el.value)) el.value = T(el.value);
  }

  function translateData() {
    const V = window.VE; if (!V) return;
    Object.values(V.STIM).forEach((s) => { s.label = T(s.label); });
    V.LABS.forEach((l) => { l.ja = T(l.ja); l.kind = T(l.kind); });
    if (V.ABX_SETS) Object.values(V.ABX_SETS).forEach((s) => { s.label = T(s.label); });
    if (V.FORMS) Object.keys(FORMS_EN).forEach((k) => { if (V.FORMS[k]) { V.FORMS[k].lead = FORMS_EN[k].lead; V.FORMS[k].fields = FORMS_EN[k].fields; } });
  }
  translateData();

  function observe() {
    ['#lab', '#toast'].forEach((sel) => {
      const el = document.querySelector(sel); if (!el) return;
      walk(el);
      new MutationObserver((ms) => { ms.forEach((m) => { if (m.type === 'characterData') walk(m.target); else m.addedNodes.forEach(walk); }); }).observe(el, { childList: true, subtree: true, characterData: true });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', observe); else observe();
})();
