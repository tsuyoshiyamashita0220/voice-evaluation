# -*- coding: utf-8 -*-
"""VOICE EVALUATION 先行版の本文データ。book.json を生成する。
   紙面は「左：概念（lesson）／右：聴取・図解・演習（practice）」の見開き単位で並べる。"""
import json, sys

META = {
  "title": "音声評価科学入門",
  "titleEn": "VOICE EVALUATION",
  "subtitleEn": "The Science of Listening, Speech Perception and AI Voice Assessment",
  "copy": "声の違いを、聴き、測り、言葉にする。",
  "author": "山下剛史",
  "authorEn": "TSUYOSHI YAMASHITA",
  "publisher": "表現科学研究所",
  "publisherEn": "HYOGEN LAB 408",
  "edition": "先行版 v0.1　2026年12月　Web版",
  "status": "PREVIEW EDITION 0.1",
  "motto": "目に見えないものを、形にする。"
}

S = []  # spreads: (left, right)

def L(id, ch, title, en, lead, body, key=None, terms=None, part=None):
    return {"id": id, "kind": "lesson", "ch": ch, "part": part, "title": title, "en": en, "lead": lead, "body": body, "key": key or [], "terms": terms or []}

def R(id, ch, title, en, **kw):
    d = {"id": id, "kind": "practice", "ch": ch, "title": title, "en": en}
    d.update(kw)
    return d

CH = {
  1: ("音声評価科学とは何か", "What Is Speech Evaluation Science?", "I"),
  2: ("音の物理学", "Physics of Sound", "I"),
  3: ("人間の聴覚", "Human Hearing", "I"),
  4: ("音声生成の科学", "Speech Production", "I"),
  5: ("音高とイントネーション", "Pitch and Intonation", "II"),
  6: ("プロソディと時間構造", "Prosody and Timing", "II"),
  7: ("感情表現の科学", "Vocal Emotion", "II"),
  8: ("話者の意図とコミュニケーション", "Speaker Intention", "II"),
  9: ("自然発話と台本読み", "Spontaneous vs. Read Speech", "II"),
  10: ("発話指示への適合性", "Speech Adherence", "II"),
  11: ("音声収録と再生環境", "Recording and Playback", "III"),
  12: ("デジタル音声", "Digital Audio", "III"),
  13: ("音声の劣化とアーティファクト", "Degradations and Artifacts", "III"),
  14: ("音声分析と品質指標", "Analysis and Quality Metrics", "III"),
  15: ("AI音声技術の基礎", "Foundations of AI Speech", "IV"),
  16: ("音声評価方法", "Listening Test Methods", "IV"),
  17: ("データアノテーション", "Data Annotation", "IV"),
  18: ("評価ガイドラインの設計", "Designing Guidelines", "IV"),
  19: ("評価の信頼性と品質保証", "Reliability and QA", "IV"),
  20: ("Voice Expert 総合演習", "Integrated Practice", "V"),
}
PARTS = {
  "I": ("第Ⅰ部", "音声評価の基礎", "FOUNDATIONS"),
  "II": ("第Ⅱ部", "音声表現の評価", "EVALUATING EXPRESSION"),
  "III": ("第Ⅲ部", "音響品質の評価", "EVALUATING AUDIO QUALITY"),
  "IV": ("第Ⅳ部", "AI音声評価と品質管理", "AI SPEECH EVALUATION AND QA"),
  "V": ("第Ⅴ部", "実践", "PRACTICE"),
}
# 先行版に収録する章（残りは目次に「次の版」として表示）
INCLUDED = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 16, 17, 18, 19]

def part_open(p, chapters, goals):
    jp, name, en = PARTS[p]
    return {"id": "part-" + p.lower(), "kind": "part", "part": p, "num": jp, "title": name, "en": en,
            "chapters": chapters, "goals": goals}

# ---------------- 第Ⅰ部 ----------------
S.append((part_open("I", [1, 2, 3, 4], [
    "物理量（測れるもの）と知覚（聞こえ方）と判断（評価）を分けて考えられる",
    "周波数・振幅・デシベル・倍音を、自分の言葉で説明できる",
    "声が「音源」と「フィルタ」の組み合わせで生まれることを説明できる"]),
  R("ch01-model", 1, "音声評価を5つの層に分ける", "A five-layer teaching model",
    fig="layers", figNote="模式図　本書独自の教育用整理モデル",
    body=["評価で迷ったときは、いま自分がどの層について話しているのかを確かめます。下の層の問題（雑音）を、上の層の判断（感情が伝わらない）と混ぜて書くと、修正すべき点がぼやけます。",
          "この5層は、本書が学習のために作った整理です。国際標準や、実証された学術理論ではありません。"])))

S.append((L("ch01-a", 1, "聴くことと、評価することは違う", "Listening is not yet evaluating",
    "音を聴いて何かを感じるのは誰にでもできます。評価とは、その感じ方を、決められた基準に照らして、他の人が確かめられる形で記録することです。",
    ["評価には4つの要素があります。<b>何を</b>評価するか（評価対象）、<b>何に照らして</b>判断するか（基準）、<b>どの段階で</b>表すか（尺度）、<b>なぜ</b>その判断になったか（根拠）です。どれかが欠けると、同じ音声を聴いても評価者ごとに結果がばらつきます。",
     "評価には大きく2種類あります。人が聴いて判断する<b>主観評価</b>と、機械で数値を測る<b>客観測定</b>です。音の大きさは測定できますが、「聞き取りやすいか」は最終的には人が判断します。両者は補い合う関係で、どちらか一方で全部はわかりません。",
     "AI音声の開発では、人間の評価がモデル改善の「信号」になります。評価がぶれると、モデルはぶれた方向に学習してしまいます。"],
    key=["評価＝基準に照らした、再現できる判断", "主観評価と客観測定は役割が違う", "根拠のない点数は、他の人が使えない"],
    terms=[["主観評価", "subjective assessment"], ["客観測定", "objective measurement"], ["評価基準", "criteria"]]),
  R("ch01-b", 1, "区別する練習：測れること・聞こえ方・判断", "Exercise: measurement, percept or judgment?",
    table={"head": ["文", "種類"], "rows": [
      ["基本周波数の平均は 182 Hz だった", "物理量（測定）"],
      ["声が高く聞こえた", "知覚"],
      ["この場面には声が高すぎる", "評価（判断）"],
      ["話し手は怒っていた", "推測（確認できない）"],
      ["怒っているように聞こえた", "知覚"],
      ["0.62秒に振幅の急な跳ねがある", "物理量（観察）"]]},
    task="上の表の右列を隠し、6つの文を自分で分類してから答え合わせをしてください。特に「怒っていた」と「怒っているように聞こえた」の違いは、評価コメントを書くときに最も重要な区別です。",
    note="表中の 182 Hz などの数値は説明のための例です。")))

S.append((L("ch02-a", 2, "周波数・振幅・デシベル", "Frequency, amplitude and decibels",
    "音は空気の圧力の細かい変化です。変化の速さが周波数、変化の大きさが振幅です。",
    ["<b>周波数</b>は1秒間に何回振動するかで、単位は Hz（ヘルツ）です。1回の振動にかかる時間が<b>周期</b>で、周波数の逆数です（100 Hz なら 0.01 秒）。<b>波長</b>は1周期の間に音が進む距離で、空気中の音速を約 343 m/s とすると 343 Hz で約1 m です。",
     "<b>振幅</b>は圧力変化の大きさです。人が扱う音圧の幅はとても広いため、比（倍率）を対数で表す<b>デシベル（dB）</b>を使います。振幅が2倍で約 +6 dB、10倍で +20 dB です。",
     "dB は「何に対しての比か」を必ず伴います。空気中の音圧なら 20 µPa を基準にした dB SPL、デジタル音声なら最大値を基準にした dBFS です。基準の書かれていない dB の値は比べられません。"],
    key=["周波数（Hz）＝速さ、振幅＝大きさ", "振幅2倍 ≒ +6 dB", "dB には必ず基準がある（SPL・FS など）"],
    terms=[["周波数", "frequency"], ["振幅", "amplitude"], ["音圧レベル", "sound pressure level, SPL"]]),
  R("ch02-b", 2, "波形を見て、聴く", "See the waveform, hear the tone",
    fig="wave", figNote="模式図",
    plays=["tone-220", "tone-440", "tone-440-m6"],
    task="220 Hz と 440 Hz は周波数が2倍（1オクターブ）違います。440 Hz と「440 Hz（−6 dB）」は周波数が同じで、振幅が約半分です。高さの違いと大きさの違いが、別の性質として聞こえるか確かめてください。",
    note="再生音は、この画面のプログラムがその場で計算した合成信号です。")))

