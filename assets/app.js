const apiKeyInput = document.getElementById("apiKey");
const imageInput = document.getElementById("imageInput");
const previewContainer = document.getElementById("previewContainer");
const imagePreview = document.getElementById("imagePreview");
const preferenceInput = document.getElementById("preference");
const analyzeBtn = document.getElementById("analyzeBtn");
const loadingSection = document.getElementById("loadingSection");
const resultSection = document.getElementById("resultSection");
const resultContent = document.getElementById("resultContent");
const sourcesSection = document.getElementById("sourcesSection");
const sourcesList = document.getElementById("sourcesList");
const copyBtn = document.getElementById("copyBtn");

let selectedFileBase64 = null;
let selectedMimeType = null;
let lastRawMarkdown = "";

imageInput.addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;

  selectedMimeType = file.type;
  const reader = new FileReader();
  reader.onload = (e) => {
    const dataUrl = e.target.result;
    imagePreview.src = dataUrl;
    previewContainer.classList.remove("hidden");
    selectedFileBase64 = dataUrl.split(",")[1];
  };
  reader.readAsDataURL(file);
});

copyBtn.addEventListener("click", async () => {
  if (!lastRawMarkdown) return;
  try {
    await navigator.clipboard.writeText(lastRawMarkdown);
    const originalText = copyBtn.textContent;
    copyBtn.textContent = "已複製 ✓";
    setTimeout(() => (copyBtn.textContent = originalText), 1500);
  } catch {
    alert("複製失敗，請手動選取文字複製。");
  }
});

analyzeBtn.addEventListener("click", async () => {
  const apiKey = apiKeyInput.value.trim();
  const preference = preferenceInput.value.trim();
  const selectedSources = Array.from(
    document.querySelectorAll('input[name="source"]:checked')
  ).map((el) => el.value);

  if (!apiKey) {
    alert("請先輸入 Gemini API Key！");
    return;
  }
  if (!selectedFileBase64) {
    alert("請先上傳一張食材照片！");
    return;
  }
  if (selectedSources.length === 0) {
    alert("請至少勾選一個食譜來源！");
    return;
  }

  analyzeBtn.disabled = true;
  loadingSection.classList.remove("hidden");
  resultSection.classList.add("hidden");
  sourcesSection.classList.add("hidden");
  sourcesList.innerHTML = "";

  const prompt = `
你是一位專業的家庭料理與影音食譜搜尋助手。
請仔細觀察這張圖片中的食材，並利用 **Google 搜尋功能** 尋找網路上真實存在的家常食譜與教學影片。

【指定優先搜尋的來源】：
${selectedSources.map((s) => `- ${s}`).join("\n")}

【使用者偏好】：${preference || "無特別限制，一般大眾家常料理即可"}

【請嚴格遵守以下步驟與輸出格式（Markdown）】：
### 🔍 辨識到的食材清單
（條列式列出你看到的食材；若包裝反光或模糊看不清楚，請誠實標註「不確定，建議確認」）

### 🍲 推薦真實食譜與影音教學（請提供 2～3 道）
針對每一道食譜，請列出：
* **食譜名稱**：
* **推薦來源平台**：（例如：愛料理 icook / YouTube / Bilibili）
* **食材匹配度 / 還缺什麼配料**：（明確列出照片裡沒有、但食譜需要的配料，例如蔥、蒜或特定醬料）
* **預估料理時間與熱量參考**：（註明為估算值）
* **簡要作法重點**：（依據真實食譜或教學影片摘要核心步驟）
`;

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: selectedMimeType,
                  data: selectedFileBase64,
                },
              },
            ],
          },
        ],
        tools: [{ googleSearch: {} }],
        generationConfig: {
          temperature: 0.3,
        },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || "API 呼叫失敗，請確認 API Key 是否正確。");
    }

    const candidate = data.candidates?.[0];
    const replyText = candidate?.content?.parts?.[0]?.text || "無法產生結果，請再試一次。";
    lastRawMarkdown = replyText;

    resultContent.innerHTML = marked.parse(replyText);

    const groundingChunks = candidate?.groundingMetadata?.groundingChunks || [];
    const validLinks = groundingChunks.filter((chunk) => chunk.web?.uri);

    if (validLinks.length > 0) {
      validLinks.forEach((chunk) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = chunk.web.uri;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = chunk.web.title || chunk.web.uri;
        li.appendChild(a);
        sourcesList.appendChild(li);
      });
      sourcesSection.classList.remove("hidden");
    }

    resultSection.classList.remove("hidden");
  } catch (err) {
    alert(`發生錯誤：${err.message}`);
  } finally {
    loadingSection.classList.add("hidden");
    analyzeBtn.disabled = false;
  }
});
