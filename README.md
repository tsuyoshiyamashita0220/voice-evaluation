# VOICE EVALUATION
**The Science of Listening, Speech Perception and AI Voice Assessment**
音声評価科学入門 — preview edition 0.1 · English / 日本語

Hear the difference. Measure it. Put it into words.

An interactive, page-turning textbook on how to listen to speech critically, describe what is heard in verifiable terms, and turn those judgments into reliable annotation data for speech technology. It includes ten listening labs that run entirely in the browser.

By **Tsuyoshi Yamashita** (山下剛史), HYOGEN LAB 408. Planned and supervised by the author; text, figures and code drafted with AI assistance (Anthropic’s Claude). An independent, self-published educational project, not affiliated with or endorsed by any company.

## Open it

| | |
|---|---|
| Textbook (English) | https://tsuyoshiyamashita0220.github.io/voice-evaluation/en.html |
| Textbook (日本語) | https://tsuyoshiyamashita0220.github.io/voice-evaluation/ |
| 3-minute reviewer overview (English) | https://tsuyoshiyamashita0220.github.io/voice-evaluation/portfolio.html |

## What is inside

- **17 of 20 chapters** in four parts: foundations (acoustics, hearing, speech production), evaluating expression (pitch, prosody, emotion, intent, read vs. spontaneous speech, adherence), audio quality (digital audio, degradations, metrics), and AI speech evaluation and QA (MOS, pairwise, ABX, annotation, guideline design, inter-rater reliability).
- **10 listening labs**: pitch discrimination, prosody, noise, sibilance and transients, 24 vs 48 kHz, ABX with randomisation and a binomial chance check, and an annotation lab that exports CSV/JSON. Emotion, intent and naturalness labs accept your own audio files; their human recordings are not made yet and are marked as such.
- **Japanese Speech Evaluation Guideline v0.1** (`docs/guideline-v0.1.md`, in Japanese with bilingual comment templates).

## Principles

- Measurement, perception, judgment and inference are kept apart.
- Every figure is labelled as a schematic, computed from a synthetic signal, or fictional numbers.
- All sounds are synthesised in the browser; synthetic signals are never presented as human speech.
- No listening-accuracy or agreement figures are reported, because none have been measured.
- The five-layer model and seven evaluation axes are unvalidated proposals.

## Run locally

```
python3 -m http.server 8000
```
Then open `http://localhost:8000/` (Japanese) or `http://localhost:8000/en.html` (English). No build step.

## Credits

Page-turning engine adapted from the web edition of 人間語辞典 (The Human Dictionary). Libraries: StPageFlip (MIT), BudouX (Apache-2.0). Text and code © HYOGEN LAB 408; usage terms to be decided by the author.

---

## 日本語

### VOICE EVALUATION — 音声評価科学入門（先行版 v0.1）

声の違いを、聴き、測り、言葉にする。
音声科学・聴覚心理学・音響工学・AI音声評価・データアノテーションを、聴いて確かめながら学ぶインタラクティブ教科書です。
著者：山下剛史（TSUYOSHI YAMASHITA）／発行：表現科学研究所 HYOGEN LAB 408

独立した自主制作の技術教育教材です。特定の企業・団体の公式教材、認定教材、採用試験の対策資料ではありません。
著者の企画・監修のもと、AI（Anthropic 社の Claude）の支援を受けて制作しました。

---

### ファイル構成

| ファイル | 役割 |
|---|---|
| `index.html` | 教科書の本体・日本語版（ページめくりの本） |
| `en.html` | 教科書の英語版 |
| `book.en.json` | 英語版の本文データ |
| `i18n-en.js` | 英語版で実験室の文言を英訳する層（実験室のプログラムは日英共通） |
| `og-image.png` | SNS（LinkedIn など）でリンクを共有したときの画像 |
| `tools/content.py`・`tools/content_en.py` | 本文データ（book.json / book.en.json）を生成するスクリプト |
| `app.js` | 製本エンジン。『人間語辞典』の仕組みを、部・章・見開きの教科書構造に組み替えたもの |
| `labs.js` | 音声合成・分析エンジンと、10の聴覚実験室 |
| `style.css` | 紙面と実験室のデザイン |
| `book.json` | 本文データ（章・見開き・用語集・参考文献など） |
| `audio-manifest.json` | 人間の収録音声の管理表（先行版はすべて未収録） |
| `portfolio.html` | 採用担当者向けの英語の概要ページ（約3分） |
| `vendor/page-flip.browser.js` | StPageFlip（MIT ライセンス）— 人間語辞典から継承 |
| `vendor/budoux-ja.min.js` | BudouX（Apache-2.0）— 人間語辞典から継承 |
| `docs/guideline-v0.1.md` | Japanese Speech Evaluation Guideline v0.1（評価項目定義・ルーブリック・比較シート・キャリブレーション・QA・改訂記録・日英コメント例） |
| `docs/recording-script.md` | 音源収録台本と収録仕様書 |
| `docs/references.md` | 科学的出典一覧 |
| `docs/test-report.md` | 実装・動作検査の結果 |