S.append((L("ch02-c", 2, "倍音とスペクトル、そして「大きさ」", "Harmonics, spectra and loudness",
    "声や楽器の音は、1つの周波数だけでできてはいません。基本の周波数と、その整数倍の成分（倍音）が重なっています。",
    ["音を周波数ごとの成分に分けて並べたものを<b>スペクトル</b>といいます。波形が「時間ごとの変化」を見る図なら、スペクトルは「成分の内訳」を見る図です。時間とともに内訳がどう変わるかを色の濃さで描いたものが<b>スペクトログラム</b>です。",
     "物理的な音圧と、知覚される<b>大きさ（ラウドネス）</b>は一致しません。人の耳は周波数によって感度が違い、同じ音圧でも 3〜4 kHz 付近はよく聞こえ、低い音や非常に高い音は小さく聞こえます（等ラウドネス曲線、ISO 226）。",
     "そのため、2つの音声を比べるときは、測定値をそろえたうえで、さらに聴感の大きさの差にも注意します。大きい方が「良い音」に聞こえやすいからです。"],
    key=["倍音：基本周波数の整数倍の成分", "スペクトル＝内訳、スペクトログラム＝内訳の時間変化", "音圧とラウドネスは別物"],
    terms=[["倍音", "harmonics / overtones"], ["スペクトル", "spectrum"], ["ラウドネス", "loudness"]]),
  R("ch02-d", 2, "合成母音のスペクトル", "Spectrum of a synthetic vowel",
    canvas="spec-vowel-a", figNote="合成信号から計算（シミュレーション）",
    caption="合成母音「あ」（F0 120 Hz）の平均パワースペクトル。細かい縦の山が倍音（120 Hz 間隔）、それを包む大きな山がフォルマントです。",
    plays=["vowel-a", "vowel-a-200"],
    task="F0 を 120 Hz から 200 Hz に変えると、倍音の間隔は広がりますが、フォルマント（共鳴）の位置は同じにしてあります。2つを聴き比べ、「高さ」が変わっても「あ」と聞こえ続けるかを確かめてください。")))

S.append((L("ch03-a", 3, "耳のしくみと、聞こえの限界", "How the ear works, and where it stops",
    "音は外耳から入り、中耳で増幅され、内耳の蝸牛（かぎゅう）で周波数ごとに分けられて、神経の信号になります。",
    ["蝸牛の中の膜は、場所によって反応しやすい周波数が違います。これが耳の<b>周波数選択性</b>です。近い周波数の大きな音があると、小さな音が聞こえにくくなります。これを<b>マスキング</b>といい、雑音の中で声が埋もれる理由の一つです。",
     "「違いがわかる最小の差」を<b>弁別閾</b>といいます。純音の周波数なら、中くらいの高さで約0.2〜0.5%の差が聞き分けられたという報告があります（Wier ほか 1977）。ただし音の種類・大きさ・長さ・訓練で大きく変わります。",
     "聞こえは年齢とともに高い音から低下しやすく、個人差も大きいことが知られています（ISO 7029）。大きな音を長く聴き続けると、一時的に聞こえが鈍る<b>聴覚疲労</b>も起きます。評価の質は、評価者の耳の状態に左右されます。"],
    key=["周波数選択性とマスキング", "弁別閾は条件で変わる", "年齢・個人差・疲労を前提に評価を設計する"],
    terms=[["マスキング", "masking"], ["弁別閾", "difference limen / JND"], ["聴覚疲労", "auditory fatigue"]]),
  R("ch03-b", 3, "耳の経路と、評価者の安全", "The auditory pathway and listener safety",
    fig="ear", figNote="模式図（実際の形や大きさの比率ではありません）",
    checklist=["音量は小さく始めて、必要なだけ上げる", "45〜60分ごとに休憩を入れる（目安。疲れを感じたらすぐ休む）", "1回の評価セッションの中で、再生音量を変えない", "耳鳴りや聞こえにくさを感じたら評価を中断し、記録に残す", "同じ機器・同じ部屋・同じ時間帯で比べる"],
    task="自分の評価環境（ヘッドホンの機種、再生機器、部屋、音量の目盛り）を書き出してください。評価記録には毎回この環境情報を添えます。",
    note="休憩の間隔は本書の提案する目安です。")))

S.append((L("ch04-a", 4, "声は「音源」と「フィルタ」でできている", "The source–filter view of speech",
    "声は、肺からの息（呼吸）で声帯を振動させ（発声）、のどや口の空間で響かせ（共鳴）、舌や唇で形を作る（構音）ことで生まれます。",
    ["この流れは<b>音源・フィルタ理論</b>で整理できます（Fant 1960）。声帯の振動が倍音を多く含む「音源」を作り、のどから唇までの空間（声道）が「フィルタ」として特定の周波数を強めます。",
     "声帯が1秒間に開閉する回数が<b>基本周波数（F0）</b>です。声道が強める周波数の帯は<b>フォルマント</b>と呼び、低い方から F1、F2…と数えます。母音の違いは主に F1 と F2 の組み合わせで決まります。",
     "声帯が振動する音を<b>有声音</b>、振動しない音（「s」「t」など）を<b>無声音</b>といいます。無声音は声帯の振動ではなく、狭いすき間を通る息の乱れ（雑音）や、閉じた口が開く瞬間の破裂が音源です。"],
    key=["音源（声帯）× フィルタ（声道）", "F0＝声帯の振動数、フォルマント＝声道の共鳴", "有声音と無声音で音源が違う"],
    terms=[["基本周波数", "fundamental frequency, F0"], ["フォルマント", "formant"], ["声道", "vocal tract"]]),
  R("ch04-b", 4, "同じ音源、違うフィルタ", "Same source, different filters",
    fig="sourcefilter", figNote="模式図",
    plays=["vowel-a", "vowel-i", "vowel-u", "vowel-e", "vowel-o"],
    task="5つの合成母音は、音源（F0 120 Hz）をまったく同じにして、フィルタ（フォルマントの位置）だけを変えています。何が変わったから違う母音に聞こえたのかを、「音源」「フィルタ」という言葉を使って説明してください。",
    note="フォルマント値は成人の典型的な範囲を参考にした教育用の近似値で、特定の話者の測定値ではありません。合成音は人間の声の代わりにはなりません。")))

# ---------------- 第Ⅱ部 ----------------
S.append((part_open("II", [5, 6, 7, 8, 9, 10], [
    "F0 の測定値と、聞こえる高さを区別して記述できる",
    "感情や意図について、観察した手がかりと推測を分けて書ける",
    "台本読みと自然発話の特徴、指示への適合性を評価できる"]),
  R("ch05-acc", 5, "日本語の高低アクセント", "Japanese pitch accent",
    fig="accent", figNote="模式図（東京方言の一般的な型の説明）",
    plays=["accent-hl", "accent-lh"],
    body=["日本語（東京方言）では、語の中のどこで高さが下がるかで語が区別されることがあります。例えば「はし」は、箸＝高低、橋＝低高で後の助詞が低い、端＝低高で後の助詞も高い、という型の違いで説明されます。",
          "方言によって型は異なります。評価で「アクセントが違う」と書くときは、どの方言の型を基準にしたかを明記します。"],
    note="再生音は母音を並べた模式音で、実際の語ではありません。")))

