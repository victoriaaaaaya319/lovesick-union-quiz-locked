// ============================================================
//  測驗內容設定檔：之後改題目、改結果，只要改這個檔案就好
// ============================================================
//
//  計分方式：每個選項有 types（對應下面 results 的 key），選到就幫那幾位各加 1 分，
//           最後最高分的行動員就是結果；同分時看決勝題，還是同分就隨機挑一位。
//
//  題目設定：
//    maxPick: 3      → 可複選，最多 3 個
//    tieBreaker: true → 決勝題：平常不計分，只有前面題目同分時才拿來比
//    shuffle: true   → 每次進來選項順序打亂（避免大家發現「第一個都是余品潔」）
//    intro: {...}    → 進這一題之前的過場動畫，lines 一行一行出現；整段刪掉就沒有過場
//                      theme："dawn" 紫色漸層＋睡覺的人、"xmas" 耶誕樹＋燈串、"gift" 禮物＋燈串、"plan" 淺粉底＋笑臉
//                      要連播好幾段就寫成 [{...}, {...}]
//  選項設定：
//    label 裡的 \n    → 在那裡換行
//    selectAll: true → 「全選」選項：等於把其他一般選項都選起來
//    exclusive: true → 選了它就不能再選別的（例如「都沒看過」）
//    burst: ["🥩"]   → 點下去時從選項噴出這些 emoji（可以放好幾種）
//    popup: "..."    → 選了它，按下一步時會跳出這段話
//    note: "..."     → 小字補充說明；有（括號）的接在大字後面，沒括號的放在大字下一行

