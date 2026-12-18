# 揮映｜手勢與表情偵測相簿

左側顯示鏡像攝影機，右側顯示圖片。窄螢幕改為上下排列。預設有五張風景插畫，按「選擇圖片」可多選本機圖檔取代範例。重新整理會回到範例。圖片和攝影機影像均留在瀏覽器，沒有上傳功能。

## 規劃流程

1. 建立雙欄版面，整合相簿、縮圖與按鈕。
2. 點擊開啟後才要求攝影機權限，依模式載入 MediaPipe Hand Landmarker 或 Face Landmarker。
3. 以手指伸展程度及手掌水平位移判斷動作，將手勢、鍵盤和按鈕連到相同的切圖功能。
4. 執行自動測試並用實體鏡頭檢查手勢，依光線與距離調整門檻。
5. 建置靜態檔案，透過 Render 部署並在 HTTPS 網址重新驗收。

## 安裝清單與本機啟動

| 項目 | 用途 |
| --- | --- |
| Node.js 22 或 24 與 npm | 建置和測試 |
| @mediapipe/tasks-vision 0.10.21 | 唯一 npm 相依套件，版本由 package-lock.json 鎖定 |
| Python 3.12 以上 | 本機伺服器只用標準函式庫，無需 pip 套件 |
| [Hand Landmarker float16 v1](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task) | 已附在專案根目錄，部署時一併提交 |
| [Face Landmarker float16 v1](https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task) | 臉部表情模型，部署時請一併提交 face_landmarker.task |

在專案根目錄依序執行

```powershell
npm.cmd ci
npm.cmd test
python main.py
```

開啟 http://127.0.0.1:8000 ，按 Ctrl+C 停止。main.py 會先執行 build.mjs，修改 public 後請重新啟動。請勿直接雙擊 HTML。相機需要 localhost、127.0.0.1 或 HTTPS。

## 表情偵測

按「表情偵測」並開啟攝影機，讓一張臉正對鏡頭。預設「全部」會顯示符合規則的表情。可按「開心」、「喜悅」、「難過」、「生氣」篩選指定表情。切回「手勢偵測」即可恢復手勢控制，兩種模式都能使用按鈕和鍵盤換圖。

public/expression.mjs 使用 Face Landmarker 的臉部動作分數。嘴角上揚代表開心，嘴角下垂代表難過，皺眉代表生氣，保持約 200 毫秒即可辨識。雙眼從睜開到閉合，在閉合後半秒內再睜開會優先顯示「喜悅」一秒，自然眨眼也可能觸發。特徵不足時顯示「表情不明顯」，臉離開畫面則清除結果。這些標籤僅為動作對應，無法判斷內心感受。

## 實機驗收

使用 Chrome 或 Edge，開啟攝影機並允許權限。單手正對鏡頭，指尖朝上，讓手腕和所有指尖完整入鏡。拇指用於辨識 OK 和小愛心。

| 手勢 | 按鈕 | 鍵盤 |
| --- | --- | --- |
| 張開手掌往畫面左側移動 | 上一張 | ← |
| 張開手掌往畫面右側移動 | 下一張 | → |
| 僅伸食指約半秒 | 第一張 | Home |
| 僅伸小指約半秒 | 最後一張 | End |
| 握拳時圖片半透明，鬆開或移出畫面時恢復 | — | — |
| 🫰 拇指與食指在指尖附近交叉，其餘三指收起。比小愛心時圖片亮度提高 35%，鬆開或移出畫面時恢復 | — | — |
| 👌 拇指與食指指尖相碰，其餘三指伸直約半秒，上下翻轉圖片。鬆開再比一次可還原，換圖時自動還原 | — | — |
| ✌️ YA 食指與中指張開成 V 字，無名指和小指收起約半秒，左右翻轉圖片。鬆開再比一次可還原，換圖時自動還原 | — | — |

左右與上下翻轉可以疊加，兩種手勢分別控制各自的方向。

從中間圖片測試各種手勢。用手勢、按鈕或鍵盤在第一張往前切可到最後一張，在最後一張往後切可回到第一張。確認拒絕相機權限後仍能操作按鈕。關閉攝影機後確認預覽停止。

public/gesture.mjs 預設在 600 毫秒內移動至少畫面寬度的 17% 才換圖，之後暫停判定 800 毫秒。指形需保持 450 毫秒。若揮動難以觸發，可降低位移比例 0.17，誤觸時則提高。npm test 使用模擬關鍵點。

## Render 部署

將原始碼、package-lock.json、hand_landmarker.task、face_landmarker.task 與 render.yaml 推送至 Git 儲存庫。無需提交 node_modules 或 dist。在 Render 選 New → Blueprint，連結儲存庫並套用 render.yaml。也可建立 Static Site，建置指令填入 `npm ci && npm run build`，發布目錄填入 `dist`。不需要啟動 Python。部署後用 HTTPS 網址重做實機驗收。

參考 [Render Blueprint](https://render.com/docs/blueprint-spec) 與 [MediaPipe 網頁手部偵測](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker/web_js)。