S.append((L("ch05-a", 5, "F0 と、聞こえる高さは同じではない", "F0 is not the same as perceived pitch",
    "F0 は測定できる物理量です。私たちが感じる「声の高さ（ピッチ）」は、その F0 をもとに脳が作る知覚です。両者は深く関係しますが、同じものではありません。",
    ["例えば、低い倍音が削られた電話の声でも、高さは元のように聞こえます。倍音の並び方から脳が基本の高さを補うためです。逆に、F0 の値が同じでも、声の明るさや大きさによって高く感じたり低く感じたりすることがあります。",
     "<b>イントネーション</b>は、文全体の高さの動きです。日本語では、文末を上げると問いかけに、下げると言い切りに聞こえやすい傾向があります。ただし、上昇調が常に質問を意味するわけではありません（同意を求める、話を続けるなど）。",
     "<b>ピッチレンジ</b>（高さの変化の幅）も重要です。幅が狭いと単調に、広いと抑揚が豊かに聞こえやすくなりますが、どの幅が適切かは場面と指示によって決まります。"],
    key=["F0（測定）とピッチ（知覚）を分けて書く", "文末の上昇＝質問、とは限らない", "適切なレンジは場面で決まる"],
    terms=[["イントネーション", "intonation"], ["ピッチアクセント", "pitch accent"], ["ピッチレンジ", "pitch range"]]),
  R("ch05-b", 5, "上がる音、下がる音", "Rising and falling contours",
    plays=["contour-rise", "contour-fall"], lab="pitch",
    task="2つの模式音を聴き、F0 の動きを矢印（↗ ↘）で書いてください。次に、それぞれが「質問」「言い切り」のどちらに聞こえやすいかを考え、そう感じた理由が音の性質なのか、自分の言語経験なのかを区別してください。",
    body=["PITCH LAB では、純音と合成母音で、どこまで小さな高さの差を聞き分けられるかを練習できます。"],
    note="模式音は合成信号です。実際の発話のイントネーションは、収録台本 P-01〜P-04 の音源で扱います（未収録）。")))

S.append((L("ch06-a", 6, "リズム・モーラ・間", "Rhythm, morae and pauses",
    "韻律（プロソディ）とは、高さ・長さ・強さ・間など、語の音の並びの上に乗る「話し方の形」のことです。",
    ["日本語の時間の単位は<b>モーラ（拍）</b>で、「がっこう」は「が・っ・こ・う」の4拍です。拍ごとの長さは実際には均一ではありませんが、話し手も聞き手も拍を単位にリズムを感じやすいとされます。",
     "<b>発話速度</b>は、1秒あたりの拍数などで表します。速さそのものより、文の中での速さの変化（大事な語の前で遅くするなど）が印象を左右します。",
     "<b>ポーズ（間）</b>は、意味のまとまりを示し、聞き手に理解の時間を与えます。言いよどみの沈黙と、意図的な間は、位置と長さで区別できることが多いものの、音だけでは判断できない場合もあります。会話では、話者交替（ターンテイキング）の合図にもなります（Sacks ほか 1974）。"],
    key=["日本語の時間単位はモーラ", "速さの「変化」が意味を運ぶ", "間の位置と長さを記録する"],
    terms=[["プロソディ", "prosody"], ["モーラ", "mora"], ["話者交替", "turn-taking"]]),
  R("ch06-b", 6, "速さと間を聴き分ける", "Hearing rate and pause placement",
    plays=["rate-slow", "rate-fast", "pause-even", "pause-group"], lab="prosody",
    task="「間：均等」と「間：4拍＋4拍」は、まったく同じ8つの母音を、無音の位置と長さだけ変えて並べたものです。まとまりの感じ方がどう変わったかを書いてください。評価コメントでは「間が悪い」ではなく「4拍目と5拍目の間に約0.3秒の無音がある」と、観察できる形で書く練習をします。",
    note="模式音は合成信号です。")))

S.append((L("ch07-a", 7, "声の感情は、複数の手がかりの組み合わせ", "Vocal emotion is read from many cues",
    "声から感情を感じ取るとき、私たちは1つの特徴ではなく、高さ・高さの変化幅・速さ・大きさ・声質などを組み合わせて判断しています（Scherer 2003）。",
    ["感情は<b>快―不快（Valence）</b>と<b>覚醒度（Arousal）</b>の2軸で整理されることがあります（Russell 1980）。声の音響的な特徴は覚醒度と結びつきやすく、高い覚醒（怒り・喜びなど）では F0 が高く、変化幅が広く、大きく速くなる傾向が報告されています（Juslin & Laukka 2003）。",
     "一方、快か不快かは音響特徴だけでは区別しにくく、文化差・個人差・文脈の影響も受けます。",
     "大切なのは、<b>感情表現</b>（声への表れ）と、話し手が<b>実際に感じていた感情</b>は別だということです。評価者が書けるのは「〜のように聞こえる」までです。"],
    key=["感情は複数の特徴の組み合わせで知覚される", "覚醒度は声に表れやすく、快・不快は区別しにくい", "表現と内面の感情を混同しない"],
    terms=[["感情価", "valence"], ["覚醒度", "arousal"], ["感情表現", "emotional expression"]]),
  R("ch07-b", 7, "2つの軸で感情を置いてみる", "Placing emotions on two axes",
    fig="va", figNote="模式図（Russell 1980 の円環モデルを簡略化。各感情の位置は目安）",
    lab="emotion",
    task="EMOTION LAB では、聴いた音声について、知覚した感情（複数可・「判断できない」も可）、2つの軸の位置、根拠にした特徴、確信度を記録します。正解を当てる練習ではなく、根拠を言葉にする練習です。",
    note="EMOTION LAB の人間の音声は未収録です（収録台本 E-01〜E-12）。自分で収録した音声を読み込んで試すことはできます。")))

S.append((L("ch08-a", 8, "聞こえた意図と、確かめられる手がかり", "Perceived intent and observable cues",
    "同じ「いいですね」でも、心からの賛成にも、皮肉にも、話を切り上げる合図にもなります。言葉が何をするための発話なのかを扱うのが語用論です。",
    ["発話には、情報を伝えるだけでなく、依頼する・約束する・謝るなどの<b>行為</b>としての側面があります（Austin 1962; Searle 1969）。また、言葉どおりではない意味（<b>含意</b>）が文脈から伝わることもあります（Grice 1975）。皮肉はその代表例です。",
     "意図の評価で最も大切なのは、<b>観察できる手がかり</b>と<b>推測</b>を分けることです。「文末が上がっている」「『いい』が強く長い」は観察です。「本当は反対している」は推測です。",
     "意図は文脈に強く依存します。文脈が与えられていない評価では、「文脈なしでは質問とも依頼とも聞こえる」と、判断が割れる理由を書くこと自体が良い評価になります。"],
    key=["発話は情報であり、行為でもある", "観察と推測を分けて書く", "文脈がなければ「割れる理由」を書く"],
    terms=[["語用論", "pragmatics"], ["発話行為", "speech act"], ["含意", "implicature"]]),
  R("ch08-b", 8, "観察から推測までの階段", "From observation to inference",
    fig="ladder", figNote="模式図　本書独自の整理",
    lab="intention",
    task="INTENTION LAB では、まず文脈なしで意図を判断し、次に文脈を読んでから判断し直します。判断が変わった場合、どの手がかりの読み方が変わったのかを書いてください。",
    note="INTENTION LAB の人間の音声は未収録です（収録台本 I-01〜I-10）。")))