window.QUIZ = {
  title: "工友的耶誕節\n最佳陪伴是他？",
  subtitle: "Merry Xmas~\nLonely Lonely Xmas？\nNo！阮劇團的行動員們來陪你度過\n5題交換你的專屬祝福(｡･∀･)ﾉﾞ",
  // 開始按鈕上的字
  startButton: "測測你的專屬癡情陪伴💜",
  // 匿名統計：貼上 Apps Script 部署後的網址（https://script.google.com/macros/s/.../exec）；留空就不統計
  statsUrl: "",
  // 結果頁統一的 CTA：每個人都看得到，放在行動員專屬小語（下面 results 裡的 message）後面
  // message 裡用 [ ] 包起來的部分不會被拆成兩行（顏文字用），畫面上不會出現 [ ]
  resultMessage: "這些語音訊息是專屬真金工友的\n如果你還是白銀工友，歡迎升級真金立即解鎖",
  // 結果頁的兩顆按鈕：unlock 點了會跳出 popup 這段話，請人按下面的 renew；renew 會開 url
  unlock: { label: "升級真心解鎖祝福", popup: "請點擊下方的升級按鈕\n升級真金工友，解鎖祝福" },
  renew: { label: "2027 立即續約真金工友", url: "https://s.no8.io/link/channels/RBE3uqEn3g" },

  questions: [
    {
      intro: {
        theme: "dawn",
        lines: ["冷冷的寒冬早晨", "本來想在被子裡再賴床一下", "這時，有一個聲音將你喚醒……"],
      },
      text: "你覺得這個把你喚醒的聲音\n是什麼樣的呢？",
      shuffle: true,
      options: [
        { label: "如雷貫耳的聲音", note: "（隔壁街都聽得到的程度）", types: ["yu"] },
        { label: "剛起床略顯低沉", note: "（但開始講一些垃圾話）", types: ["gu"] },
        { label: "咬字清晰舒適且清新的嗓音", types: ["ko"] },
        { label: "沉穩安定且平和", types: ["wu"] },
        { label: "溫柔但堅定的呼喚", types: ["chuang"] },
      ],
    },
    {
      intro: [
        { theme: "xmas", lines: ["醒來後", "你發現今天是耶誕節"] },
        { theme: "gift", lines: ["剛剛叫你起床的聲音", "想要送你一個耶誕禮物", "「你可以決定他陪伴你的方式」"] },
      ],
      text: "你喜歡被怎麼樣的陪伴呢？",
      shuffle: true,
      options: [
        { label: "充滿能量與歡笑的暢聊", types: ["yu"] },
        { label: "低能量、穩定陪伴", note: "（如果可以也不要對話）", types: ["gu"] },
        { label: "安靜但有趣的陪伴", note: "（最好不要對話）", types: ["ko"] },
        { label: "想聊就聊，不想聊也可以各做各的", types: ["wu"] },
        { label: "平靜且溫暖做一切事情", types: ["chuang"] },
      ],
    },
    {
      intro: { theme: "plan", lines: ["接下來", "來決定今天要做些什麼吧！"] },
      text: "你想要怎麼樣度過這一天呢？",
      shuffle: true,
      options: [
        { label: "一同快樂外出採買耶誕大餐或曬曬太陽", types: ["yu"] },
        { label: "漫無目的的外出散步", note: "做什麼不在意，只要一起度過就好", types: ["gu"] },
        { label: "放鬆多重奏", note: "遊樂園、溫泉、SPA全部來一輪！", types: ["ko"] },
        { label: "待在家中安靜的閱讀、書寫、戳羊毛氈", types: ["wu"] },
        { label: "一同漫步在充滿耶誕氛圍與美麗耶誕燈飾的街頭", types: ["chuang"] },
      ],
    },
    {
      text: "到了傍晚，終於來到了重頭戲\n── 重要的耶誕節大餐\n你想要吃什麼呢？",
      shuffle: true,
      options: [
        { label: "不確定有什麼\n只要跟對方一起吃飯都是美味料理", burst: ["💖", "❤️"], types: ["yu"] },
        { label: "用料豐盛、滋味滿分的美味排餐", burst: ["🍖", "🍽️", "🍷"], types: ["gu"] },
        { label: "充滿耶誕氣息的限定珍奶特調", burst: ["🧋"], types: ["ko"] },
        { label: "蔥油餅先點起來！\n酥酥脆脆的澱粉快樂，剩下的讓對方發揮！", burst: ["🫓"], types: ["wu"] },
        { label: "熱氣裊裊升起、暖光微醺\n一起享受熱騰騰的火鍋大餐", burst: ["🍲", "🥬", "🍄"], types: ["chuang"] },
      ],
    },
    {
      text: "飽餐一頓後，\n對方跟你聊到今年最喜歡阮劇團作品\n你會選擇跟對方分享哪個作品呢？",
      maxPick: 3,
      tieBreaker: true,
      options: [
        { label: "樓上的好人", types: ["yu", "gu", "ko"] },
        { label: "家族排列", types: ["yu", "gu", "chuang"] },
        { label: "草草戲劇節 第二幕 ACT II", types: ["yu", "gu", "wu", "chuang"] },
        { label: "ONE NIGHT 如夢幻泡影", types: ["gu"] },
        { label: "金大班的最後一夜", types: ["yu", "gu", "wu"] }, // 編劇：明倫；演出：顧軒、品潔
        { label: "小孩子才做選擇，我都愛啦", selectAll: true, exclusive: true },
        { label: "都沒看過", types: [], exclusive: true, popup: "明年我們會盯著你買票" },
      ],
    },
  ],

  results: {
    yu: {
      name: "余品潔",
      desc: "",
      photo: "photos/yu.jpg",
      message: "耶誕老公公還在轉機中，\n品潔的耶誕禮物將於 12／25 更新，\n再請稍等[(。•́︿•̀。)]",
    },
    gu: {
      name: "顧軒",
      desc: "",
      photo: "photos/gu.jpg",
      message: "顧軒想與你分享過往都如何過這[美好ㄉ]耶誕節行程 murmur [( •̀ ω •́ )✧]\n那你呢？你的美好一日會怎麼規劃呢？",
    },
    ko: {
      name: "柯念萱",
      desc: "",
      photo: "photos/ko.jpg",
      message: "念萱想與你分享一些對於[耶誕節萬歲]之人的感受 murmur [(●ˇ∀ˇ●)]\n你又會如何度過這一天呢？",
    },
    wu: {
      name: "吳明倫",
      desc: "",
      photo: "photos/wu.jpg",
      message: "無情的考試機器明倫想跟你分享近期牢咧[(tiâu-leh)]的新事物 murmur，可能還有一點外語補習環節 🤏\n歡迎回傳你的跟念，讓明倫老師聽聽[(oﾟvﾟ)ノ]",
    },
    chuang: {
      name: "莊庭瑜",
      desc: "",
      photo: "photos/chuang.jpg",
      message: "庭瑜想與你分享一個關於「童年時期的[小小庭瑜」]的小小秘密 murmur[╰(*°▽°*)╯]\n那你呢？有沒有類似的小祕密ㄋ？[歡迎跟我們分享]",
    },
  },
};
