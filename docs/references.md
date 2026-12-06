# 科学的出典一覧（参考文献）

『VOICE EVALUATION 音声評価科学入門』先行版 v0.1 で参照した文献・規格。

- 規格は版（発行年月）と状態を、ITU 公式サイトで **2026-12-06** に確認した。
- 存在を確認できた文献のみを掲載した。DOI は確認できたもののみ記載した。
- 通信品質の評価規格（ITU-T P シリーズ）は、本書では音声品質の主観評価の手順についてのみ参照し、感情や話者意図の評価の根拠としては使っていない。

## 規格（確認日 2026-12-06、ITU 公式サイトで状態を確認）

- ITU-T Recommendation P.800 (08/1996). Methods for subjective determination of transmission quality. 適用範囲：通信の音声品質の主観評価（ACR・DCR・CCR）。
- ITU-T Recommendation P.808 (06/2021). Subjective evaluation of speech quality with a crowdsourcing approach. 適用範囲：クラウドソーシングによる音声品質の主観評価。
- ITU-T Recommendation P.835 (07/2026). Subjective test methodology for evaluating speech communication systems and terminals providing noise suppression functionality. 適用範囲：雑音抑圧を含む系の評価（音声・背景雑音・全体の3尺度）。
- ITU-R Recommendation BS.1116-3 (02/2015). Methods for the subjective assessment of small impairments in audio systems.
- ITU-R Recommendation BS.1770-5 (11/2023). Algorithms to measure audio programme loudness and true-peak audio level.
- ITU-T Recommendation P.85 (06/1994). A method for subjective performance assessment of the quality of speech voice output devices.
- ISO 226:2023. Acoustics — Normal equal-loudness-level contours.
- ISO 7029:2017. Acoustics — Statistical distribution of hearing thresholds related to age and gender.

## 音響・聴覚・音声生成

- Fant, G. (1960). Acoustic Theory of Speech Production. Mouton.
- Stevens, K. N. (1998). Acoustic Phonetics. MIT Press.
- Johnson, K. (2012). Acoustic and Auditory Phonetics (3rd ed.). Wiley-Blackwell.
- Titze, I. R. (1994). Principles of Voice Production. Prentice Hall.
- Moore, B. C. J. (2012). An Introduction to the Psychology of Hearing (6th ed.). Brill.
- Zwicker, E., & Fastl, H. (2007). Psychoacoustics: Facts and Models (3rd ed.). Springer.
- Wier, C. C., Jesteadt, W., & Green, D. M. (1977). Frequency discrimination as a function of frequency and sensation level. JASA, 61(1), 178–184.
- Shannon, C. E. (1949). Communication in the presence of noise. Proceedings of the IRE, 37(1), 10–21.

## 韻律・感情・意図・自然さ

- Pierrehumbert, J. B., & Beckman, M. E. (1988). Japanese Tone Structure. MIT Press.
- Vance, T. J. (2008). The Sounds of Japanese. Cambridge University Press.
- Sacks, H., Schegloff, E. A., & Jefferson, G. (1974). A simplest systematics for the organization of turn-taking for conversation. Language, 50(4), 696–735.
- Russell, J. A. (1980). A circumplex model of affect. Journal of Personality and Social Psychology, 39(6), 1161–1178.
- Banse, R., & Scherer, K. R. (1996). Acoustic profiles in vocal emotion expression. Journal of Personality and Social Psychology, 70(3), 614–636.
- Scherer, K. R. (2003). Vocal communication of emotion: A review of research paradigms. Speech Communication, 40(1–2), 227–256.
- Juslin, P. N., & Laukka, P. (2003). Communication of emotions in vocal expression and music performance: Different channels, same code? Psychological Bulletin, 129(5), 770–814.
- Austin, J. L. (1962). How to Do Things with Words. Oxford University Press.
- Searle, J. R. (1969). Speech Acts. Cambridge University Press.
- Grice, H. P. (1975). Logic and conversation. In P. Cole & J. L. Morgan (Eds.), Syntax and Semantics 3: Speech Acts (pp. 41–58). Academic Press.
- Blaauw, E. (1994). The contribution of prosodic boundary markers to the perceptual difference between read and spontaneous speech. Speech Communication, 14(4), 359–375.
- Laan, G. P. M. (1997). The contribution of intonation, segmental durations, and spectral features to the perception of a spontaneous and a read speaking style. Speech Communication, 22(1), 43–65.

## 評価方法・信頼性

- King, S. (2014). Measuring a decade of progress in Text-to-Speech. Loquens, 1(1), e006. doi:10.3989/loquens.2014.006
- Macmillan, N. A., & Creelman, C. D. (2005). Detection Theory: A User’s Guide (2nd ed.). Lawrence Erlbaum.
- Cohen, J. (1960). A coefficient of agreement for nominal scales. Educational and Psychological Measurement, 20(1), 37–46.
- Landis, J. R., & Koch, G. G. (1977). The measurement of observer agreement for categorical data. Biometrics, 33(1), 159–174.
- Hayes, A. F., & Krippendorff, K. (2007). Answering the call for a standard reliability measure for coding data. Communication Methods and Measures, 1(1), 77–89.
- Krippendorff, K. (2018). Content Analysis: An Introduction to Its Methodology (4th ed.). SAGE.

## 本文での主な使用箇所

| 箇所 | 出典 |
|---|---|
| 第2章 等ラウドネス | ISO 226:2023 |
| 第3章 周波数弁別閾 | Wier ほか (1977) |
| 第3章 年齢と聴力 | ISO 7029:2017 |
| 第4章 音源・フィルタ理論 | Fant (1960) |
| 第6章 話者交替 | Sacks ほか (1974) |
| 第7章 感情の2軸 | Russell (1980) |
| 第7章 感情の音響的手がかり | Scherer (2003); Juslin & Laukka (2003); Banse & Scherer (1996) |
| 第8章 発話行為・含意 | Austin (1962); Searle (1969); Grice (1975) |
| 第9章 読み上げと自発話 | Blaauw (1994); Laan (1997) |
| 第12章 標本化定理 | Shannon (1949) |
| 第14章 LUFS | ITU-R BS.1770-5 |
| 第15章 TTS の人間評価 | King (2014) |
| 第16章 MOS・クラウド評価・雑音抑圧評価 | ITU-T P.800; P.808; P.835 |
| 第19章 κ・α・目安 | Cohen (1960); Hayes & Krippendorff (2007); Landis & Koch (1977) |

## 確認日と確認先

| 規格 | 版 | 確認日 | 確認先 |
|---|---|---|---|
| ITU-T P.800 | 08/1996（In force） | 2026-12-06 | itu.int/rec/T-REC-P.800 |
| ITU-T P.808 | 06/2021（In force、06/2018 版は廃止） | 2026-12-06 | itu.int/rec/T-REC-P.808 |
| ITU-T P.835 | 07/2026（In force、2026-07-29 承認） | 2026-12-06 | itu.int/rec/T-REC-P.835 |
| ITU-R BS.1116 | -3（02/2015、In force） | 2026-12-06 | itu.int/rec/R-REC-BS.1116 |
| ITU-R BS.1770 | -5（11/2023、In force） | 2026-12-06 | itu.int/rec/R-REC-BS.1770 |

ITU-T P.85、ISO 226:2023、ISO 7029:2017 の版の記載は、著者が最終確認中です。