S.append((L("ch09-a", 9, "自然さと流暢さは違う", "Naturalness is not fluency",
    "自発的な会話には、「えー」「あの」などの<b>フィラー</b>、<b>言い直し</b>、文の途中の言いよどみが自然に含まれます。台本を読む音声では、これらが少なく、間の位置が文の区切りにそろいやすくなります。",
    ["読み上げと自発話は、抑揚や時間構造の違いで、ある程度聞き分けられることが示されています（Blaauw 1994; Laan 1997）。ただし熟練した話者は台本を自然に読めます。<b>特徴は重なり合う</b>ため、1つの手がかりで断定はできません。",
     "<b>流暢さ</b>は、つかえずに滑らかに話せているかです。<b>自然さ</b>は、その場面のその話し手として、ありそうに聞こえるかです。言いよどみの全くない会話は流暢ですが、場面によっては不自然に聞こえます。",
     "過剰な演技（大きすぎる抑揚など）も、指示された場面に照らして評価します。"],
    key=["フィラー・言い直し・間の位置が手がかり", "特徴は重なるので断定しない", "流暢≠自然"],
    terms=[["自発話", "spontaneous speech"], ["読み上げ音声", "read speech"], ["非流暢性", "disfluency"]]),
  R("ch09-b", 9, "正解ラベルは、収録条件で決まる", "Ground truth comes from how it was recorded",
    table={"head": ["手がかり", "台本読みで多い傾向", "自発話で多い傾向"], "rows": [
      ["フィラー", "少ない", "多い"],
      ["言い直し", "少ない", "ある"],
      ["間の位置", "文や句の区切り", "語の途中・考える場所にも"],
      ["速さ", "比較的一定", "揺れやすい"],
      ["語の選び方", "書き言葉に近い", "話し言葉"]]},
    lab="naturalness",
    task="NATURALNESS LAB では、あなたの推定（台本読みか自発話か）と「自然に聞こえたか」を別々に記録します。正解ラベルは収録時の条件で決まり、聞こえ方では決まりません。",
    note="表は一般的な傾向で、個々の音声に必ず当てはまるものではありません。人間の音声は未収録です（収録台本 N-01〜N-08）。")))

S.append((L("ch10-a", 10, "指示どおりに話されているか", "Does the speech follow the instruction?",
    "AI音声のデータ作成や評価では、「この文を、落ち着いたトーンで、ゆっくり読む」のような指示が付きます。指示への適合性（speech adherence）は、内容・スタイル・感情などの指示がどこまで守られているかを見ます。",
    ["まず<b>内容の正確性</b>です。台本と比べて、<b>誤読</b>（別の読み方）、<b>脱落</b>（抜けた語）、<b>追加</b>（台本にない語）がないかを確かめ、位置を記録します。",
     "次に<b>スタイル・感情の指示</b>です。「落ち着いた」「明るい」などの指示は解釈に幅があるため、ガイドラインで具体例（基準音声）を示しておく必要があります。指示そのものが曖昧なときは、評価者の判断で補わず、「指示の解釈が分かれる」と記録し、ガイドラインの改善につなげます。",
     "指示に合っているかと、音声として良いかは別の問題です。表現として魅力的でも、指示と違えば適合性の評価は下がります。"],
    key=["誤読・脱落・追加を位置つきで記録", "曖昧な指示は評価者が補わない", "適合性と品質を分けて評価する"],
    terms=[["指示への適合性", "speech adherence"], ["誤読", "misreading"], ["脱落・追加", "deletion / insertion"]]),
  R("ch10-b", 10, "記入例：内容の正確性", "Worked example: content accuracy",
    example=[
      ["台本", "明日の会議は、午後三時から第二会議室で行います。"],
      ["発話（書き起こし）", "明日の会議は、午後三時から会議室で行います。"],
      ["判定", "脱落 1件：「第二」（およそ 2.1 秒付近）"],
      ["Observation", "The word 「第二」 is omitted before 「会議室」."],
      ["Assessment", "This changes the meaning: the listener cannot tell which room is meant."],
      ["Recommendation", "Re-record the sentence, or flag the sample as failing content accuracy."]],
    task="誤読・脱落・追加は、意味が変わるかどうかで重みが変わります。意味が変わる脱落は、発音がどれほど美しくても重大な不適合です。",
    note="この記入例は書式を示すための作例で、実際の音声の評価結果ではありません。時刻は例示です。")))

# ---------------- 第Ⅲ部 ----------------
S.append((part_open("III", [11, 12, 13, 14], [
    "サンプリング周波数とビット深度が何を決めるかを説明できる",
    "雑音・歯擦音・破裂音・クリッピング・過渡音を聴き分け、図と対応づけられる",
    "測定値でわかることと、わからないことを区別できる"]),
  R("ch11-env", 11, "評価の前に、再生環境をそろえる", "Fix the playback chain before judging",
    fig="chain", figNote="模式図",
    body=["評価で聞こえている音は、音声ファイルそのものではなく、再生機器・ヘッドホン・部屋・耳を通った結果です。どこか1か所が変わると、聞こえ方も変わります。",
          "そのため、評価記録には再生環境を添え、評価セッションの途中で機器や音量を変えないことが基本です。第11章の本文は次の版で収録します。"])))

S.append((L("ch12-a", 12, "サンプリング周波数とビット深度", "Sample rate and bit depth",
    "デジタル音声は、連続した音の波を、一定の時間間隔で区切って数値にしたものです。",
    ["1秒間に何回値を取るかが<b>サンプリング周波数</b>です。表せる最高の周波数はその半分（<b>ナイキスト周波数</b>）で（Shannon 1949）、48 kHz なら 24 kHz、24 kHz なら 12 kHz までです。それより高い成分が残ったまま変換すると偽の音（エイリアシング）が生じるため、先に高域を除く<b>アンチエイリアシング</b>を行います。",
     "1つの値を何段階で表すかが<b>ビット深度</b>です。段階に丸めることを<b>量子化</b>といい、段階が多いほど丸めの誤差（量子化雑音）が小さくなります。目安として1ビットで約 6 dB の幅が増え、16ビットで約 96 dB です。",
     "48 kHz から 24 kHz への<b>リサンプリング</b>で失われるのは、主に 12 kHz より上の成分です。WAV（非圧縮）と MP3 など（圧縮）の違いは、これとは別の問題です。"],
    key=["ナイキスト周波数＝サンプリング周波数の半分", "ビット深度は細かさ（約 6 dB/ビット）", "24 kHz 化で失うのは主に 12 kHz 以上"],
    terms=[["サンプリング周波数", "sampling rate"], ["量子化", "quantization"], ["エイリアシング", "aliasing"]]),
  R("ch12-b", 12, "24 kHz と 48 kHz を比べる条件", "Conditions for a 24 vs 48 kHz comparison",
    canvas="sg-sr", figNote="合成信号から計算（シミュレーション）",
    caption="「24 kHz 相当」のスペクトログラム。点線（11 kHz）より上がほぼ空。",
    plays=["sr-48", "sr-24"], lab="samplerate",
    checklist=["同じマスターから、アンチエイリアシングをして作る", "両者の大きさ（RMS やラウドネス）をそろえる", "再生機器と出力レートを記録する", "どちらか知らされない形（ABX など）で比べる"],
    note="サンプリング周波数の違いが、常に聞き分けられるとは限りません。素材に高い成分がなければ、差はほとんど生じません。")))