本文を直したいときは `book.json` を編集します（制作時は `content.py` から生成しています）。ページ番号・目次・索引は自動で組み直されます。

---

### 開き方

`book.json` を読み込むため、ファイルを直接ダブルクリックでは開けません。フォルダでローカルサーバーを起動して開きます。

```
cd このフォルダ
python3 -m http.server 8000
```

ブラウザで `http://localhost:8000/`（日本語版）または `http://localhost:8000/en.html`（英語版）を開きます。ウェブ上に置く場合は、フォルダごと公開すればそのまま動きます。

---

### 本の構造

- 見開き1テーマ：**左ページ＝概念**、**右ページ＝聴取・図解・比較・演習**。
- 先行版の収録章：第1〜10章、第12〜14章、第16〜19章（第20章の一対比較の実例を先行掲載）。第11章・第15章は概要ページのみ、第20章の総合演習は次の版。
- 図には必ず種類のラベルがあります：「模式図」「合成信号から計算」「架空の数値による計算例」。

### 聴覚実験室

| LAB | 名前 | 先行版の状態 |
|---|---|---|
| 01 | PITCH LAB | 動作（純音・合成母音） |
| 02 | PROSODY LAB | 動作（合成の模式音）。人間の音声は未収録 |
| 03 | EMOTION LAB | 記録フォームは動作。人間の音声は未収録（読み込んだ自分の音声で試せる） |
| 04 | INTENTION LAB | 同上（文脈の表示切り替えあり） |
| 05 | NOISE LAB | 動作 |
| 06 | SIBILANCE & TRANSIENT LAB | 動作（スペクトログラム・波形・測定値と連動） |
| 07 | SAMPLE RATE LAB | 動作（48 kHz 条件と 24 kHz 相当。制約を画面に明示） |
| 08 | NATURALNESS LAB | 記録フォームは動作。人間の音声は未収録 |
| 09 | ABX LAB | 動作（ランダム化・回答履歴・試行回数・正答数・片側二項検定の確率） |
| 10 | ANNOTATION LAB | 動作（評価尺度・ラベル・根拠・確信度・タイムスタンプ、CSV／JSON 書き出し） |

**合成信号について**：実験室の音はすべて `labs.js` がその場で計算して作ります（音源ファイルは使いません）。母音は音源・フィルタ型の加算合成による近似で、人間の声の代わりにはなりません。人間の音声が必要な実験は、音声のないボタンを置かず「未収録」と表示します。

**人間の音声を追加する手順**：`docs/recording-script.md` に従って収録 → WAV を `audio/` に置く → `audio-manifest.json` の該当行の `file` と `status: "recorded"` を記入。実験室にボタンが自動で現れます。

**記録の保存**：実験室の記録は閲覧しているブラウザの中（localStorage）だけに保存され、どこにも送信されません。端末やブラウザを変えると引き継がれないため、書き出し機能で保存してください。埋め込み表示などダウンロードが禁止された環境では、書き出し内容を画面に表示してコピーできるようにしています。

---

### 操作

- めくる：ページの角をドラッグ／ページの端をタップ／スワイプ／← → キー
- 大きな文字で読む：下の「Aa」ボタン（スマートフォンでは、ページ中央のタップでも開きます）
- 目次・検索・しおり・設定：上の道具帯
- ▶ ボタン：押すと鳴り、もう一度押すと止まる。音量は小さめから

### 未実装・制約（概要）

詳細は `docs/test-report.md`。

- 人間の収録音声（韻律・感情・意図・自然さ、実発話のピッチ）
- 第11章・第15章の本文、第20章の総合演習
- LUFS の表示（K特性フィルタとゲーティングの実装・検証が未了のため非表示）
- 評価モデル（5層・7軸）の妥当性・信頼性の検証

### ライセンス

- 本文・図・プログラム（vendor を除く）：© 表現科学研究所 HYOGEN LAB 408。利用条件は未定です（著者が決定予定）。
- StPageFlip：MIT License。BudouX：Apache License 2.0。
