# 電腦快手

國小學生練習電腦基本操作的闖關網站。每一關先看示範（學），再跟著半透明的手一步一步做（練），最後自己做一次（過關）。過關後可以挑戰速度。

- 6 類 20 關。一類全過得到徽章，20 關全過得到證書。
- 學生用年級、班級、座號和密碼登入；也可以用訪客試玩，訪客不保存紀錄。
- 競速要先過關才能玩。班級榜顯示座號，全校榜只顯示班級。

## 文件

| 檔案 | 用途 |
|---|---|
| [電腦快手_規格.md](電腦快手_規格.md) | 唯一有效的規格：老師的決定、畫面、技術約定、評分標準 |
| [優化紀錄.md](優化紀錄.md) | 每一輪的分數、問題和改動 |
| [交接_電腦快手.md](交接_電腦快手.md) | 目前進度和待辦 |
| [_原始碼/美術說明.md](_原始碼/美術說明.md) | 顏色、按鈕、徽章、版面 |
| [PROGRESS.md](PROGRESS.md) | 舊版（電腦急救站）的施工紀錄 |

## 結構

```
設定.json        網站名稱、類別、Firebase
levels/          每關一個資料夾（level.json＋assets/）
_原始碼/         頁面、樣式、程式、判定器、預覽圖、範例圖（refs/）
_參考圖/         做模擬畫面用的真實截圖和量測數字（不進 git，也不會放進網站）
_測試/           自動測試和畫面比對腳本
build.py         產生 site/
site/            產出的網站（發布到 pcclass/skills/）
firestore.rules  worksheet-f47f3 的完整規則（和賀卡創作營共用，兩份要一樣）
```

## 模擬畫面的共用元件（_原始碼/）

| 檔案 | 內容 | 用到的關卡 |
|---|---|---|
| chromesim.js | Chrome 外框、右鍵選單、存檔視窗、下載泡泡、分頁 | 多數模擬關卡 |
| explorersim.js | 檔案總管、工作列、打開檔案的視窗 | C1、C2、D1、D3 |
| googlesim.js、photos.js | 模擬搜尋網站（標誌用「電腦快手」） | D2 |
| webpages.js、popuplv.js | 練習用網頁、彈出視窗 | 瀏覽器類關卡 |

判定器：d2.js（D2）、downlv.js（C1、D1）、renamelv.js（C2）、savelv.js（D3），其他在 checkers.js。新的模擬關卡先用共用元件（規格 §6.4b）。

`_模擬桌面/`、`patch_sim.py`、`simcheck.js` 是舊版模擬桌面，現在沒有關卡在用。

## 測試

先建到別的資料夾（`KQ_OUT`），再在 `_測試/` 執行。同時跑多支時各給不同的 `PORT`。

| 指令 | 檢查 |
|---|---|
| `node walk.mjs learn,practice,pass [關卡…]` | 20 關走一遍（60 項）；一次給一兩關比較不會逾時。`BROWSER` 可指定 Edge |
| `node cheat.mjs` | 投機取巧不能過（約 4 分鐘） |
| `node fair.mjs` | 不同的正確做法要能過 |
| `node compare.mjs` | D2 和真圖比位置 |
| `node compare_explorer.mjs` | 檔案總管和真圖比位置 |
| `node compare_browser.mjs` | 瀏覽器關卡和真圖比位置（真圖在 `_參考圖/瀏覽器`） |
| `node compare_dl.mjs` | 下載、常用首頁和真圖比位置（「最近使用」清單有 4 處已知差異） |

比對用的真圖用 `REF` 指定。檔案總管的真圖含私人檔名，只放在暫存區，沒有進專案。

## 產生與預覽

在專案根目錄執行：

```bash
工作台/runtime/python/python.exe 技能闖關/build.py
```

預覽用 `.claude/launch.json` 的 `skills`（http://localhost:8791）。測試時設定環境變數 `KQ_OUT` 可以輸出到別的資料夾，不動 `site/`。

## 發布前要做的事（老師）

1. Firebase 主控台（worksheet-f47f3）→ Authentication → 登入方式：啟用「電子郵件／密碼」和「Google」。
2. Authentication → 設定 → 已授權網域：加入發布的網域。
3. `firestore.rules` 先測過再貼到 Firestore 規則發布。

沒有啟用以前，網站會自動用「只存在這台電腦」的模式。

made by 資訊老師黃博胤