S.append((L("ch13-a", 13, "劣化の種類を言葉で区別する", "Naming degradations precisely",
    "「音が悪い」では修正できません。何が、いつ、どのくらい起きているかを区別して書きます。",
    ["<b>ノイズフロア</b>：声のない部分にも常にある底の雑音。空調や機器の雑音。<b>歯擦音（シビランス）</b>：サ行などの「シー」という高い成分が強すぎて耳に刺さる状態。<b>破裂音（ポップ）</b>：パ行・バ行の息がマイクに当たって生じる低い衝撃音。",
     "<b>クリッピング</b>：信号が記録できる最大値を超え、波の頭が平らに切られた状態。ひずみ（ディストーション）として聞こえます。<b>過渡音（トランジェント）</b>：ごく短い急な変化。編集点のクリックやノイズなど。<b>音切れ</b>：一瞬音が途切れる、または欠ける現象。",
     "ほかに、圧縮による劣化（コーデックの<b>アーティファクト</b>）、雑音除去のかけすぎによる「水の中のような」不自然な音、部屋の<b>残響</b>などがあります。どれも、<b>時刻</b>と<b>程度</b>を添えて記録します。"],
    key=["劣化には名前がある", "時刻と程度を必ず添える", "原因の推測は観察と分けて書く"],
    terms=[["歯擦音", "sibilance"], ["クリッピング", "clipping"], ["過渡音", "transient"]]),
  R("ch13-b", 13, "聴いて、見て、対応づける", "Hear it, see it, match them",
    canvas="sg-sib", figNote="合成信号から計算（シミュレーション）",
    caption="歯擦音を +12 dB 強めた模式音。4 kHz 以上に伸びる濃い帯が「s」に相当。",
    plays=["clean", "snr-20", "sib-12", "clip-2", "click"],
    lab2=["noise", "sibilance"],
    task="5つの音を聴き、劣化の名前を書いてください。2つの実験室では、再生した音に合わせて図が切り替わります。",
    note="すべて合成信号です。実際の録音での現れ方は、話者・マイク・部屋で変わります。")))

S.append((L("ch14-a", 14, "測定値でわかること、わからないこと", "What metrics can and cannot tell",
    "測定値は、評価を「確かめられる」ものにする強い道具です。ただし、測定値がそのまま品質の点数になるわけではありません。",
    ["<b>RMS</b>は一定区間の平均的な大きさ、<b>ピーク</b>は瞬間の最大値です。両者の差（<b>波高率</b>）が小さすぎる場合は、強い圧縮やクリッピングの可能性があります。<b>LUFS</b>は聴感の大きさに近づけた番組ラウドネスの単位で、ITU-R BS.1770 に計算法が定められています。",
     "<b>SNR（信号対雑音比）</b>は、信号と雑音の強さの比を dB で表します。測るには「どこが信号でどこが雑音か」を決める必要があり、決め方で値が変わります。",
     "F0 の自動推定は、息っぽい声やきしむ声、雑音下では誤りやすくなります（オクターブ誤りなど）。測定値は、音を聴いて確かめたうえで使います。<b>主観的な品質と客観指標の関係は、目的と素材によって変わります。</b>"],
    key=["RMS・ピーク・LUFS・SNR は別のものを測る", "測定法と区間を必ず書く", "測定値は聴いて確かめてから使う"],
    terms=[["二乗平均平方根", "RMS"], ["ラウドネス単位", "LUFS"], ["信号対雑音比", "signal-to-noise ratio"]]),
  R("ch14-b", 14, "この画面で計算した値", "Values computed in this page",
    metrics=["clean", "snr-20", "clip-2", "click"], figNote="合成信号からこの画面で計算",
    task="表の値は、あなたの端末がいま計算したものです。クリッピングの音では、波高率が下がり、平坦区間（頭の切れた跡）が現れることを確かめてください。雑音の音では RMS が上がりますが、それは「良くなった」ことを意味しません。",
    note="LUFS は表示していません（K特性フィルタとゲーティングの実装・検証が済んでいないため）。")))

# ---------------- 第Ⅳ部 ----------------
S.append((part_open("IV", [15, 16, 17, 18, 19], [
    "評価の目的に合わせて、MOS・一対比較・ABX を選べる",
    "観察・評価への影響・改善提案を分けて評価コメントを書ける",
    "評価者間の一致を、偶然の一致を除いた指標で確かめる理由を説明できる"]),
  R("ch15-ai", 15, "AI音声と人間の評価", "AI speech and human evaluation",
    table={"head": ["技術", "入力 → 出力"], "rows": [
      ["TTS（音声合成）", "文字 → 音声"],
      ["ASR（音声認識）", "音声 → 文字"],
      ["声質変換（VC）", "音声 → 別の声の音声"],
      ["Speech-to-Speech", "音声 → 音声（翻訳・応答など）"]]},
    body=["AI音声にありがちな問題には、読み誤り、不自然な抑揚、文脈に合わない感情、雑音や金属的な響き、同じ文でも出力ごとに変わる不安定さなどがあります。",
          "これらの多くは自動指標では捉えにくく、人間の評価が必要です（King 2014）。第15章の本文は次の版で収録します。"])))

S.append((L("ch16-a", 16, "目的に合わせて評価方法を選ぶ", "Choose the method for the question",
    "評価方法は「何を知りたいか」で決まります。万能の方法はありません。",
    ["<b>MOS</b>（平均オピニオン評点）は、1つの音声を5段階などで絶対評価し、多数の評価者の平均をとる方法です。電話音声の品質評価の方法として ITU-T P.800 に定められ、クラウドソーシングでの実施法は ITU-T P.808 にあります。雑音抑圧の評価には、音声・背景雑音・全体を別々に評価する ITU-T P.835 があります。",
     "<b>一対比較</b>は、2つの音声を比べてどちらが良いか（またはどれだけ良いか）を答える方法です。わずかな差を比べるのに向きます。<b>A/Bテスト</b>は2つを比べる形式の総称として広く使われます。<b>ABXテスト</b>は、そもそも差を聞き分けられるかを確かめる方法です。",
     "どの方法でも、どちらがどの条件か評価者に知らせない<b>ブラインド化</b>、提示順の<b>ランダム化</b>、結果の目安となる<b>対照条件</b>（基準音声など）が基本です。"],
    key=["MOS＝絶対評価、一対比較＝相対評価、ABX＝識別", "ブラインド化・ランダム化・対照条件", "規格は適用範囲ごと使う"],
    terms=[["平均オピニオン評点", "mean opinion score, MOS"], ["一対比較", "pairwise comparison"], ["ABXテスト", "ABX test"]]),
  R("ch16-b", 16, "方法の比較と、ABX の練習", "Methods compared, and ABX practice",
    table={"head": ["方法", "答えること", "向いている目的"], "rows": [
      ["MOS（絶対評価）", "この音声は何点か", "多くの条件の全体的な品質を並べる"],
      ["一対比較", "AとBのどちらが良いか", "わずかな差、改良前後の比較"],
      ["ABX", "XはAとBのどちらと同じか", "そもそも差が聞き分けられるか"]]},
    lab="abx",
    body=["注意：ITU-T P.800 などは、主に通信の音声品質を評価するための規格です。感情や話者の意図を評価する規格ではありません。本書でも、品質評価の手順を参考にしつつ、感情・意図の評価に規格の名前を当てはめることはしません。"],
    task="ABX LAB で「クリッピングなし と 軽いクリッピング」を16試行行い、正答数と「偶然でこの成績以上になる確率」を記録してください。")))

S.append((L("ch17-a", 17, "アノテーション：判断を、使えるデータにする", "Annotation: turning judgments into data",
    "アノテーションは、音声に評価や情報をラベルとして付けて、機械学習や品質管理に使えるデータにする作業です。",
    ["まず<b>評価単位</b>を決めます。音声ファイル全体か、文ごとか、特定の時刻か。次に<b>ラベルの種類</b>を決めます。「雑音」「クリッピング」のような<b>カテゴリー</b>、1〜5のような<b>順序尺度</b>、問題が起きた<b>タイムスタンプ</b>などです。",
     "<b>判断根拠</b>も必ず記録します。評価コメントは「<b>観察</b>（何が聞こえたか）」「<b>評価への影響</b>（それが評価をどう変えたか）」「<b>改善提案</b>」の3つに分けます。分けておくと、他の評価者や開発者が、どこに同意し、どこで判断が分かれたかを追えます。",
     "迷ったときに無理に点をつけないことも品質の一部です。<b>確信度</b>を記録し、判断できなければ<b>評価不能</b>や<b>保留</b>を選びます。"],
    key=["単位・ラベル・尺度・時刻を先に決める", "観察／影響／提案を分ける", "確信度と保留は正しい選択肢"],
    terms=[["アノテーション", "annotation"], ["順序尺度", "ordinal scale"], ["確信度", "confidence"]]),
  R("ch17-b", 17, "評価コメントの型", "The comment template",
    example=[
      ["Observation 観察", "The final phrase contains a noticeable rise in pitch.<br>文末の句で、高さがはっきり上がっている。"],
      ["Assessment 評価への影響", "This may weaken the impression of finality in the given context.<br>この文脈では、言い切りの印象を弱める可能性がある。"],
      ["Recommendation 改善提案", "Consider a more controlled final pitch contour if a decisive delivery is required.<br>断定的な話し方が求められる場合は、文末の高さの動きを抑えることを検討する。"]],
    lab="annotation",
    task="ANNOTATION LAB で「一対比較 B」を聴き、問題を1つ選んで、この3段の型でコメントを書き、CSV か JSON で書き出してください。",
    note="記録はあなたのブラウザの中だけに保存されます。")))

S.append((L("ch18-a", 18, "7つの評価軸（提案モデル v0.1）", "Seven evaluation axes (proposal v0.1)",
    "本書では、日本語の音声評価のために、7つの評価軸を初期案として提案します。",
    ["① <b>音響的忠実度</b>（雑音・ひずみ・欠けがないか）② <b>明瞭度</b>（語が聞き取れるか）③ <b>韻律の適切性</b>（高さ・速さ・間が内容と場面に合うか）④ <b>感情表現の適合性</b>（求められた感情に聞こえるか）⑤ <b>意図の伝達</b>（発話の目的が伝わるか）⑥ <b>発話の自然さ</b>（その場面の話し手としてありそうか）⑦ <b>指示への適合性</b>（台本・指示どおりか）。",
     "各軸の定義・除外条件・1〜5の採点基準・判断不能条件は、配布資料のガイドライン v0.1 に定めています。",
     "7軸の点数を<b>単純に合計して「総合品質スコア」にしてはいけません</b>。目的によって重要な軸が違うからです（例：読み上げの検証なら①②⑦、感情表現の検証なら③④⑤）。このモデルは<b>未検証の提案</b>で、評価者による妥当性・信頼性の検証が必要です。"],
    key=["7軸は目的に応じて選ぶ", "合計して1つのスコアにしない", "未検証の提案モデル"],
    terms=[["評価軸", "evaluation dimension"], ["除外条件", "exclusion criteria"], ["ルーブリック", "rubric"]]),
  R("ch18-b", 18, "採点基準の例：韻律の適切性", "Rubric example: prosodic appropriateness",
    table={"head": ["点", "基準"], "rows": [
      ["5", "高さ・速さ・間が内容と場面に合い、注意を引く不自然さがない"],
      ["4", "小さな不自然さが1か所程度あるが、意味の伝わり方には影響しない"],
      ["3", "不自然さが複数あり気になるが、意味は正しく伝わる"],
      ["2", "区切り・強調の位置の誤りなどで、意味の取り違えが起こりうる"],
      ["1", "韻律が内容と合わず、意味の理解が妨げられる"],
      ["N/A", "雑音・音切れなどで韻律を判断できない（理由を記録）"]]},
    body=["除外条件：雑音・ひずみは「音響的忠実度」、読み誤りは「指示への適合性」で扱い、ここでは減点しない。"],
    note="この基準は本書の提案（v0.1）です。境界事例と基準音声を集め、評価者間の一致を確かめながら改訂します。")))

S.append((L("ch20-a", 20, "一対比較の評価実例", "A worked pairwise comparison",
    "ここからは、実際に聴ける2つの音声で一対比較を行い、評価レポートを書きます。音声は合成信号なので、どんな処理をしたかが正確にわかっています。",
    ["<b>A</b>：模式的な発話「さ・い・お」（劣化なし）。<b>B</b>：A と同じ素材に、①ピンク雑音（SNR 32 dB）を加え、②ピークの55%で切るクリッピングをかけ、③0.62秒付近にクリックを1つ入れたもの。A と B は RMS（平均的な大きさ）をそろえています。",
     "評価軸は「音響的忠実度」に絞ります。評価者は処理内容を知らずに聴くのが本来の手順です。この見開きは、処理内容がわかっている状態で、観察と測定値と聞こえ方がどう対応するかを確かめる教材です。",
     "右のページの測定値は、あなたの端末がいま A と B から計算した値です。"],
    key=["比較の前に大きさをそろえる", "評価軸を1つに絞る", "処理内容と観察と測定値を突き合わせる"],
    terms=[["一対比較", "pairwise comparison"], ["音響的忠実度", "acoustic fidelity"]]),
  R("ch20-b", 20, "評価レポート（日英）", "Evaluation report (JA / EN)",
    plays=["pair-a", "pair-b"], figNote="測定値は合成信号からこの画面で計算",
    metrics=["pair-a", "pair-b"],
    example=[
      ["判定", "音響的忠実度：A が良い（確信度：高）"],
      ["Observation", "B has broadband background noise throughout, a brief click near 0.62 s, and a slightly harsh, distorted quality on louder vowels."],
      ["Assessment", "These do not prevent understanding, but they lower acoustic fidelity relative to A."],
      ["Recommendation", "Check gain staging to avoid clipping, and inspect the edit around 0.62 s."]],
    note="判定とコメントは、処理内容がわかっている合成信号についての作例です。実際の評価では、処理内容を知らない状態で判断します。")))

S.append((L("ch19-a", 19, "一致しているか、偶然か", "Agreement beyond chance",
    "評価が信頼できるとは、同じ評価者が繰り返しても（<b>評価者内信頼性</b>）、別の評価者がしても（<b>評価者間信頼性</b>）、近い結果になることです。",
    ["最も簡単な指標は<b>単純一致率</b>ですが、2択なら当て推量でも約半分は一致します。偶然の一致を差し引く指標として、2人の評価者には<b>Cohen の κ</b>（Cohen 1960）、評価者数・欠損・尺度の種類に柔軟な<b>Krippendorff の α</b>（Hayes & Krippendorff 2007）が使われます。",
     "解釈の目安は Landis & Koch（1977）などにありますが、求められる水準は目的で違い、絶対の合格線ではありません。",
     "一致が低いときは<b>不一致の事例を分析</b>します。原因の多くは定義の曖昧さや境界事例の不足です。基準音声で判断をそろえる<b>キャリブレーション</b>を行い、ガイドラインを改訂します。"],
    key=["一致率だけでは偶然の一致を区別できない", "κ と α の使い分け", "不一致はガイドライン改善の材料"],
    terms=[["評価者間信頼性", "inter-rater reliability"], ["カッパ係数", "Cohen's kappa"], ["キャリブレーション", "calibration"]]),
  R("ch19-b", 19, "κ の計算例", "Computing kappa by hand",
    kappa={"a": 40, "b": 10, "c": 5, "d": 45},
    figNote="架空の数値による計算例（実測値ではありません）",
    body=["2人の評価者が100件の音声に「問題あり／なし」を付けたと仮定します。"],
    task="表の数を変えたつもりで計算してみてください。例えば、2人とも「なし」がほとんどのデータでは、一致率が高くても κ は低くなることがあります。",
    note="本書の著者や実験室の記録から、評価者間一致率を算出した結果ではありません。")))

# ---------------- 巻末 ----------------
BACK = {
 "limits": {
   "id": "limits", "kind": "lesson", "ch": None, "title": "この先行版の限界と、今後の検証", "en": "Limitations and future validation",
   "lead": "本書は、科学的に正確であることを最優先にした、まだ途中の教材です。できていないことを、ここに明記します。",
   "body": ["<b>音源</b>：人間の音声を使う実験（感情・意図・自然さ、実際の発話のピッチや韻律）は、音源が未収録です。合成信号で人間の音声を代用していません。収録台本と仕様は付録にあります。",
            "<b>評価モデル</b>：5層モデルと7つの評価軸は、本書独自の提案で、評価者を使った妥当性・信頼性の検証をしていません。検証では、複数の評価者による繰り返し評価、評価者内・評価者間の一致の算出、基準音声と境界事例の整備を予定しています。",
            "<b>数値</b>：本書に実測の正答率・再現性・評価者間一致率は載せていません。ある求人票に記載された「約90％の識別信頼性」は採用側の目安であり、本書の合格基準でも国際標準でもありません。",
            "<b>未収録の章</b>：第11章（収録と再生環境）、第15章（AI音声技術）の本文、第20章の全演習は次の版で収録します。"],
   "key": [], "terms": []},
}

PROSE = {
 "about": {"title": "この本について", "en": "About this book", "html": """
<p>本書は、声の違いを<b>聴き分け</b>、<b>測り</b>、その判断を<b>他の人が確かめられる言葉にする</b>ための入門書です。音響学・聴覚心理学・音声学の基礎から、AI音声の評価、アノテーション、評価の信頼性までを、聴いて確かめながら学べるように作りました。</p>
<p>本書は、<b>独立した自主制作の技術教育教材</b>です。特定の企業・団体の公式教材、認定教材、採用試験の対策資料ではありません。企業のロゴ・機密音声・社内評価基準は一切含みません。</p>
<p>制作方法：著者（山下剛史）が企画・監修し、本文・図・プログラムの作成に AI（Anthropic 社の Claude）の支援を受けています。本文は著者による確認を進めている途中です。</p>
<dl class="legend"><dt>模式図</dt><dd>考え方を示す図。実測ではない</dd><dt>合成信号から計算</dt><dd>この画面のプログラムが作った音を、その場で分析した図や値</dd><dt>架空の数値</dt><dd>計算方法を示すための例</dd></dl>"""},
 "english": {"title": "English Overview", "en": "For reviewers — 3-minute summary", "lang": "en", "html": """
<p><b>VOICE EVALUATION</b> is an interactive Japanese-language textbook on how to listen to speech critically, describe what is heard in verifiable terms, and turn those judgments into reliable annotation data for speech technology.</p>
<p>The preview edition covers acoustics, hearing, speech production, prosody, vocal emotion, speaker intention, read vs. spontaneous speech, speech adherence, digital audio, degradations and artifacts, listening-test methods (MOS, pairwise, ABX), annotation, guideline design, and inter-rater reliability.</p>
<p>Ten listening labs run in the browser. Labs that need human speech are clearly marked as <i>not yet recorded</i>; synthetic signals are never presented as human voices. All metrics shown are computed live from synthetic stimuli. No listening accuracy or agreement figures are reported, because none have been measured yet.</p>
<p>It is an independent, self-published educational project produced with AI assistance under the author’s direction. It is not affiliated with, or endorsed by, any company.</p>"""},
 "howto": {"title": "この本の使い方", "en": "How to use this book", "html": """
<p>見開きの<b>左ページ</b>で考え方を読み、<b>右ページ</b>で聴く・見る・比べる・書く練習をします。</p>
<dl class="howto"><div class="row"><dt>▶ ボタン</dt><dd>その場で計算した合成信号を再生します。もう一度押すと止まります。</dd></div>
<div class="row"><dt>LAB</dt><dd>聴覚実験室を開きます。上の「実験室」からも10の実験室に入れます。</dd></div>
<div class="row"><dt>要点</dt><dd>その見開きで覚えておきたいこと。</dd></div>
<div class="row"><dt>用語</dt><dd>日本語と英語の対応。巻末の用語集にもまとめています。</dd></div></dl>
<p class="caution"><b>聴く前に</b>：音量は小さく始めてください。ヘッドホンでの試聴をおすすめしますが、長時間の連続試聴は避けてください。</p>"""},
}

PROFILE = {"title": "著者について", "en": "About the author", "html": """
<p class="pf-name">山下剛史<span>TSUYOSHI YAMASHITA</span></p>
<p class="pf-role">表現科学研究所 HYOGEN LAB 408 所長</p>
<ul class="pf">
<li>高校卒業後、ボーカリストとして声と音楽の世界に入る。パフォーマーとしての活動歴は約30年。</li>
<li>2006年から声の指導を行い、ボイストレーニングスクール「声塾」で累計約200名を指導。指導の中心は歌で、口頭の指示による指導を続けている。</li>
<li>主な指導・ディレクション：声優 前田佳織里、歌手 ダイアナ・ガーネット。松隈ケンタ氏のソロデビュー作でボイスディレクションを担当。</li>
<li>音声変換AI（RVC）を用いた制作の実務経験がある。</li>
<li>収録機材：Neumann KU100（ダミーヘッド）、Neumann U87 Ai。</li>
<li>世阿弥『風姿花伝』の現代語化書籍を出版。Jxiv にプレプリントを公開（ORCID 0009-0009-9914-4824）。</li>
</ul>
<p class="pf-note">本書での役割：企画・構成・監修。音響工学の専門教育は受けておらず、本書は音響学と評価方法論を体系的に学び直す取り組みでもあります。経歴は著者の申告にもとづき、確認中の項目を含みます。</p>"""}

REFS = [
 ["規格（確認日 2026-12-06、ITU 公式サイトで状態を確認）", [
  "ITU-T Recommendation P.800 (08/1996). Methods for subjective determination of transmission quality. 適用範囲：通信の音声品質の主観評価（ACR・DCR・CCR）。",
  "ITU-T Recommendation P.808 (06/2021). Subjective evaluation of speech quality with a crowdsourcing approach. 適用範囲：クラウドソーシングによる音声品質の主観評価。",
  "ITU-T Recommendation P.835 (07/2026). Subjective test methodology for evaluating speech communication systems and terminals providing noise suppression functionality. 適用範囲：雑音抑圧を含む系の評価（音声・背景雑音・全体の3尺度）。",
  "ITU-R Recommendation BS.1116-3 (02/2015). Methods for the subjective assessment of small impairments in audio systems.",
  "ITU-R Recommendation BS.1770-5 (11/2023). Algorithms to measure audio programme loudness and true-peak audio level.",
  "ITU-T Recommendation P.85 (06/1994). A method for subjective performance assessment of the quality of speech voice output devices.",
  "ISO 226:2023. Acoustics — Normal equal-loudness-level contours.",
  "ISO 7029:2017. Acoustics — Statistical distribution of hearing thresholds related to age and gender."]],
 ["音響・聴覚・音声生成", [
  "Fant, G. (1960). Acoustic Theory of Speech Production. Mouton.",
  "Stevens, K. N. (1998). Acoustic Phonetics. MIT Press.",
  "Johnson, K. (2012). Acoustic and Auditory Phonetics (3rd ed.). Wiley-Blackwell.",
  "Titze, I. R. (1994). Principles of Voice Production. Prentice Hall.",
  "Moore, B. C. J. (2012). An Introduction to the Psychology of Hearing (6th ed.). Brill.",
  "Zwicker, E., & Fastl, H. (2007). Psychoacoustics: Facts and Models (3rd ed.). Springer.",
  "Wier, C. C., Jesteadt, W., & Green, D. M. (1977). Frequency discrimination as a function of frequency and sensation level. JASA, 61(1), 178–184.",
  "Shannon, C. E. (1949). Communication in the presence of noise. Proceedings of the IRE, 37(1), 10–21."]],
 ["韻律・感情・意図・自然さ", [
  "Pierrehumbert, J. B., & Beckman, M. E. (1988). Japanese Tone Structure. MIT Press.",
  "Vance, T. J. (2008). The Sounds of Japanese. Cambridge University Press.",
  "Sacks, H., Schegloff, E. A., & Jefferson, G. (1974). A simplest systematics for the organization of turn-taking for conversation. Language, 50(4), 696–735.",
  "Russell, J. A. (1980). A circumplex model of affect. Journal of Personality and Social Psychology, 39(6), 1161–1178.",
  "Banse, R., & Scherer, K. R. (1996). Acoustic profiles in vocal emotion expression. Journal of Personality and Social Psychology, 70(3), 614–636.",
  "Scherer, K. R. (2003). Vocal communication of emotion: A review of research paradigms. Speech Communication, 40(1–2), 227–256.",
  "Juslin, P. N., & Laukka, P. (2003). Communication of emotions in vocal expression and music performance: Different channels, same code? Psychological Bulletin, 129(5), 770–814.",
  "Austin, J. L. (1962). How to Do Things with Words. Oxford University Press.",
  "Searle, J. R. (1969). Speech Acts. Cambridge University Press.",
  "Grice, H. P. (1975). Logic and conversation. In P. Cole & J. L. Morgan (Eds.), Syntax and Semantics 3: Speech Acts (pp. 41–58). Academic Press.",
  "Blaauw, E. (1994). The contribution of prosodic boundary markers to the perceptual difference between read and spontaneous speech. Speech Communication, 14(4), 359–375.",
  "Laan, G. P. M. (1997). The contribution of intonation, segmental durations, and spectral features to the perception of a spontaneous and a read speaking style. Speech Communication, 22(1), 43–65."]],
 ["評価方法・信頼性", [
  "King, S. (2014). Measuring a decade of progress in Text-to-Speech. Loquens, 1(1), e006. doi:10.3989/loquens.2014.006",
  "Macmillan, N. A., & Creelman, C. D. (2005). Detection Theory: A User’s Guide (2nd ed.). Lawrence Erlbaum.",
  "Cohen, J. (1960). A coefficient of agreement for nominal scales. Educational and Psychological Measurement, 20(1), 37–46.",
  "Landis, J. R., & Koch, G. G. (1977). The measurement of observer agreement for categorical data. Biometrics, 33(1), 159–174.",
  "Hayes, A. F., & Krippendorff, K. (2007). Answering the call for a standard reliability measure for coding data. Communication Methods and Measures, 1(1), 77–89.",
  "Krippendorff, K. (2018). Content Analysis: An Introduction to Its Methodology (4th ed.). SAGE."]]]

GLOSSARY = [
 ["ABXテスト", "ABX test", "Xが参照音AとBのどちらと同じかを答え、差が聞き分けられるかを確かめる方法"],
 ["アノテーション", "annotation", "音声にラベルや評価を付け、データとして使える形にする作業"],
 ["アンチエイリアシング", "anti-aliasing", "サンプリング前に、ナイキスト周波数を超える成分を取り除く処理"],
 ["イントネーション", "intonation", "文全体にわたる高さの動き"],
 ["過渡音", "transient", "ごく短時間の急な変化。クリックなど"],
 ["基本周波数", "fundamental frequency (F0)", "声帯が1秒間に振動する回数。測定できる物理量"],
 ["キャリブレーション", "calibration", "評価者が基準音声で判断をそろえる手続き"],
 ["クリッピング", "clipping", "信号が最大値を超え、波形の頭が切られること"],
 ["一対比較", "pairwise comparison", "2つを比べてどちらが良いかを判断する方法"],
 ["歯擦音", "sibilance", "サ行などの高い摩擦成分。強すぎると耳に刺さる"],
 ["自発話", "spontaneous speech", "台本なしで話された音声"],
 ["信号対雑音比", "SNR", "信号と雑音の強さの比（dB）"],
 ["スペクトログラム", "spectrogram", "周波数成分の時間変化を濃淡で示した図"],
 ["ナイキスト周波数", "Nyquist frequency", "サンプリング周波数の半分。表せる上限の周波数"],
 ["ノイズフロア", "noise floor", "常に存在する底の雑音の大きさ"],
 ["破裂音（ポップ）", "plosive (pop)", "パ行などの息がマイクに当たって生じる低い衝撃"],
 ["評価者間信頼性", "inter-rater reliability", "異なる評価者の判断がどれだけ一致するか"],
 ["評価者内信頼性", "intra-rater reliability", "同じ評価者が繰り返したときの一致"],
 ["フォルマント", "formant", "声道の共鳴によって強められる周波数帯"],
 ["プロソディ", "prosody", "高さ・長さ・強さ・間など、話し方の形"],
 ["ブラインド評価", "blind evaluation", "条件を知らせずに評価する方法"],
 ["モーラ", "mora", "日本語の時間の単位（拍）"],
 ["MOS", "mean opinion score", "多数の評価者による絶対評価の平均"],
 ["ラウドネス", "loudness", "知覚される音の大きさ。LUFS は番組ラウドネスの単位"],
 ["Cohen の κ", "Cohen's kappa", "2評価者の一致から偶然の一致を差し引いた指標"],
 ["Krippendorff の α", "Krippendorff's alpha", "評価者数・欠損・尺度の種類に対応できる一致の指標"],
]

APPENDIX = {"title": "付録：音源収録台本（抜粋）", "en": "Appendix: recording script (excerpt)", "html": """
<p>人間の音声が必要な実験のために、収録する音源の台本と仕様を定めています（全文は配布資料 recording-script.md）。</p>
<table class="tbl"><thead><tr><th>ID</th><th>実験</th><th>内容</th></tr></thead><tbody>
<tr><td>P-01〜08</td><td>韻律</td><td>同じ文を、速度・抑揚・間・強調の位置を変えて読む</td></tr>
<tr><td>E-01〜12</td><td>感情</td><td>中立的な文を、指定した感情表現で読む（話者の内面の感情ではなく「表現」として記録）</td></tr>
<tr><td>I-01〜10</td><td>意図</td><td>同じ文を、質問・依頼・命令・共感・皮肉の意図で読む。文脈文を別に記録</td></tr>
<tr><td>N-01〜08</td><td>自然さ</td><td>同じ話題を自発的に話した後、その書き起こしを台本として読む</td></tr></tbody></table>
<p><b>収録仕様</b>：48 kHz／24 bit／モノラル WAV、マイクとの距離を一定に、ピークは −6 dBFS 程度までに収め、処理（圧縮・雑音除去・EQ）をかけない原音を保存する。話者の同意書を取り、公開範囲を記録する。</p>"""}

def build():
    pages = []
    for l, r in S:
        pages.append(l); pages.append(r)
    data = {"meta": META, "chapters": [{"n": k, "ja": v[0], "en": v[1], "part": v[2], "included": k in INCLUDED} for k, v in CH.items()],
            "parts": [{"id": k, "num": v[0], "ja": v[1], "en": v[2]} for k, v in PARTS.items()],
            "pages": pages, "back": BACK, "prose": PROSE, "profile": PROFILE, "refs": REFS, "glossary": GLOSSARY, "appendix": APPENDIX}
    return data

if __name__ == "__main__":
    out = sys.argv[1]
    json.dump(build(), open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("ok", len(build()["pages"]), "pages")
